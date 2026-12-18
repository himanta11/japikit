#!/usr/bin/env node
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { scanProject, ROOT } = require("./lib/scanner");
const { scorePage } = require("./lib/scorer");
const { extractCurrentSeo, previewHtmlPatch, applyHtmlPatch, listBackups, restoreBackup } = require("./lib/html-patcher");
const { inspectSitemapAndRobots, previewRobotsEdit, saveRobotsTxt } = require("./lib/sitemap-robots");
const { auditInternationalSeo } = require("./lib/hreflang-audit");
const { importGscCsv, analyzeGscData } = require("./lib/gsc-importer");
const { generateRuleBasedRecommendations } = require("./lib/ai-advisor");
const { getGitStatus, runNpmCheck, createSeoBranch, prepareCommit } = require("./lib/git-workflow");

const HOST = "127.0.0.1";
const PORT = 4321;
const EXPECTED_HOST = `${HOST}:${PORT}`;
const EXPECTED_ORIGIN = `http://${HOST}:${PORT}`;
const MAX_JSON_BYTES = 2 * 1024 * 1024;
const BASE_DIR = __dirname;
const PUBLIC_DIR = path.join(BASE_DIR, "public");
const DATA_DIR = path.join(BASE_DIR, "data");
const INVENTORY_PATH = path.join(DATA_DIR, "seo-inventory.json");
const FORBIDDEN_ROOT_DIRS = new Set(["seo-manager", ".git", "node_modules"]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function buildInventory() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const pages = scanProject();
  const scored = pages.map((p) => ({ ...p, seo: scorePage(p) }));
  const indexable = scored.filter((p) => !p.isNoindex);
  const noindexPages = scored.filter((p) => p.isNoindex);
  const scores = indexable.map((p) => p.seo.score).filter((s) => typeof s === "number");
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const summary = {
    generatedAt: new Date().toISOString(),
    disclaimer: "Internal technical & on-page completeness score (0–100). Does NOT represent Google's ranking algorithm.",
    totalScanned: scored.length,
    indexableCount: indexable.length,
    noindexCount: noindexPages.length,
    inSitemapCount: indexable.filter((p) => p.inSitemap).length,
    avgScore,
    distribution: {
      good: indexable.filter((p) => p.seo.score >= 85).length,
      ok: indexable.filter((p) => p.seo.score >= 65 && p.seo.score < 85).length,
      poor: indexable.filter((p) => p.seo.score < 65).length
    },
    issues: {
      missingTitle: indexable.filter((p) => !p.title).length,
      missingDescription: indexable.filter((p) => !p.description).length,
      duplicateTitles: indexable.filter((p) => p.duplicateTitle).length,
      duplicateDescriptions: indexable.filter((p) => p.duplicateDescription).length,
      canonicalMismatches: indexable.filter((p) => !p.canonicalMatchesUrl).length,
      orphanPages: indexable.filter((p) => p.urlPath !== "/" && p.inboundInternalCount === 0).length,
      brokenLinks: scored.reduce((sum, p) => sum + p.brokenLinks.length, 0),
      missingAltImages: scored.reduce((sum, p) => sum + p.missingAltCount, 0),
      invalidJsonLd: scored.filter((p) => p.jsonLdBlocks.some((b) => !b.valid)).length,
      pagesWithWarningsOrFails: indexable.filter((p) => p.seo.issuesCount > 0).length
    }
  };

  const payload = { summary, pages: scored };
  fs.writeFileSync(INVENTORY_PATH, JSON.stringify(payload, null, 2), "utf8");
  return payload;
}

function getInventory() {
  if (fs.existsSync(INVENTORY_PATH)) {
    try { return JSON.parse(fs.readFileSync(INVENTORY_PATH, "utf8")); } catch {}
  }
  return buildInventory();
}

function resolveInsideDir(baseDir, targetPath) {
  if (typeof targetPath !== "string" || !targetPath.trim() || targetPath.includes("\0")) {
    return null;
  }
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, targetPath);
  const rel = path.relative(resolvedBase, resolvedTarget);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) {
    return null;
  }
  return { resolvedBase, resolvedTarget, rel };
}

