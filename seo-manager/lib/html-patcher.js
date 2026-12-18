"use strict";

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const BASE_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(BASE_DIR, "..");
const BACKUPS_DIR = path.join(BASE_DIR, "backups");
const DATA_DIR = path.join(BASE_DIR, "data");
const CHANGELOG_PATH = path.join(DATA_DIR, "change-log.json");

const FORBIDDEN_SEGMENTS = new Set([".git", "node_modules", "seo-manager", "data", "backups"]);
const V2_BACKUP_ID_RE = /^v2~([A-Za-z0-9_-]+)\.(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z(?:-\d+)?)\.bak$/;
const LEGACY_BACKUP_ID_RE = /^([a-zA-Z0-9._-]+)\.(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z(?:-\d+)?)\.bak$/;
const SHA256_LINE_RE = /^([a-f0-9]{64})(?:\s+\S.*)?$/i;

function escAttr(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escHtmlText(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function hasTraversalSegment(targetPath) {
  return targetPath.split(/[\\/]+/).some((seg) => seg === "..");
}

function isInsideBase(baseDir, candidatePath) {
  const rel = path.relative(baseDir, candidatePath);
  return Boolean(rel) && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function resolveInsideDir(baseDir, targetPath) {
  if (typeof targetPath !== "string" || !targetPath.trim() || targetPath.includes("\0")) {
    throw new Error("Invalid file path");
  }
  if (hasTraversalSegment(targetPath)) {
    throw new Error("Path traversal segment '..' is forbidden");
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.isAbsolute(targetPath)
    ? path.resolve(targetPath)
    : path.resolve(resolvedBase, targetPath);

  if (!isInsideBase(resolvedBase, resolvedTarget)) {
    throw new Error("Path escapes allowed directory");
  }
  if (!fs.existsSync(resolvedTarget)) {
    throw new Error("Target file does not exist: " + targetPath);
  }

  const realBase = fs.realpathSync(resolvedBase);
  const realTarget = fs.realpathSync(resolvedTarget);
  if (!isInsideBase(realBase, realTarget)) {
    throw new Error("Symlink target escapes allowed directory");
  }

  return {
    realBase,
    realTarget,
    rel: path.relative(realBase, realTarget).replace(/\\/g, "/")
  };
}

function getSafeBackupsDir(createIfMissing = false) {
  if (createIfMissing && !fs.existsSync(BACKUPS_DIR)) {
    fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  }
  if (!fs.existsSync(BACKUPS_DIR)) {
    return null;
  }
  const lstat = fs.lstatSync(BACKUPS_DIR);
  if (lstat.isSymbolicLink()) {
    throw new Error("Backup directory symlink is forbidden");
  }
  const realRoot = fs.realpathSync(ROOT);
  const realBase = fs.realpathSync(BASE_DIR);
  const realBackups = fs.realpathSync(BACKUPS_DIR);
  if (!isInsideBase(realRoot, realBase) || !isInsideBase(realBase, realBackups)) {
    throw new Error("Backup directory escapes allowed workspace");
  }
  if (!fs.statSync(realBackups).isDirectory()) {
    throw new Error("Backup path is not a directory");
  }
  return realBackups;
}

function resolveTargetFile(relOrAbs) {
  const { realTarget, rel } = resolveInsideDir(ROOT, relOrAbs);
  const segments = rel.split("/").filter(Boolean);
  if (segments.some((seg) => FORBIDDEN_SEGMENTS.has(seg))) {
    throw new Error("Access to restricted directory is forbidden: " + rel);
  }
  if (path.extname(realTarget).toLowerCase() !== ".html") {
    throw new Error("Unsupported file type: only .html files are allowed");
  }
  if (!fs.statSync(realTarget).isFile()) {
    throw new Error("Target path is not a regular file: " + rel);
  }
  return realTarget;
}

function sha256Buffer(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function atomicReplaceFile(targetPath, dataBuf) {
  const dir = path.dirname(targetPath);
  const base = path.basename(targetPath);
  const tmpPath = path.join(dir, `.${base}.tmp-${process.pid}-${crypto.randomBytes(6).toString("hex")}`);
  try {
    fs.writeFileSync(tmpPath, dataBuf, { flag: "wx" });
    fs.renameSync(tmpPath, targetPath);
  } catch (err) {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {}
    throw err;
  }
}

function isValidRelativeTarget(rel) {
  if (!rel || typeof rel !== "string" || rel.includes("\0") || rel.startsWith("/") || rel.endsWith("/")) {
    return false;
  }
  const segs = rel.split("/");
  if (segs.some((s) => !s || s === "." || s === ".." || FORBIDDEN_SEGMENTS.has(s))) {
    return false;
  }
  return rel.toLowerCase().endsWith(".html");
}

function decodeLegacyBackupTarget(encoded) {
  const parts = encoded.split("__");
  if (parts.some((p) => !p)) {
    throw new Error("Malformed legacy backup target path");
  }
  const directRel = parts.join("/");
  if (!isValidRelativeTarget(directRel)) {
    throw new Error("Invalid legacy backup target path");
  }
  if (parts.length > 1) {
    if (parts.length - 1 > 6) {
      throw new Error("Ambiguous or unsupported legacy backup ID (too many segments): " + encoded);
    }
    // Exhaustively check if an alternative interpretation with literal "__" also exists on disk
    let validAltCount = 0;
    const total = 1 << (parts.length - 1);
    for (let mask = 0; mask < total; mask++) {
      let candidate = parts[0];
      for (let i = 0; i < parts.length - 1; i++) {
        candidate += ((mask >> i) & 1 ? "__" : "/") + parts[i + 1];
      }
      if (isValidRelativeTarget(candidate)) {
        try {
          resolveTargetFile(candidate);
          validAltCount++;
        } catch {}
      }
      if (validAltCount > 1) {
        throw new Error("Ambiguous legacy backup ID: " + encoded);
      }
    }
  }
  return directRel;
}

function parseBackupId(backupId) {
  if (typeof backupId !== "string" || !backupId.trim() || backupId.includes("\0") || backupId.includes("/") || backupId.includes("\\") || backupId.includes("..")) {
    throw new Error("Invalid backup ID format");
  }

  const v2Match = V2_BACKUP_ID_RE.exec(backupId);
  if (v2Match) {
    let rel;
    try {
      rel = Buffer.from(v2Match[1], "base64url").toString("utf8");
    } catch {
      throw new Error("Invalid backup ID encoding");
    }
    if (Buffer.from(rel, "utf8").toString("base64url") !== v2Match[1]) {
      throw new Error("Non-canonical or malformed backup ID encoding");
    }
    if (!isValidRelativeTarget(rel)) {
      throw new Error("Invalid backup target path");
    }
    return { safeId: backupId, rel, format: "v2" };
  }

  const legacyMatch = LEGACY_BACKUP_ID_RE.exec(backupId);
  if (legacyMatch && !backupId.startsWith("v2~")) {
    const rel = decodeLegacyBackupTarget(legacyMatch[1]);
    return { safeId: backupId, rel, format: "legacy" };
  }

  throw new Error("Invalid backup ID format");
}

function extractCurrentSeo(html) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || "";
  const description = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1]?.trim() || "";
  const canonical = (html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1]?.trim() || "";
  const robots = (html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i) || [])[1]?.trim() || "";
  const ogTitle = (html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/i) || [])[1] || "";
  const ogDescription = (html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i) || [])[1] || "";
  const ogUrl = (html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i) || [])[1] || "";
  const twitterTitle = (html.match(/<meta\s+name="twitter:title"\s+content="([^"]*)"/i) || [])[1] || "";
  const twitterDescription = (html.match(/<meta\s+name="twitter:description"\s+content="([^"]*)"/i) || [])[1] || "";
  const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  const jsonLdRaw = ldMatch ? ldMatch[1].trim() : "";

  const visibleFaqs = [...html.matchAll(/<details\s+class="(?:sc|tool)-faq-item"[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*(?:<p>|<div[^>]*>)([\s\S]*?)(?:<\/p>|<\/div>)\s*<\/details>/gi)]
    .map((m) => ({
      q: m[1].replace(/<[^>]+>/g, "").trim(),
      a: m[2].replace(/<[^>]+>/g, "").trim()
    }));

  return {
    title,
    description,
    canonical,
    robots,
    ogTitle,
    ogDescription,
    ogUrl,
    twitterTitle,
    twitterDescription,
    jsonLdRaw,
    visibleFaqs
  };
}

