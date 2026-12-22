#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DOMAIN = "https://japikit.com";
const EXCLUDE_DIRS = new Set([
  ".git",
  "node_modules",
  "assets",
  "scripts",
  "tmp",
  "temp",
  "scratch",
  "templates",
  "ai-assistant",
  "seo-manager",
  "launch-video",
  "japikit-git"
]);

const LANG_HOME_RE = /^\/(hi|es|fr|de|pt|ja|ru|it|id|zh|ko|bn|ta)\/$/;

function walkIndexHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name) || entry.name.startsWith(".") || /^chrome_.*_profile$/i.test(entry.name)) {
        continue;
      }
      walkIndexHtml(full, out);
    } else if (entry.name === "index.html") {
      out.push(full);
    }
  }
  return out;
}

function getPriorityAndFreq(pathname) {
  const clean = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  if (clean === "/") return { priority: "1.0", changefreq: "weekly" };
  if (LANG_HOME_RE.test(pathname)) return { priority: "0.9", changefreq: "weekly" };
  if (clean === "/all-tools" || clean === "/deal-builder") return { priority: "0.9", changefreq: "weekly" };
  if (
    clean.startsWith("/guides/") ||
    clean.startsWith("/blog/") ||
    clean === "/about" ||
    clean === "/privacy" ||
    clean === "/terms" ||
    clean === "/refund-policy" ||
    clean === "/contact"
  ) {
    return { priority: "0.7", changefreq: "monthly" };
  }
  if (clean === "/faq" || clean === "/blog") return { priority: "0.8", changefreq: "weekly" };
  const depth = clean.replace(/^\/|\/$/g, "").split("/").length;
  return { priority: depth === 1 ? "0.9" : "0.8", changefreq: "weekly" };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function loadDateManifest() {
  const manifestPath = path.join(ROOT, "scripts", "sitemap-dates.json");
  if (!fs.existsSync(manifestPath)) return { manifestPath, data: {} };
  try {
    return { manifestPath, data: JSON.parse(fs.readFileSync(manifestPath, "utf8")) };
  } catch {
    return { manifestPath, data: {} };
  }
}

function getVerifiedJsonLdDate(html) {
  const ldMatch = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!ldMatch) return null;
  try {
    const data = JSON.parse(ldMatch[1]);
    const nodes = Array.isArray(data["@graph"]) ? data["@graph"] : [data];
    for (const n of nodes) {
      if (typeof n.dateModified === "string" && /^\d{4}-\d{2}-\d{2}$/.test(n.dateModified)) {
        return n.dateModified;
      }
    }
  } catch {}
  return null;
}

function generateSitemap() {
  const indexFiles = walkIndexHtml(ROOT);
  const seen = new Set();
  const entries = [];
  const { manifestPath, data: dateManifest } = loadDateManifest();
  let manifestChanged = false;

  for (const filePath of indexFiles) {
    const html = fs.readFileSync(filePath, "utf8");
    if (/name="robots"\s+content="[^"]*noindex/i.test(html)) continue;

    const relDir = path.relative(ROOT, path.dirname(filePath)).replace(/\\/g, "/");
    const defaultPath = relDir ? `/${relDir}/` : "/";
    const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    const loc = canonMatch ? canonMatch[1].trim() : `${DOMAIN}${defaultPath}`;

    if (!loc.startsWith(DOMAIN) || seen.has(loc)) continue;
    seen.add(loc);

    const pathname = new URL(loc).pathname;
    const { priority } = getPriorityAndFreq(pathname);
    let lastmod = dateManifest[loc];
    if (!lastmod || !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
      lastmod = getVerifiedJsonLdDate(html) || fs.statSync(filePath).mtime.toISOString().slice(0, 10);
      dateManifest[loc] = lastmod;
      manifestChanged = true;
    }

    // Extract hreflang alternates from <head>
    const headHtml = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || "";
    const alternates = [];
    const altRe = /<link\s+[^>]*rel="alternate"[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"[^>]*>/gi;
    let m;
    while ((m = altRe.exec(headHtml)) !== null) {
      alternates.push({ hreflang: m[1].trim(), href: m[2].trim() });
    }

    entries.push({ loc, pathname, lastmod, priority, alternates });
  }

  if (manifestChanged) {
    const sorted = {};
    for (const k of Object.keys(dateManifest).sort()) sorted[k] = dateManifest[k];
    fs.writeFileSync(manifestPath, JSON.stringify(sorted, null, 2) + "\n", "utf8");
  }

  entries.sort((a, b) => {
    if (a.pathname === "/") return -1;
    if (b.pathname === "/") return 1;
    const pa = parseFloat(a.priority);
    const pb = parseFloat(b.priority);
    if (pa !== pb) return pb - pa;
    return a.loc.localeCompare(b.loc);
  });

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">'
  ];

  for (const item of entries) {
    lines.push("  <url>");
    lines.push(`    <loc>${escapeXml(item.loc)}</loc>`);
    lines.push(`    <lastmod>${item.lastmod}</lastmod>`);
    for (const alt of item.alternates) {
      lines.push(`    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`);
    }
    lines.push("  </url>");
  }

  lines.push("</urlset>");
  lines.push("");

  const outPath = path.join(ROOT, "sitemap.xml");
  fs.writeFileSync(outPath, lines.join("\n"), "utf8");
  return { totalUrls: entries.length, outPath };
}

if (require.main === module) {
  const res = generateSitemap();
  console.log(JSON.stringify({ status: "OK", totalUrls: res.totalUrls, sitemap: "sitemap.xml" }, null, 2));
}

module.exports = { generateSitemap };