function resolveSafeHtmlTarget(file) {
  if (typeof file !== "string" || !file.trim()) {
    throw new HttpError(400, "Target file path is required");
  }
  if (path.isAbsolute(file)) {
    throw new HttpError(400, "Absolute file paths are not allowed");
  }
  const resolved = resolveInsideDir(ROOT, file);
  if (!resolved) {
    throw new HttpError(403, "Path traversal outside workspace root is forbidden");
  }
  const firstSegment = resolved.rel.split(path.sep)[0];
  if (FORBIDDEN_ROOT_DIRS.has(firstSegment)) {
    throw new HttpError(403, "Access to internal or restricted directories is forbidden");
  }
  if (path.extname(resolved.resolvedTarget).toLowerCase() !== ".html") {
    throw new HttpError(400, "Unsupported file type: only .html files are allowed");
  }
  if (!fs.existsSync(resolved.resolvedTarget) || !fs.statSync(resolved.resolvedTarget).isFile()) {
    throw new HttpError(404, "File not found");
  }
  const realBase = fs.realpathSync(resolved.resolvedBase);
  const realTarget = fs.realpathSync(resolved.resolvedTarget);
  const realRel = path.relative(realBase, realTarget);
  if (!realRel || realRel.startsWith("..") || path.isAbsolute(realRel)) {
    throw new HttpError(403, "Symlink target escapes workspace root");
  }
  return realTarget;
}

function requireJsonContentType(req) {
  const ct = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  if (ct !== "application/json") {
    throw new HttpError(415, "Content-Type must be application/json");
  }
}

function validateRequestSecurity(req, pathname) {
  const host = String(req.headers.host || "").trim().toLowerCase();
  if (host !== EXPECTED_HOST) {
    throw new HttpError(403, "Invalid Host header");
  }

  const isApi = pathname.startsWith("/api/");
  const origin = req.headers.origin;

  if (req.method === "OPTIONS") {
    throw new HttpError(405, "Method Not Allowed");
  }

  if (origin !== undefined && origin !== EXPECTED_ORIGIN) {
    throw new HttpError(403, "Cross-origin request rejected");
  }

  if (isApi && req.method === "POST") {
    if (!origin || origin !== EXPECTED_ORIGIN) {
      throw new HttpError(403, "Missing or untrusted Origin header");
    }
  }
}

