"use strict";

/**
 * Transparent rule-based SEO audit scorer (0–100).
 * NOTE: This is an internal technical & on-page completeness score only;
 * it does NOT represent Google's ranking algorithm.
 */
function scorePage(p) {
  const checks = [];
  let points = 0;

  if (p.isNoindex) {
    checks.push({
      rule: "Indexing Directive",
      status: "info",
      points: 0,
      max: 0,
      detail: `Page is intentionally marked "${p.robots || "noindex"}" and excluded from sitemap.xml.`
    });
    return { score: null, grade: "noindex", checks, issuesCount: p.brokenLinks.length };
  }

  // 1. Title check (15 pts)
  const titleOk = p.titleLen >= 45 && p.titleLen <= 65 && !p.duplicateTitle;
  const titlePts = !p.title ? 0 : titleOk ? 15 : 9;
  points += titlePts;
  checks.push({
    rule: "SEO Title",
    status: titlePts === 15 ? "pass" : titlePts === 0 ? "fail" : "warn",
    points: titlePts,
    max: 15,
    detail: !p.title
      ? "Missing <title> tag."
      : p.duplicateTitle
      ? `Duplicate title (${p.titleLen} chars).`
      : titleOk
      ? `Unique title (${p.titleLen} chars, within 45–65 range).`
      : `Title length is ${p.titleLen} chars (recommended 45–65 chars).`
  });

  // 2. Meta description check (15 pts)
  const descOk = p.descLen >= 120 && p.descLen <= 165 && !p.duplicateDescription;
  const descPts = !p.description ? 0 : descOk ? 15 : 9;
  points += descPts;
  checks.push({
    rule: "Meta Description",
    status: descPts === 15 ? "pass" : descPts === 0 ? "fail" : "warn",
    points: descPts,
    max: 15,
    detail: !p.description
      ? "Missing meta description."
      : p.duplicateDescription
      ? `Duplicate meta description (${p.descLen} chars).`
      : descOk
      ? `Unique meta description (${p.descLen} chars).`
      : `Description length is ${p.descLen} chars (recommended 120–165 chars).`
  });

  // 3. Heading structure (15 pts)
  const hPts = p.h1Count === 1 && p.h2Count >= 1 ? 15 : p.h1Count === 1 ? 10 : 0;
  points += hPts;
  checks.push({
    rule: "Heading Hierarchy (H1/H2)",
    status: hPts === 15 ? "pass" : hPts > 0 ? "warn" : "fail",
    points: hPts,
    max: 15,
    detail: p.h1Count === 1
      ? `1 H1 found, ${p.h2Count} H2s, ${p.h3Count} H3s.`
      : `Expected 1 H1, found ${p.h1Count}.`
  });

  // 4. Canonical, robots & sitemap (15 pts)
  const techOk = p.canonicalMatchesUrl && p.inSitemap && /index/i.test(p.robots);
  const techPts = techOk ? 15 : (p.canonical ? 8 : 0);
  points += techPts;
  checks.push({
    rule: "Canonical, Robots & Sitemap",
    status: techPts === 15 ? "pass" : techPts > 0 ? "warn" : "fail",
    points: techPts,
    max: 15,
    detail: techOk
      ? "Self-referencing canonical matches URL, index/follow set, and included in sitemap.xml."
      : `Canonical match: ${p.canonicalMatchesUrl}, In sitemap: ${p.inSitemap}, Robots: "${p.robots || "missing"}".`
  });

  // 5. Open Graph & Twitter tags (10 pts)
  const ogOk = Boolean(p.og.title && p.og.description && p.og.url && p.og.image && p.twitter.card);
  const ogPts = ogOk ? 10 : 4;
  points += ogPts;
  checks.push({
    rule: "Social Meta (OG & Twitter)",
    status: ogOk ? "pass" : "warn",
    points: ogPts,
    max: 10,
    detail: ogOk ? "All required Open Graph and Twitter Card tags present." : "One or more OG/Twitter tags missing."
  });

  // 6. Structured Data JSON-LD (10 pts)
  const hasLd = p.jsonLdBlocks.length > 0;
  const allLdValid = hasLd && p.jsonLdBlocks.every(b => b.valid);
  const ldPts = allLdValid ? 10 : hasLd ? 3 : 0;
  points += ldPts;
  checks.push({
    rule: "JSON-LD Structured Data",
    status: allLdValid ? "pass" : "warn",
    points: ldPts,
    max: 10,
    detail: allLdValid
      ? `Valid JSON-LD (${p.jsonLdBlocks.flatMap(b => b.types).join(", ")}).`
      : hasLd
      ? "Invalid JSON-LD syntax detected."
      : "No JSON-LD structured data found."
  });

  // 7. Internal linking & zero broken links (10 pts)
  const isHome = p.urlPath === "/";
  const linkOk = p.brokenLinks.length === 0 && (isHome || p.inboundInternalCount >= 2);
  const linkPts = p.brokenLinks.length > 0 ? 0 : linkOk ? 10 : p.inboundInternalCount === 0 ? 2 : 6;
  points += linkPts;
  checks.push({
    rule: "Internal Links & Crawl Depth",
    status: linkPts === 10 ? "pass" : linkPts >= 6 ? "warn" : "fail",
    points: linkPts,
    max: 10,
    detail: p.brokenLinks.length > 0
      ? `${p.brokenLinks.length} broken internal link(s): ${p.brokenLinks.join(", ")}`
      : `${p.inboundInternalCount} inbound internal link(s), ${p.outboundInternalCount} outbound.`
  });

  // 8. Image alt attributes & content depth (10 pts)
  const imgContentOk = p.missingAltCount === 0 && p.wordCount >= 200;
  const icPts = imgContentOk ? 10 : p.missingAltCount === 0 ? 6 : 3;
  points += icPts;
  checks.push({
    rule: "Image Alt & Content Depth",
    status: icPts === 10 ? "pass" : "warn",
    points: icPts,
    max: 10,
    detail: `${p.wordCount} main words; ${p.totalImages} image(s), ${p.missingAltCount} missing alt.`
  });

  const grade = points >= 85 ? "good" : points >= 65 ? "ok" : "poor";
  const issuesCount = checks.filter(c => c.status !== "pass").length;

  return { score: points, grade, checks, issuesCount };
}

module.exports = { scorePage };
