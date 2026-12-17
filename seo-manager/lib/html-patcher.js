"use strict";

const fs = require("fs");
const path = require("path");

const BASE_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(BASE_DIR, "..");
const BACKUPS_DIR = path.join(BASE_DIR, "backups");
const DATA_DIR = path.join(BASE_DIR, "data");
const CHANGELOG_PATH = path.join(DATA_DIR, "change-log.json");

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

function resolveTargetFile(relOrAbs) {
  const full = path.isAbsolute(relOrAbs) ? path.normalize(relOrAbs) : path.resolve(ROOT, relOrAbs);
  if (!full.startsWith(ROOT)) throw new Error("Path escapes workspace root");
  if (!fs.existsSync(full)) throw new Error("Target file does not exist: " + relOrAbs);
  return full;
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
  const origHtml = fs.readFileSync(full, "utf8");
  const preview = previewHtmlPatch(full, updates);
  if (!preview.hasChanges) {
    return { status: "NO_CHANGES", file: preview.file, backupId: null };
  }

  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const safeName = preview.file.replace(/[\\/]/g, "__");
  const backupId = `${safeName}.${ts}.bak`;
  const backupPath = path.join(BACKUPS_DIR, backupId);

  fs.writeFileSync(backupPath, origHtml, "utf8");
  fs.writeFileSync(full, preview.nextHtml, "utf8");

  appendChangeLog({
    timestamp: new Date().toISOString(),
    action: "html_patch",
    file: preview.file,
    backupId,
    changedFields: preview.changedFields.map((c) => c.field)
  });

  return {
    status: "SAVED",
    file: preview.file,
    backupId,
    changedFields: preview.changedFields,
    warnings: preview.warnings
  };
}

function listBackups() {
  if (!fs.existsSync(BACKUPS_DIR)) return [];
  return fs.readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith(".bak"))
    .sort()
    .reverse()
    .map((id) => {
      const stat = fs.statSync(path.join(BACKUPS_DIR, id));
      const rel = id.replace(/\.[^.]+\.bak$/, "").replace(/__/g, "/");
      return { backupId: id, targetFile: rel, size: stat.size, createdAt: stat.mtime.toISOString() };
    });
}

function restoreBackup(backupId, opts = {}) {
  if (opts.confirmRestore !== true) {
    throw new Error("Explicit confirmRestore: true is required to restore a backup.");
  }
  const safeId = path.basename(backupId);
  const backupPath = path.join(BACKUPS_DIR, safeId);
  if (!fs.existsSync(backupPath)) throw new Error("Backup not found: " + safeId);

  const rel = safeId.replace(/\.[^.]+\.bak$/, "").replace(/__/g, "/");
  const targetFull = path.resolve(ROOT, rel);
  if (!targetFull.startsWith(ROOT)) throw new Error("Invalid backup target path");

  const content = fs.readFileSync(backupPath, "utf8");
  fs.writeFileSync(targetFull, content, "utf8");

  appendChangeLog({
    timestamp: new Date().toISOString(),
    action: "restore_backup",
    file: rel,
    backupId: safeId
  });

  return { status: "RESTORED", file: rel, backupId: safeId };
}

module.exports = {
  extractCurrentSeo,
  validateJsonLdAndFaqs,
  previewHtmlPatch,
  applyHtmlPatch,
  listBackups,
  restoreBackup
};
