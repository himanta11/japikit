"use strict";

const fs = require("fs");
const path = require("path");

const BASE_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(BASE_DIR, "..");
const BACKUPS_DIR = path.join(BASE_DIR, "backups");

function inspectSitemapAndRobots() {
  const sitemapPath = path.join(ROOT, "sitemap.xml");
  const datesPath = path.join(ROOT, "scripts", "sitemap-dates.json");
  const robotsPath = path.join(ROOT, "robots.txt");

  const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, "utf8") : "";
  const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/gi)].map((m) => m[1].trim());
  const xhtmls = (sitemapXml.match(/<xhtml:link\b/gi) || []).length;
  const openUrls = (sitemapXml.match(/<url>/g) || []).length;
  const closeUrls = (sitemapXml.match(/<\/url>/g) || []).length;

  const sitemapErrors = [];
  if (!sitemapXml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) sitemapErrors.push("Missing XML declaration.");
  if (!sitemapXml.includes("http://www.sitemaps.org/schemas/sitemap/0.9")) sitemapErrors.push("Missing sitemap 0.9 namespace.");
  if (openUrls !== closeUrls || openUrls !== locs.length) sitemapErrors.push("Mismatched <url> / <loc> tags.");
  if (new Set(locs).size !== locs.length) sitemapErrors.push("Duplicate <loc> URLs found in sitemap.xml.");

  const datesManifest = fs.existsSync(datesPath) ? JSON.parse(fs.readFileSync(datesPath, "utf8")) : {};
  const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, "utf8") : "";
  const robotsValidation = validateRobotsTxt(robotsTxt);

  return {
    sitemap: {
      valid: sitemapErrors.length === 0,
      errors: sitemapErrors,
      totalUrls: locs.length,
      uniqueUrls: new Set(locs).size,
      hreflangAnnotations: xhtmls,
      datesManifestCount: Object.keys(datesManifest).length,
      sampleUrls: locs.slice(0, 10)
    },
    robots: {
      content: robotsTxt,
      ...robotsValidation
    }
  };
}

function validateRobotsTxt(text) {
  const warnings = [];
  const errors = [];
  const lines = String(text || "").split(/\r?\n/);
  if (!/Sitemap:\s*https:\/\/japikit\.com\/sitemap\.xml/i.test(text)) {
    warnings.push("Missing Sitemap: https://japikit.com/sitemap.xml directive.");
  }
  if (/^\s*Disallow:\s*\/\s*$/im.test(text)) {
    errors.push("Blocking Disallow: / detected — this would deindex the entire site!");
  }
  if (!/User-agent:\s*\*/i.test(text)) {
    warnings.push("Missing wildcard User-agent: * block.");
  }
  return { valid: errors.length === 0, errors, warnings, lineCount: lines.length };
}

function previewRobotsEdit(newText) {
  const robotsPath = path.join(ROOT, "robots.txt");
  const current = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, "utf8") : "";
  const validation = validateRobotsTxt(newText);
  return {
    valid: validation.valid,
    errors: validation.errors,
    warnings: validation.warnings,
    hasChanges: current !== newText,
    before: current,
    after: newText
  };
}

function saveRobotsTxt(newText, opts = {}) {
  if (opts.confirmSave !== true) {
    throw new Error("Explicit confirmSave: true is required before saving robots.txt.");
  }
  const validation = validateRobotsTxt(newText);
  if (!validation.valid) {
    throw new Error("robots.txt validation failed: " + validation.errors.join("; "));
  }
  const robotsPath = path.join(ROOT, "robots.txt");
  const current = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, "utf8") : "";
  if (current === newText) return { status: "NO_CHANGES" };

  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const backupId = `robots.txt.${ts}.bak`;
  fs.writeFileSync(path.join(BACKUPS_DIR, backupId), current, "utf8");
  fs.writeFileSync(robotsPath, newText, "utf8");
  return { status: "SAVED", file: "robots.txt", backupId };
}

module.exports = {
  inspectSitemapAndRobots,
  validateRobotsTxt,
  previewRobotsEdit,
  saveRobotsTxt
};
