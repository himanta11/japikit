"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DOMAIN = "https://japikit.com";
const LANG_HOMES = ["en", "hi", "es", "fr", "de", "pt", "ja", "ru", "it", "id", "zh", "ko", "bn", "ta"];
const SUBPAGE_LANGS = ["hi", "de", "es"];

function parseHeadSignals(filePath) {
  const html = fs.readFileSync(filePath, "utf8");
  const htmlLang = (html.match(/<html[^>]*\blang="([^"]+)"/i) || [])[1] || "";
  const dir = (html.match(/<html[^>]*\bdir="([^"]+)"/i) || [])[1] || "ltr";
  const canonical = (html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1] || "";
  const hreflangs = [...html.matchAll(/<link\s+[^>]*rel="alternate"[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/gi)]
    .map((m) => ({ lang: m[1].trim(), href: m[2].trim() }));
  return { htmlLang, dir, canonical, hreflangs };
}

function auditInternationalSeo() {
  const homeResults = [];
  for (const code of LANG_HOMES) {
    const rel = code === "en" ? "index.html" : path.join(code, "index.html");
    const full = path.join(ROOT, rel);
    const expectedCanon = code === "en" ? `${DOMAIN}/` : `${DOMAIN}/${code}/`;
    if (!fs.existsSync(full)) {
      homeResults.push({ code, exists: false, valid: false, issues: ["Missing homepage file"] });
      continue;
    }
    const sig = parseHeadSignals(full);
    const map = new Map(sig.hreflangs.map((h) => [h.lang, h.href]));
    const missingRefs = LANG_HOMES.filter((c) => !map.has(c));
    if (!map.has("x-default")) missingRefs.push("x-default");
    const issues = [];
    if (sig.htmlLang !== code) issues.push(`html lang="${sig.htmlLang}" != "${code}"`);
    if (sig.canonical !== expectedCanon) issues.push(`canonical "${sig.canonical}" != "${expectedCanon}"`);
    if (missingRefs.length > 0) issues.push(`Missing hreflang refs: ${missingRefs.join(", ")}`);

    homeResults.push({
      code,
      exists: true,
      canonical: sig.canonical,
      htmlLang: sig.htmlLang,
      hreflangCount: sig.hreflangs.length,
      valid: issues.length === 0,
      issues
    });
  }

  // Audit all 36 localized subpages (hi, de, es)
  const subpages = [];
  for (const code of SUBPAGE_LANGS) {
    const langDir = path.join(ROOT, code);
    if (!fs.existsSync(langDir)) continue;
    for (const entry of fs.readdirSync(langDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const full = path.join(langDir, entry.name, "index.html");
      if (!fs.existsSync(full)) continue;
      const urlPath = `/${code}/${entry.name}/`;
      const expectedCanon = `${DOMAIN}${urlPath}`;
      const sig = parseHeadSignals(full);
      const issues = [];
      if (sig.htmlLang !== code) issues.push(`html lang="${sig.htmlLang}" != "${code}"`);
      if (sig.canonical !== expectedCanon) issues.push(`canonical mismatch`);
      const hasSelf = sig.hreflangs.some((h) => h.lang === code && h.href.replace(/\/+$/, "") === expectedCanon.replace(/\/+$/, ""));
      const hasXDefault = sig.hreflangs.some((h) => h.lang === "x-default");
      if (!hasSelf) issues.push("Missing self hreflang");
      if (!hasXDefault) issues.push("Missing x-default");

      subpages.push({
        lang: code,
        urlPath,
        canonical: sig.canonical,
        hreflangCount: sig.hreflangs.length,
        valid: issues.length === 0,
        issues
      });
    }
  }

  return {
    homepagesTotal: homeResults.length,
    homepagesValid: homeResults.filter((h) => h.valid).length,
    homepages: homeResults,
    subpagesTotal: subpages.length,
    subpagesValid: subpages.filter((s) => s.valid).length,
    subpages
  };
}

module.exports = { auditInternationalSeo };
