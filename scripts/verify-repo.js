#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const FORBIDDEN_BRANDS = ["salcoaching.in", "pyqscore.in", "zipal.in"];
const errors = [];
const warnings = [];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "seo-manager" || entry.name === "launch-video") continue;
      walk(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

const allFiles = walk(ROOT);
const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));
const jsFiles = allFiles.filter((f) => f.endsWith(".js"));

// 1. Essential root files
const requiredRootFiles = [
  "index.html",
  "tool.html",
  "404.html",
  "favicon.svg",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "og-image.png",
  "site.webmanifest",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  ".nojekyll",
  "README.md",
  "LICENSE"
];
for (const rf of requiredRootFiles) {
  if (!fs.existsSync(path.join(ROOT, rf))) {
    errors.push(`Missing required root file: ${rf}`);
  }
}

// 2. JS syntax check across assets/ and scripts/
for (const jsFile of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", jsFile], { stdio: "pipe" });
  } catch (err) {
    errors.push(`JS syntax error in ${path.relative(ROOT, jsFile)}: ${err.stderr ? err.stderr.toString().trim() : err.message}`);
  }
}

// 3. HTML checks: title, description, JSON-LD, relative assets, footer disclaimer, forbidden brands
for (const htmlFile of htmlFiles) {
  const rel = path.relative(ROOT, htmlFile).replace(/\\/g, "/");
  const content = fs.readFileSync(htmlFile, "utf8");
  const lower = content.toLowerCase();

  // Exempt Google Search Console HTML verification files (e.g., googleXXXX.html)
  if (/^google[a-z0-9]+\.html$/i.test(rel) && content.trim().startsWith("google-site-verification:")) {
    continue;
  }

  for (const brand of FORBIDDEN_BRANDS) {
    if (lower.includes(brand)) {
      errors.push(`Forbidden brand "${brand}" found in ${rel}`);
    }
  }

  if (!/<title>[^<]+<\/title>/i.test(content)) {
    errors.push(`Missing <title> in ${rel}`);
  }
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(content)) {
    errors.push(`Missing meta description in ${rel}`);
  }
  const headHtml = (content.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || "";
  if (/<meta\b[^>]*<(?:meta|link)\b/i.test(headHtml) || /(?:^|[^\d$])9\s*\/\s*₹\s*1,?299/i.test(headHtml)) {
    errors.push(`Malformed or nested <meta> tag in ${rel}`);
  }
  if (rel !== "404.html" && !/<link\s+rel="canonical"\s+href="https?:\/\/[^"]+"/i.test(content)) {
    errors.push(`Missing canonical link in ${rel}`);
  }
  if (!content.includes('data-i18n="footerDisclaimer"')) {
    errors.push(`Missing global footerDisclaimer in ${rel}`);
  }

  // Validate all JSON-LD scripts
  const ldMatches = [...content.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (let i = 0; i < ldMatches.length; i++) {
    try {
      JSON.parse(ldMatches[i][1]);
    } catch (e) {
      errors.push(`Invalid JSON-LD block #${i + 1} in ${rel}: ${e.message}`);
    }
  }

  // Check relative asset paths resolve on disk (supports cache-busting ?v=... query strings)
  const assetRefs = [...content.matchAll(/(?:href|src)="((?:\.\.\/)*assets\/[^"?#]+)(?:\?[^"#]*)?"/g)].map((m) => m[1]);
  for (const ref of assetRefs) {
    const resolved = path.resolve(path.dirname(htmlFile), ref);
    if (!fs.existsSync(resolved)) {
      errors.push(`Broken relative asset "${ref}" in ${rel}`);
    }
  }
}

// 4. Validate sitemap.xml entries map to real indexable pages & exact canonicals
const sitemapPath = path.join(ROOT, "sitemap.xml");
let sitemapCount = 0;
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
  sitemapCount = locs.length;
  const seen = new Set();

  for (const loc of locs) {
    if (seen.has(loc)) {
      errors.push(`Duplicate URL in sitemap.xml: ${loc}`);
      continue;
    }
    seen.add(loc);
    if (loc.includes("127.0.0.1") || loc.includes("localhost")) {
      errors.push(`Localhost URL in sitemap.xml: ${loc}`);
      continue;
    }
    let urlPath = "";
    try {
      urlPath = new URL(loc).pathname;
    } catch {
      errors.push(`Malformed URL in sitemap.xml: ${loc}`);
      continue;
    }
    let diskPath = path.join(ROOT, urlPath === "/" ? "index.html" : urlPath);
    if (fs.existsSync(diskPath) && fs.statSync(diskPath).isDirectory()) {
      diskPath = path.join(diskPath, "index.html");
    } else if (!fs.existsSync(diskPath) && fs.existsSync(diskPath + ".html")) {
      diskPath = diskPath + ".html";
    }
    if (!fs.existsSync(diskPath)) {
      errors.push(`Sitemap URL has no matching file on disk: ${loc}`);
      continue;
    }
    const pageHtml = fs.readFileSync(diskPath, "utf8");
    if (/name="robots"\s+content="[^"]*noindex/i.test(pageHtml)) {
      errors.push(`Sitemap URL is marked noindex: ${loc}`);
    }
    const canonMatch = pageHtml.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    if (!canonMatch || canonMatch[1] !== loc) {
      errors.push(`Canonical mismatch for ${loc} (found: ${canonMatch ? canonMatch[1] : "none"})`);
    }
  }
}

// 5. Check robots.txt & site.webmanifest JSON
try {
  JSON.parse(fs.readFileSync(path.join(ROOT, "site.webmanifest"), "utf8"));
} catch (e) {
  errors.push(`Invalid site.webmanifest JSON: ${e.message}`);
}

const robotsTxt = fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8");
if (!/Sitemap:\s*https?:\/\/.+\/sitemap\.xml/i.test(robotsTxt)) {
  errors.push("robots.txt is missing a valid Sitemap URL");
}

// 6. Verify live production domain is configured cleanly
if (/example\.com|localhost|127\.0\.0\.1/i.test(robotsTxt)) {
  warnings.push('Placeholder/local domain detected in robots.txt — run `npm run set-domain -- https://japikit.com japikitconverter@gmail.com`.');
}

console.log(JSON.stringify({
  status: errors.length === 0 ? "PASS" : "FAIL",
  checked: {
    htmlFiles: htmlFiles.length,
    jsFiles: jsFiles.length,
    sitemapUrls: sitemapCount
  },
  errors,
  warnings
}, null, 2));

if (errors.length > 0) {
  process.exit(1);
}