function readJsonBody(req) {
  requireJsonContentType(req);
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    let oversized = false;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    req.on("data", (chunk) => {
      if (oversized || settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_JSON_BYTES) {
        oversized = true;
        chunks.length = 0;
        fail(new HttpError(413, "Payload too large"));
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (oversized || settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        const parsed = raw ? JSON.parse(raw) : {};
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
          reject(new HttpError(400, "JSON body must be an object"));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new HttpError(400, "Invalid JSON payload"));
      }
    });

    req.on("error", (err) => fail(new HttpError(400, err.message || "Request stream error")));
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  let urlObj;
  try {
    urlObj = new URL(req.url || "/", EXPECTED_ORIGIN);
  } catch {
    return sendJson(res, 400, { error: "Malformed request URL" });
  }
  const pathname = urlObj.pathname;

  try {
    validateRequestSecurity(req, pathname);

    if (pathname === "/api/inventory" && req.method === "GET") {
      return sendJson(res, 200, getInventory());
    }
    if (pathname === "/api/scan" && req.method === "POST") {
      return sendJson(res, 200, buildInventory());
    }
    if (pathname === "/api/page-seo" && req.method === "GET") {
      const file = urlObj.searchParams.get("file") || "";
      const safeFull = resolveSafeHtmlTarget(file);
      return sendJson(res, 200, { file, seo: extractCurrentSeo(fs.readFileSync(safeFull, "utf8")) });
    }
    if (pathname === "/api/preview-html" && req.method === "POST") {
      const body = await readJsonBody(req);
      resolveSafeHtmlTarget(body.file);
      const preview = previewHtmlPatch(body.file, body.updates);
      return sendJson(res, 200, { file: preview.file, hasChanges: preview.hasChanges, changedFields: preview.changedFields, warnings: preview.warnings });
    }
    if (pathname === "/api/save-html" && req.method === "POST") {
      const body = await readJsonBody(req);
      resolveSafeHtmlTarget(body.file);
      const result = applyHtmlPatch(body.file, body.updates, { confirmSave: body.confirmSave === true });
      buildInventory();
      return sendJson(res, 200, result);
    }
    if (pathname === "/api/backups" && req.method === "GET") {
      return sendJson(res, 200, { backups: listBackups() });
    }
    if (pathname === "/api/restore-backup" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = restoreBackup(body.backupId, { confirmRestore: body.confirmRestore === true });
      buildInventory();
      return sendJson(res, 200, result);
    }
    if (pathname === "/api/sitemap-robots" && req.method === "GET") {
      return sendJson(res, 200, inspectSitemapAndRobots());
    }
    if (pathname === "/api/preview-robots" && req.method === "POST") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, previewRobotsEdit(body.content || ""));
    }
    if (pathname === "/api/save-robots" && req.method === "POST") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, saveRobotsTxt(body.content || "", { confirmSave: body.confirmSave === true }));
    }
    if (pathname === "/api/intl-audit" && req.method === "GET") {
      return sendJson(res, 200, auditInternationalSeo());
    }
    if (pathname === "/api/gsc" && req.method === "GET") {
      return sendJson(res, 200, analyzeGscData());
    }
    if (pathname === "/api/gsc/import" && req.method === "POST") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, importGscCsv({ csvText: body.csvText, type: body.type || "auto", reportingPeriod: body.reportingPeriod || "Last 28 days" }));
    }
    if (pathname === "/api/recommendations" && req.method === "GET") {
      return sendJson(res, 200, generateRuleBasedRecommendations());
    }
    if (pathname === "/api/git/status" && req.method === "GET") {
      return sendJson(res, 200, getGitStatus());
    }
    if (pathname === "/api/git/check" && req.method === "POST") {
      return sendJson(res, 200, runNpmCheck());
    }
    if (pathname === "/api/git/branch" && req.method === "POST") {
      const body = await readJsonBody(req);
      return sendJson(res, 200, createSeoBranch(body.branchName, { confirmCreate: body.confirmCreate === true }));
    }
    if (pathname === "/api/git/commit" && req.method === "POST") {
      const body = await readJsonBody(req);
      if (body.confirmCommit !== true) {
        throw new HttpError(400, "Explicit confirmCommit: true is required before creating any commit.");
      }
      if (typeof body.message !== "string" || !body.message.trim()) {
        throw new HttpError(400, "A non-empty commit message is required.");
      }
      if (!Array.isArray(body.files) || body.files.length === 0) {
        throw new HttpError(400, "At least one file must be explicitly selected in files.");
      }
      if (body.files.length > 50) {
        throw new HttpError(400, "Too many files selected (maximum 50 per commit).");
      }
      if (!body.files.every((f) => typeof f === "string" && f.trim().length > 0)) {
        throw new HttpError(400, "Every entry in files must be a non-empty string.");
      }
      const normalizedSet = new Set(body.files.map((f) => f.replace(/\\/g, "/").replace(/^\.\//, "")));
      if (normalizedSet.size !== body.files.length) {
        throw new HttpError(400, "Duplicate file paths are not allowed.");
      }
      return sendJson(res, 200, prepareCommit(body.message, {
        confirmCommit: true,
        files: body.files
      }));
    }
    if (pathname.startsWith("/api/")) {
      return sendJson(res, 404, { error: "API endpoint not found" });
    }
  } catch (err) {
    const status = err instanceof HttpError ? err.status : 400;
    return sendJson(res, status, { error: err.message || String(err) });
  }

  let decodedRel;
  try {
    decodedRel = decodeURIComponent(pathname === "/" ? "index.html" : pathname.replace(/^\/+/, ""));
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("400 Bad Request");
    return;
  }

  const resolvedStatic = resolveInsideDir(PUBLIC_DIR, decodedRel);
  if (!resolvedStatic || !fs.existsSync(resolvedStatic.resolvedTarget) || !fs.statSync(resolvedStatic.resolvedTarget).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found");
    return;
  }

  const realPublic = fs.realpathSync(resolvedStatic.resolvedBase);
  const realStatic = fs.realpathSync(resolvedStatic.resolvedTarget);
  const realStaticRel = path.relative(realPublic, realStatic);
  if (!realStaticRel || realStaticRel.startsWith("..") || path.isAbsolute(realStaticRel)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("403 Forbidden");
    return;
  }

  const ext = path.extname(realStatic).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(realStatic).pipe(res);
});

if (require.main === module) {
  const initial = buildInventory();
  server.listen(PORT, HOST, () => {
    console.log(`JapiKit SEO Manager running locally at http://${HOST}:${PORT}`);
    console.log(`Scanned ${initial.summary.totalScanned} pages (${initial.summary.indexableCount} indexable, ${initial.summary.noindexCount} noindex).`);
  });
}

module.exports = { buildInventory, server };