function validateJsonLdAndFaqs(jsonLdRaw, visibleFaqs) {
  const warnings = [];
  if (!jsonLdRaw) return { valid: true, parsed: null, warnings };
  let parsed;
  try {
    parsed = JSON.parse(jsonLdRaw);
  } catch (e) {
    return { valid: false, error: "Invalid JSON-LD syntax: " + e.message, warnings };
  }

  const nodes = Array.isArray(parsed["@graph"]) ? parsed["@graph"] : [parsed];
  const faqNode = nodes.find((n) => n && n["@type"] === "FAQPage");
  if (faqNode && Array.isArray(faqNode.mainEntity)) {
    if (visibleFaqs.length === 0) {
      warnings.push("FAQPage JSON-LD exists, but no visible .sc-faq-item / .tool-faq-item accordions were detected.");
    } else if (faqNode.mainEntity.length !== visibleFaqs.length) {
      warnings.push(`FAQ count mismatch: JSON-LD has ${faqNode.mainEntity.length}, visible HTML has ${visibleFaqs.length}.`);
    } else {
      faqNode.mainEntity.forEach((item, i) => {
        const v = visibleFaqs[i];
        const q = (item && item.name ? String(item.name) : "").trim();
        const a = (item && item.acceptedAnswer && item.acceptedAnswer.text ? String(item.acceptedAnswer.text) : "").trim();
        if (v && (v.q !== q || v.a !== a)) {
          warnings.push(`FAQ #${i + 1} text differs between visible HTML and FAQPage JSON-LD.`);
        }
      });
    }
  }
  return { valid: true, parsed, warnings };
}

