"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DOMAIN = "https://japikit.com";
const EXCLUDE_DIRS = new Set([".git", "node_modules", "seo-manager", "scripts", "assets", "dist"]);
const LANG_CODES = new Set(["hi", "es", "fr", "de", "pt", "ja", "ru", "it", "id", "zh", "ko", "bn", "ta"]);

function walkHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
      walkHtmlFiles(full, out);
    } else if (entry.name.endsWith(".html") && !entry.name.startsWith("google")) {
      out.push(full);
    }
  }
  return out;
}

function stripTags(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyPage(urlPath, isNoindex) {
  if (isNoindex) return "Noindex / Utility";
  if (urlPath === "/") return "Homepage";
  const parts = urlPath.replace(/^\/|\/$/g, "").split("/").filter(Boolean);
  if (parts.length === 1 && LANG_CODES.has(parts[0])) return "Language Home";
  if (parts.length >= 2 && LANG_CODES.has(parts[0])) return "Localized Tool";
  if (parts[0] === "blog") return parts.length === 1 ? "Blog Hub" : "Blog Article";
  if (parts[0] === "guides") return "Guide";
  if (["about", "faq", "contact", "privacy", "terms", "refund-policy"].includes(parts[0])) return "Info & Legal";
  if (/photo-signature-resizer|bank-exam-photo-resizer/.test(parts[0])) return "Exam Preset";
  if (/under-\d+kb|without-upload|offline|maker-pdf|generator-free|generator-india|with-upi-qr|inclusive-exclusive|calculator-online|calculator-india/.test(parts[0])) {
    return "Quick Preset";
  }
  return "Core Tool";
}

function detectLanguage(html, urlPath) {
  const htmlLang = (html.match(/<html[^>]*\blang="([^"]+)"/i) || [])[1];
  if (htmlLang) return htmlLang.toLowerCase().split("-")[0];
  const seg = urlPath.replace(/^\/+/, "").split("/")[0];
  return LANG_CODES.has(seg) ? seg : "en";
}

function resolveLocalRef(fromFile, ref) {
  if (!ref || ref.startsWith("#") || /^(mailto|tel|sms|javascript|data|blob|https?):/i.test(ref) || ref.includes("${")) {
    return true;
  }
  const clean = ref.split("#")[0].split("?")[0];
  if (!clean || clean === "/") return fs.existsSync(path.join(ROOT, "index.html"));
  const target = clean.startsWith("/")
    ? path.join(ROOT, clean.replace(/^\/+/, "").replace(/\/+$/, ""))
    : path.resolve(path.dirname(fromFile), clean);
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return true;
  if (fs.existsSync(target + ".html") && fs.statSync(target + ".html").isFile()) return true;
  if (fs.existsSync(path.join(target, "index.html"))) return true;
  if (clean === "/privacy-policy" || clean === "/privacy-policy/") return fs.existsSync(path.join(ROOT, "privacy", "index.html"));
  return false;
}

function scanProject() {
  const files = walkHtmlFiles(ROOT);
  const sitemapPath = path.join(ROOT, "sitemap.xml");
  const sitemapSet = new Set();
  if (fs.existsSync(sitemapPath)) {
    const xml = fs.readFileSync(sitemapPath, "utf8");
    for (const m of xml.matchAll(/<loc>(.*?)<\/loc>/gi)) {
      sitemapSet.add(m[1].trim());
    }
  }

  const rawPages = [];
  const titleCounts = new Map();
  const descCounts = new Map();

  for (const filePath of files) {
    const relFile = path.relative(ROOT, filePath).replace(/\\/g, "/");
    const html = fs.readFileSync(filePath, "utf8");

    let urlPath;
    if (relFile === "index.html") urlPath = "/";
    else if (relFile.endsWith("/index.html")) urlPath = "/" + relFile.slice(0, -"index.html".length);
    else urlPath = "/" + relFile;

    const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || "";
    const description = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1]?.trim() || "";
    const robots = (html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i) || [])[1]?.trim() || "";
    const canonical = (html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i) || [])[1]?.trim() || "";
    const isNoindex = /noindex/i.test(robots);

    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map(m => stripTags(m[1]));
    const h2s = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => stripTags(m[1]));
    const h3s = [...html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map(m => stripTags(m[1]));

    const og = {
      title: (html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/i) || [])[1] || "",
      description: (html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i) || [])[1] || "",
      url: (html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i) || [])[1] || "",
      type: (html.match(/<meta\s+property="og:type"\s+content="([^"]*)"/i) || [])[1] || "",
      image: (html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i) || [])[1] || ""
    };
    const twitter = {
      card: (html.match(/<meta\s+name="twitter:card"\s+content="([^"]*)"/i) || [])[1] || "",
      title: (html.match(/<meta\s+name="twitter:title"\s+content="([^"]*)"/i) || [])[1] || "",
      description: (html.match(/<meta\s+name="twitter:description"\s+content="([^"]*)"/i) || [])[1] || ""
    };

    const hreflangs = [...html.matchAll(/<link\s+[^>]*rel="alternate"[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"/gi)]
      .map(m => ({ lang: m[1].trim(), href: m[2].trim() }));

    const jsonLdBlocks = [];
    for (const m of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
      try {
        const parsed = JSON.parse(m[1]);
        const nodes = Array.isArray(parsed["@graph"]) ? parsed["@graph"] : [parsed];
        jsonLdBlocks.push({ valid: true, types: nodes.map(n => n["@type"]).filter(Boolean) });
      } catch (e) {
        jsonLdBlocks.push({ valid: false, error: e.message, types: [] });
      }
    }

    const imgs = [...html.matchAll(/<img\b([^>]*)>/gi)];
    const missingAltCount = imgs.filter(m => !/\balt=/i.test(m[1])).length;

    const brokenLinks = [];
    const internalTargets = new Set();
    for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"/gi)) {
      const ref = m[1].trim();
      if (!resolveLocalRef(filePath, ref)) brokenLinks.push(ref);
      const clean = ref.split("#")[0].split("?")[0];
      if (clean.startsWith("/")) {
        const norm = (clean !== "/" && !clean.endsWith("/") && !/\.[a-z0-9]+$/i.test(clean)) ? clean + "/" : clean;
        internalTargets.add(norm);
      }
    }

    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const mainText = stripTags(mainMatch ? mainMatch[1] : html);
    const wordCount = mainText ? mainText.split(" ").length : 0;

    if (!isNoindex) {
      if (title) titleCounts.set(title, (titleCounts.get(title) || 0) + 1);
      if (description) descCounts.set(description, (descCounts.get(description) || 0) + 1);
    }

    rawPages.push({
      id: urlPath,
      file: relFile,
      urlPath,
      fullUrl: `${DOMAIN}${urlPath}`,
      category: classifyPage(urlPath, isNoindex),
      language: detectLanguage(html, urlPath),
      isNoindex,
      inSitemap: sitemapSet.has(canonical),
      title,
      titleLen: title.length,
      description,
      descLen: description.length,
      robots,
      canonical,
      canonicalMatchesUrl: canonical === `${DOMAIN}${urlPath}`,
      h1Count: h1s.length,
      h1: h1s[0] || "",
      h2Count: h2s.length,
      h3Count: h3s.length,
      wordCount,
      og,
      twitter,
      hreflangCount: hreflangs.length,
      jsonLdBlocks,
      totalImages: imgs.length,
      missingAltCount,
      brokenLinks,
      outboundInternalCount: internalTargets.size,
      internalTargets: [...internalTargets],
      inboundInternalCount: 0
    });
  }

  // Compute inbound internal link counts
  const pageByPath = new Map(rawPages.map(p => [p.urlPath, p]));
  for (const p of rawPages) {
    for (const target of p.internalTargets) {
      if (target !== p.urlPath && pageByPath.has(target)) {
        pageByPath.get(target).inboundInternalCount++;
      }
    }
  }

  // Mark duplicate titles/descriptions among indexable pages
  for (const p of rawPages) {
    p.duplicateTitle = !p.isNoindex && p.title ? titleCounts.get(p.title) > 1 : false;
    p.duplicateDescription = !p.isNoindex && p.description ? descCounts.get(p.description) > 1 : false;
    delete p.internalTargets;
  }

  return rawPages;
}

module.exports = { scanProject, ROOT };
