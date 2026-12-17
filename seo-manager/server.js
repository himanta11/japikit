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
const BASE_DIR = __dirname;
const PUBLIC_DIR = path.join(BASE_DIR, "public");
const DATA_DIR = path.join(BASE_DIR, "data");
const INVENTORY_PATH = path.join(DATA_DIR, "seo-inventory.json");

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

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => { raw += c; if (raw.length > 2e6) reject(new Error("Payload too large")); });
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const pathname = urlObj.pathname;

  try {
    if (pathname === "/api/inventory" && req.method === "GET") {
      return sendJson(res, 200, getInventory());
    }
    if (pathname === "/api/scan" && req.method === "POST") {
      return sendJson(res, 200, buildInventory());
    }
    if (pathname === "/api/page-seo" && req.method === "GET") {
      const file = urlObj.searchParams.get("file") || "";
      const full = path.resolve(ROOT, file);
      if (!full.startsWith(ROOT) || !fs.existsSync(full)) return sendJson(res, 404, { error: "File not found" });
      return sendJson(res, 200, { file, seo: extractCurrentSeo(fs.readFileSync(full, "utf8")) });
    }
    if (pathname === "/api/preview-html" && req.method === "POST") {
      const body = await readJsonBody(req);
      const preview = previewHtmlPatch(body.file, body.updates);
      return sendJson(res, 200, { file: preview.file, hasChanges: preview.hasChanges, changedFields: preview.changedFields, warnings: preview.warnings });
    }
    if (pathname === "/api/save-html" && req.method === "POST") {
      const body = await readJsonBody(req);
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
      return sendJson(res, 200, prepareCommit(body.message, { confirmCommit: body.confirmCommit === true }));
    }
  } catch (err) {
    return sendJson(res, 400, { error: err.message || String(err) });
  }

  const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const safePath = path.normalize(rel).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

if (require.main === module) {
  const initial = buildInventory();
  server.listen(PORT, HOST, () => {
    console.log(`JapiKit SEO Manager running locally at http://${HOST}:${PORT}`);
    console.log(`Scanned ${initial.summary.totalScanned} pages (${initial.summary.indexableCount} indexable, ${initial.summary.noindexCount} noindex).`);
  });
}

module.exports = { buildInventory, server };