function buildUpdatedHtml(origHtml, updates) {
  let html = origHtml;
  const current = extractCurrentSeo(origHtml);

  if (typeof updates.title === "string") {
    html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escHtmlText(updates.title)}</title>`);
  }
  if (typeof updates.description === "string") {
    html = html.replace(/<meta\s+name="description"\s+content="[^"]*"/i, () => `<meta name="description" content="${escAttr(updates.description)}"`);
  }
  if (typeof updates.canonical === "string") {
    html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"/i, () => `<link rel="canonical" href="${escAttr(updates.canonical)}"`);
  }
  if (typeof updates.robots === "string") {
    if (/<meta\s+name="robots"\s+content="[^"]*"/i.test(html)) {
      html = html.replace(/<meta\s+name="robots"\s+content="[^"]*"/i, () => `<meta name="robots" content="${escAttr(updates.robots)}"`);
    } else {
      html = html.replace(/(<meta\s+name="description"[^>]*>)/i, () => `$1\n  <meta name="robots" content="${escAttr(updates.robots)}" />`);
    }
  }
  if (typeof updates.ogTitle === "string") {
    html = html.replace(/<meta\s+property="og:title"\s+content="[^"]*"/i, () => `<meta property="og:title" content="${escAttr(updates.ogTitle)}"`);
  }
  if (typeof updates.ogDescription === "string") {
    html = html.replace(/<meta\s+property="og:description"\s+content="[^"]*"/i, () => `<meta property="og:description" content="${escAttr(updates.ogDescription)}"`);
  }
  if (typeof updates.ogUrl === "string") {
    html = html.replace(/<meta\s+property="og:url"\s+content="[^"]*"/i, () => `<meta property="og:url" content="${escAttr(updates.ogUrl)}"`);
  }
  if (typeof updates.twitterTitle === "string") {
    html = html.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"/i, () => `<meta name="twitter:title" content="${escAttr(updates.twitterTitle)}"`);
  }
  if (typeof updates.twitterDescription === "string") {
    html = html.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"/i, () => `<meta name="twitter:description" content="${escAttr(updates.twitterDescription)}"`);
  }
  if (typeof updates.jsonLdRaw === "string" && updates.jsonLdRaw.trim()) {
    const ldCheck = validateJsonLdAndFaqs(updates.jsonLdRaw, current.visibleFaqs);
    if (!ldCheck.valid) throw new Error(ldCheck.error);
    const compactLd = JSON.stringify(ldCheck.parsed);
    if (/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i.test(html)) {
      html = html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, () => `<script type="application/ld+json">${compactLd}</script>`);
    }
  }

  return html;
}

function previewHtmlPatch(relOrAbs, updates) {
  const full = resolveTargetFile(relOrAbs);
  const origHtml = fs.readFileSync(full, "utf8");
  const before = extractCurrentSeo(origHtml);
  const nextHtml = buildUpdatedHtml(origHtml, updates || {});
  const after = extractCurrentSeo(nextHtml);
  const ldCheck = validateJsonLdAndFaqs(after.jsonLdRaw, after.visibleFaqs);

  const changedFields = [];
  for (const k of ["title", "description", "canonical", "robots", "ogTitle", "ogDescription", "ogUrl", "twitterTitle", "twitterDescription", "jsonLdRaw"]) {
    if (before[k] !== after[k]) {
      changedFields.push({ field: k, before: before[k], after: after[k] });
    }
  }

  return {
    file: path.relative(ROOT, full).replace(/\\/g, "/"),
    hasChanges: origHtml !== nextHtml,
    changedFields,
    warnings: ldCheck.warnings,
    nextHtml
  };
}

function appendChangeLog(entry) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  let list = [];
  if (fs.existsSync(CHANGELOG_PATH)) {
    try { list = JSON.parse(fs.readFileSync(CHANGELOG_PATH, "utf8")); } catch {}
  }
  list.unshift(entry);
  fs.writeFileSync(CHANGELOG_PATH, JSON.stringify(list.slice(0, 200), null, 2), "utf8");
}

function applyHtmlPatch(relOrAbs, updates, opts = {}) {
  if (opts.confirmSave !== true) {
    throw new Error("Explicit confirmSave: true is required before modifying any file.");
  }
  const full = resolveTargetFile(relOrAbs);
  const origBuf = fs.readFileSync(full);
  const preview = previewHtmlPatch(full, updates);
  if (!preview.hasChanges) {
    return { status: "NO_CHANGES", file: preview.file, backupId: null };
  }

  const safeBackupsDir = getSafeBackupsDir(true);
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const encodedRel = Buffer.from(preview.file, "utf8").toString("base64url");
  const sha256 = sha256Buffer(origBuf);

  let backupId = null;
  let backupPath = null;
  let checksumPath = null;

  for (let suffix = 0; suffix < 1000; suffix++) {
    const candidateId = suffix === 0
      ? `v2~${encodedRel}.${ts}.bak`
      : `v2~${encodedRel}.${ts}-${suffix}.bak`;
    if (!V2_BACKUP_ID_RE.test(candidateId)) {
      throw new Error("Generated backup ID failed validation");
    }
    const candidateBackupPath = path.join(safeBackupsDir, candidateId);
    const candidateChecksumPath = `${candidateBackupPath}.sha256`;

    try {
      fs.writeFileSync(candidateBackupPath, origBuf, { flag: "wx" });
    } catch (err) {
      if (err && err.code === "EEXIST") continue;
      throw err;
    }

    try {
      fs.writeFileSync(candidateChecksumPath, `${sha256}  ${candidateId}\n`, { flag: "wx" });
      backupId = candidateId;
      backupPath = candidateBackupPath;
      checksumPath = candidateChecksumPath;
      break;
    } catch (err) {
      try {
        if (fs.existsSync(candidateBackupPath)) fs.unlinkSync(candidateBackupPath);
      } catch {}
      if (err && err.code === "EEXIST") continue;
      throw err;
    }
  }

  if (!backupId || !backupPath || !checksumPath) {
    throw new Error("Unable to allocate unique exclusive backup file");
  }

  const writeTarget = resolveTargetFile(full);
  atomicReplaceFile(writeTarget, Buffer.from(preview.nextHtml, "utf8"));

  appendChangeLog({
    timestamp: new Date().toISOString(),
    action: "html_patch",
    file: preview.file,
    backupId,
    sha256,
    changedFields: preview.changedFields.map((c) => c.field)
  });

  return {
    status: "SAVED",
    file: preview.file,
    backupId,
    sha256,
    changedFields: preview.changedFields,
    warnings: preview.warnings
  };
}

function listBackups() {
  const safeBackupsDir = getSafeBackupsDir(false);
  if (!safeBackupsDir) return [];
  return fs.readdirSync(safeBackupsDir)
    .filter((f) => V2_BACKUP_ID_RE.test(f) || LEGACY_BACKUP_ID_RE.test(f))
    .sort()
    .reverse()
    .flatMap((id) => {
      try {
        const { realTarget } = resolveInsideDir(safeBackupsDir, id);
        if (!fs.statSync(realTarget).isFile()) return [];
        const stat = fs.statSync(realTarget);
        const { rel, format } = parseBackupId(id);
        const hasChecksum = fs.existsSync(`${realTarget}.sha256`);
        return [{
          backupId: id,
          targetFile: rel,
          format,
          size: stat.size,
          createdAt: stat.mtime.toISOString(),
          hasChecksum
        }];
      } catch {
        return [];
      }
    });
}

function restoreBackup(backupId, opts = {}) {
  if (opts.confirmRestore !== true) {
    throw new Error("Explicit confirmRestore: true is required to restore a backup.");
  }
  const safeBackupsDir = getSafeBackupsDir(false);
  if (!safeBackupsDir) {
    throw new Error("Backup directory does not exist");
  }

  const { safeId, rel, format } = parseBackupId(backupId);
  const { realTarget: backupPath } = resolveInsideDir(safeBackupsDir, safeId);
  if (!fs.statSync(backupPath).isFile()) {
    throw new Error("Backup is not a regular file: " + safeId);
  }

  resolveTargetFile(rel);
  const contentBuf = fs.readFileSync(backupPath);
  const actualSha256 = sha256Buffer(contentBuf);

  const checksumFileName = `${safeId}.sha256`;
  const checksumCandidate = path.join(safeBackupsDir, checksumFileName);
  let integrity = "unverified";
  let warning = null;

  if (fs.existsSync(checksumCandidate)) {
    const checksumResolved = resolveInsideDir(safeBackupsDir, checksumFileName);
    if (!fs.statSync(checksumResolved.realTarget).isFile()) {
      throw new Error("Backup checksum path is not a regular file: " + safeId);
    }
    const rawLine = fs.readFileSync(checksumResolved.realTarget, "utf8").trim();
    const m = SHA256_LINE_RE.exec(rawLine);
    if (!m) {
      throw new Error("Backup checksum file is malformed for: " + safeId);
    }
    const expectedSha256 = m[1].toLowerCase();
    if (actualSha256 !== expectedSha256) {
      throw new Error("Backup integrity check failed (SHA-256 mismatch) for: " + safeId);
    }
    integrity = "verified";
  } else {
    warning = `Backup (${format}) has no SHA-256 checksum; integrity could not be verified.`;
  }

  const targetFull = resolveTargetFile(rel);
  atomicReplaceFile(targetFull, contentBuf);

  appendChangeLog({
    timestamp: new Date().toISOString(),
    action: "restore_backup",
    file: rel,
    backupId: safeId,
    integrity,
    sha256: actualSha256
  });

  const res = {
    status: "RESTORED",
    file: rel,
    backupId: safeId,
    integrity,
    sha256: actualSha256
  };
  if (warning) res.warning = warning;
  return res;
}

module.exports = {
  extractCurrentSeo,
  validateJsonLdAndFaqs,
  previewHtmlPatch,
  applyHtmlPatch,
  listBackups,
  restoreBackup
};
