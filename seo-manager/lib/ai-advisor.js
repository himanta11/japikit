"use strict";

const fs = require("fs");
const path = require("path");
const { loadGscStore, analyzeGscData } = require("./gsc-importer");

const BASE_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(BASE_DIR, "..");
const INVENTORY_PATH = path.join(BASE_DIR, "data", "seo-inventory.json");

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "your", "you", "are",
  "how", "what", "why", "can", "use", "using", "best", "free", "online",
  "tool", "tools", "japikit", "instant", "without", "upload", "no", "in", "on",
  "to", "of", "a", "an", "by", "or", "at", "is", "it", "as", "be"
]);

const APPROVAL_STATUS = "Read-Only — Pending Manual Approval";

function readLocalEnv(rootDir = ROOT) {
  const envPath = path.join(rootDir, ".env");
  const vars = {};
  if (!fs.existsSync(envPath)) return vars;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) vars[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
  }
  return vars;
}

function isAiApiConfigured() {
  const envVars = readLocalEnv();
  return Boolean(process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY || envVars.OPENAI_API_KEY || envVars.GEMINI_API_KEY);
}

/**
 * Approximates Google SERP pixel width for a string so titles/descriptions
 * are evaluated by display width rather than rigid character counts.
 */
function estimateSerpPixelWidth(text) {
  let px = 0;
  for (const ch of String(text || "")) {
    if ("WMmw@%".includes(ch)) px += 12;
    else if ("ilI1.,:;!|tfj'".includes(ch)) px += 4.5;
    else if (ch === " ") px += 4;
    else if (ch >= "A" && ch <= "Z") px += 9.5;
    else px += 8;
  }
  return Math.round(px);
}

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function jaccardSimilarity(tokensA, tokensB) {
  const a = new Set(tokensA);
  const b = new Set(tokensB);
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
}

function resolveSafePagePath(rootDir, relFile) {
  if (!relFile || typeof relFile !== "string") return null;
  const base = path.resolve(rootDir);
  const full = path.resolve(base, relFile);
  const rel = path.relative(base, full);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  return full;
}

function inspectPageSignals(rootDir, page) {
  const links = new Set();
  let visibleFaqCount = typeof page.visibleFaqCount === "number" ? page.visibleFaqCount : 0;
  let hasStepsOrLists = false;
  let hasExamples = false;
  let hasLimitationsOrPrivacy = false;

  const full = resolveSafePagePath(rootDir, page.file);
  if (full) {
    try {
      const html = fs.readFileSync(full, "utf8");
      for (const m of html.matchAll(/<a\s+[^>]*href="([^"]+)"/gi)) {
        const clean = m[1].split("#")[0].split("?")[0];
        if (clean.startsWith("/")) {
          const norm = (clean !== "/" && !clean.endsWith("/") && !/\.[a-z0-9]+$/i.test(clean)) ? clean + "/" : clean;
          links.add(norm);
        }
      }
      const faqMatches = html.match(/<details\s+class="(?:sc|tool)-faq-item"/gi);
      if (faqMatches) visibleFaqCount = Math.max(visibleFaqCount, faqMatches.length);
      hasStepsOrLists = /<ol[\s>]|<ul[\s>]|how\s+to|step\s*1/i.test(html);
      hasExamples = /example|sample|e\.g\.|demo/i.test(html);
      hasLimitationsOrPrivacy = /limitation|note:|disclaimer|browser|no upload|client-side|offline/i.test(html);
    } catch {}
  }

  return { links, visibleFaqCount, hasStepsOrLists, hasExamples, hasLimitationsOrPrivacy };
}

function makeRec(fields) {
  return {
    urlPath: fields.urlPath,
    affectedUrls: fields.affectedUrls || [fields.urlPath],
    affectedDetails: fields.affectedDetails || [{ urlPath: fields.urlPath, detail: fields.evidence }],
    priority: fields.priority,
    confidence: fields.confidence || "Medium",
    kind: fields.kind || "SEO Opportunity",
    issue: fields.issue,
    evidence: fields.evidence,
    reason: fields.reason,
    suggestedImprovement: fields.suggestedImprovement,
    dataSource: fields.dataSource,
    source: fields.dataSource,
    approvalStatus: APPROVAL_STATUS
  };
}

function analyzeTechnicalCritical(pages, recs) {
  for (const p of pages) {
    if (!p.title) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Critical",
        confidence: "High",
        kind: "Technical Error",
        issue: "Missing <title> tag",
        evidence: `No <title> element found in ${p.file}.`,
        reason: "Search engines rely on <title> as the primary clickable headline and relevance signal.",
        suggestedImprovement: "Add a unique, intent-focused <title> describing the exact tool or topic.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
    if (p.h1Count !== 1) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Critical",
        confidence: "High",
        kind: "Technical Error",
        issue: p.h1Count === 0 ? "Missing H1 heading" : `Multiple H1 headings (${p.h1Count})`,
        evidence: `Found ${p.h1Count} <h1> tag(s) in ${p.file}.`,
        reason: "A single clear H1 establishes the primary page topic for users and crawlers.",
        suggestedImprovement: "Ensure exactly one descriptive <h1> matches the page's primary search intent.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
    if (!p.canonicalMatchesUrl) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Critical",
        confidence: "High",
        kind: "Technical Error",
        issue: "Canonical URL mismatch or missing",
        evidence: `Canonical is "${p.canonical || "missing"}", expected "${p.fullUrl}".`,
        reason: "Mismatched canonicals can cause Google to drop the page from indexing or consolidate signals elsewhere.",
        suggestedImprovement: `Update <link rel="canonical"> to self-reference ${p.fullUrl}.`,
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
    if (!p.inSitemap) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Critical",
        confidence: "High",
        kind: "Technical Error",
        issue: "Indexable page missing from sitemap.xml",
        evidence: `${p.urlPath} is indexable (${p.robots || "index"}) but absent from sitemap.xml.`,
        reason: "Pages omitted from sitemap.xml are slower to be discovered and recrawled.",
        suggestedImprovement: "Run sitemap generation or verify canonical/noindex status if exclusion is unintended.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
    if (Array.isArray(p.brokenLinks) && p.brokenLinks.length > 0) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Critical",
        confidence: "High",
        kind: "Technical Error",
        issue: `Broken internal link(s) (${p.brokenLinks.length})`,
        evidence: `Unresolved href/src targets on ${p.urlPath}: ${p.brokenLinks.slice(0, 5).join(", ")}.`,
        reason: "Broken internal links waste crawl budget and degrade user experience.",
        suggestedImprovement: "Fix or remove the broken internal link targets.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
    if (Array.isArray(p.jsonLdBlocks) && p.jsonLdBlocks.some((b) => !b.valid)) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Critical",
        confidence: "High",
        kind: "Technical Error",
        issue: "Invalid JSON-LD structured data",
        evidence: `JSON-LD parse error detected in ${p.file}.`,
        reason: "Invalid JSON-LD prevents rich-result eligibility.",
        suggestedImprovement: "Repair JSON-LD syntax and validate schema fields.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
  }
}

function analyzeSmartTitle(p, matchedQueries, recs) {
  if (!p.title) return;
  const titleLower = p.title.toLowerCase();
  const titlePx = estimateSerpPixelWidth(p.title);
  const titleTokens = tokenize(p.title);
  const slugTokens = tokenize(p.urlPath.replace(/\//g, " "));
  const h1Tokens = tokenize(p.h1);
  const primaryTopic = (p.h1 || p.title.split("|")[0] || "").trim();

  if (p.duplicateTitle) {
    recs.push(makeRec({
      urlPath: p.urlPath,
      priority: "High",
      confidence: "High",
      kind: "Technical Error",
      issue: "Duplicate <title> across multiple indexable pages",
      evidence: `Exact title "${p.title}" is shared by multiple indexable pages.`,
      reason: "Duplicate titles weaken page differentiation and increase keyword cannibalization.",
      suggestedImprovement: "Make each page's <title> distinct to reflect its specific tool, preset, or language.",
      dataSource: "Rule-Based On-Page Audit"
    }));
  }

  const brandMatches = titleLower.match(/\bjapikit\b/g);
  if (brandMatches && brandMatches.length > 1) {
    recs.push(makeRec({
      urlPath: p.urlPath,
      priority: "Medium",
      confidence: "High",
      kind: "SEO Opportunity",
      issue: "Repeated brand name in <title>",
      evidence: `"JapiKit" appears ${brandMatches.length} times in "${p.title}".`,
      reason: "Repeating the brand name wastes visible SERP width without adding user intent.",
      suggestedImprovement: `Keep "${primaryTopic} | JapiKit" with a single concise brand suffix.`,
      dataSource: "Rule-Based On-Page Audit"
    }));
  }

  if (titlePx > 590) {
    recs.push(makeRec({
      urlPath: p.urlPath,
      priority: "Medium",
      confidence: "Medium",
      kind: "SEO Opportunity",
      issue: "Title likely to truncate on SERPs (estimated pixel width)",
      evidence: `"${p.title}" is ~${titlePx}px wide (${p.titleLen} chars; desktop SERP limit ~580px).`,
      reason: "Severe pixel truncation cuts off key modifiers or brand context in search results.",
      suggestedImprovement: `Preserve the primary topic ("${primaryTopic}") at the front and trim only redundant filler words so the core intent displays cleanly.`,
      dataSource: "Rule-Based On-Page Audit"
    }));
  }

  if (p.language === "en" && slugTokens.length > 0 && titleTokens.length > 0) {
    const missingSlugTerms = slugTokens.filter((t) => !titleTokens.includes(t) && !/^\d+$/.test(t));
    if (missingSlugTerms.length === slugTokens.length && h1Tokens.length > 0 && jaccardSimilarity(titleTokens, h1Tokens) < 0.25) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Medium",
        confidence: "Medium",
        kind: "SEO Opportunity",
        issue: "Weak alignment between <title>, URL slug, and <h1>",
        evidence: `Title "${p.title}" shares low topic overlap with slug "${p.urlPath}" and H1 "${p.h1}".`,
        reason: "Clear alignment between URL, title, and H1 reinforces topical relevance and user trust.",
        suggestedImprovement: `Include core topic terms (${slugTokens.slice(0, 3).join(", ")}) naturally near the start of <title>.`,
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
  }

  if (p.language === "en" && matchedQueries.length > 0) {
    const topQ = matchedQueries[0];
    const qTokens = tokenize(topQ.key);
    const missingInTitle = qTokens.filter((t) => !titleTokens.includes(t));
    if (topQ.impressions >= 15 && missingInTitle.length > 0 && titleTokens.length > 0) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: topQ.impressions >= 50 ? "High" : "Medium",
        confidence: "Medium",
        kind: "GSC Opportunity",
        issue: `Estimated top GSC query terms missing from <title>: "${topQ.key}"`,
        evidence: `GSC (${topQ.reportingPeriod}): "${topQ.key}" has ${topQ.impressions} impressions, ${topQ.clicks} clicks (${topQ.ctr}% CTR, pos ${topQ.position}). Estimated query-to-page association via token overlap; missing [${missingInTitle.join(", ")}] in <title>.`,
        reason: "Aligning <title> wording with actual search queries may improve relevance and SERP CTR.",
        suggestedImprovement: `Consider incorporating "${topQ.key}" naturally near the beginning of <title> if it matches the page's intent.`,
        dataSource: "GSC + On-Page Audit"
      }));
    }
  }
}

function analyzeSmartMetaDescription(p, matchedQueries, recs) {
  if (!p.description) {
    recs.push(makeRec({
      urlPath: p.urlPath,
      priority: "High",
      confidence: "High",
      kind: "Technical Error",
      issue: "Missing meta description",
      evidence: `No <meta name="description"> found on ${p.urlPath}.`,
      reason: "Without a meta description, Google generates snippets from arbitrary page text that may lack a clear call to action.",
      suggestedImprovement: "Write a concise, benefit-driven summary explaining what the tool does and who it helps.",
      dataSource: "Rule-Based On-Page Audit"
    }));
    return;
  }

  if (p.duplicateDescription) {
    recs.push(makeRec({
      urlPath: p.urlPath,
      priority: "High",
      confidence: "High",
      kind: "Technical Error",
      issue: "Duplicate meta description across multiple pages",
      evidence: `Meta description on ${p.urlPath} is identical to another indexable page: "${p.description}".`,
      reason: "Unique descriptions help searchers distinguish between similar tools, presets, or articles.",
      suggestedImprovement: "Customize the meta description to highlight this page's specific use case or format.",
      dataSource: "Rule-Based On-Page Audit"
    }));
  }

  const descLower = p.description.trim().toLowerCase();
  const titleLower = String(p.title || "").trim().toLowerCase();
  const h1Lower = String(p.h1 || "").trim().toLowerCase();
  if (descLower === titleLower || (h1Lower && descLower === h1Lower)) {
    recs.push(makeRec({
      urlPath: p.urlPath,
      priority: "Medium",
      confidence: "High",
      kind: "SEO Opportunity",
      issue: "Meta description duplicates <title> or <h1> verbatim",
      evidence: `Meta description "${p.description}" repeats the title/H1 without adding snippet value.`,
      reason: "SERP snippets perform better when the description complements the title with concrete benefits or steps.",
      suggestedImprovement: "Expand the meta description with specific output formats, privacy/browser-only benefits, or supported use cases.",
      dataSource: "Rule-Based On-Page Audit"
    }));
  }

  // Flag only clearly excessive width (~1080px+) with exact URL and actual description
  const descPx = estimateSerpPixelWidth(p.description);
  if (descPx > 1080) {
    recs.push(makeRec({
      urlPath: p.urlPath,
      priority: "Low",
      confidence: "Medium",
      kind: "SEO Opportunity",
      issue: "Meta description has clearly excessive SERP width",
      evidence: `URL: ${p.urlPath} — Actual description (~${descPx}px, ${p.descLen} chars): "${p.description}".`,
      reason: "Excessively long descriptions risk cutting off the primary call-to-action in search results.",
      suggestedImprovement: "Keep the core value proposition near the start so key details remain visible before SERP truncation.",
      dataSource: "Rule-Based On-Page Audit"
    }));
  }

  if (p.language === "en" && matchedQueries.length > 0) {
    const topQ = matchedQueries[0];
    const descTokens = tokenize(p.description);
    const qTokens = tokenize(topQ.key);
    if (topQ.impressions >= 25 && qTokens.length > 0 && qTokens.every((t) => !descTokens.includes(t))) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Low",
        confidence: "Low",
        kind: "GSC Opportunity",
        issue: `Meta description lacks top GSC query context ("${topQ.key}")`,
        evidence: `GSC (${topQ.reportingPeriod}): ${topQ.impressions} impressions for "${topQ.key}" (estimated query-to-page association), but none of its terms appear in "${p.description}".`,
        reason: "Matching query terms in the description triggers bolding in SERPs and reassures searchers.",
        suggestedImprovement: `Naturally mention "${topQ.key}" and the concrete outcome in the meta description.`,
        dataSource: "GSC + On-Page Audit"
      }));
    }
  }
}

function matchQueriesToPages(queries, indexablePages) {
  const enPages = indexablePages.filter((p) => p.language === "en");
  const pageTokens = enPages.map((p) => ({
    page: p,
    tokens: new Set([
      ...tokenize(p.urlPath.replace(/\//g, " ")),
      ...tokenize(p.title),
      ...tokenize(p.h1)
    ])
  }));

  const pageToQueries = new Map();
  const queryToPages = new Map();

  for (const q of queries) {
    const qTokens = tokenize(q.key);
    if (qTokens.length === 0) continue;
    const matches = [];
    for (const pt of pageTokens) {
      let hits = 0;
      for (const qt of qTokens) if (pt.tokens.has(qt)) hits++;
      const score = hits / qTokens.length;
      if (score >= 0.5) {
        matches.push({ page: pt.page, score });
      }
    }
    matches.sort((a, b) => b.score - a.score);
    if (matches.length > 0) {
      queryToPages.set(q, matches);
      const bestPage = matches[0].page;
      if (!pageToQueries.has(bestPage.urlPath)) pageToQueries.set(bestPage.urlPath, []);
      pageToQueries.get(bestPage.urlPath).push(q);
    }
  }

  for (const arr of pageToQueries.values()) {
    arr.sort((a, b) => b.impressions - a.impressions);
  }
  return { pageToQueries, queryToPages };
}

function analyzeGscKeywords(indexablePages, gsc, gscByUrl, queryToPages, recs) {
  for (const gp of gsc.lowCtrPages.slice(0, 15)) {
    recs.push(makeRec({
      urlPath: gp.urlPath,
      priority: gp.impressions >= 50 ? "High" : "Medium",
      confidence: "High",
      kind: "GSC Opportunity",
      issue: "High GSC impressions with low CTR",
      evidence: `GSC actual page metrics (${gp.reportingPeriod}): ${gp.impressions} impressions, ${gp.clicks} clicks, ${gp.ctr}% CTR, avg position ${gp.position}.`,
      reason: "Pages already earning impressions can gain immediate clicks when SERP snippets match searcher intent.",
      suggestedImprovement: "Compare top GSC queries against <title> and <meta description>; add clearer intent hooks and concrete benefits.",
      dataSource: "GSC Actual Metrics"
    }));
  }

  for (const gp of gsc.losingTraffic.slice(0, 10)) {
    if (gp.clicksDelta !== null && gp.clicksDelta < 0 && gp.reportingPeriod) {
      recs.push(makeRec({
        urlPath: gp.urlPath,
        priority: "High",
        confidence: "High",
        kind: "GSC Opportunity",
        issue: "Declining GSC clicks vs previous period",
        evidence: `GSC actual comparison (${gp.reportingPeriod}): ${gp.clicksDelta} clicks delta (${gp.clicks} clicks, ${gp.impressions} impressions, pos ${gp.position}).`,
        reason: "Investigating click drops early prevents sustained ranking erosion.",
        suggestedImprovement: "Audit query shifts, check SERP snippet relevance, and refresh worked examples or FAQs.",
        dataSource: "GSC Actual Metrics"
      }));
    }
  }

  for (const q of gsc.strikingKeywords.slice(0, 15)) {
    const matches = queryToPages.get(q) || [];
    const targetUrl = matches.length > 0 ? matches[0].page.urlPath : "/";
    recs.push(makeRec({
      urlPath: targetUrl,
      priority: q.position <= 12 ? "High" : "Medium",
      confidence: matches.length > 0 ? "Medium" : "Low",
      kind: "GSC Opportunity",
      issue: `Striking-distance GSC query: "${q.key}"`,
      evidence: `GSC actual query metrics (${q.reportingPeriod}): Avg position ${q.position}, ${q.impressions} impressions, ${q.clicks} clicks (${q.ctr}% CTR).${matches.length > 0 ? ` Estimated page association (token overlap): ${targetUrl}.` : " No single English page matched by token overlap."}`,
      reason: "Queries between positions 5 and 30 are closest to Page 1 / Top 3 click breakthroughs.",
      suggestedImprovement: `Verify in GSC Performance report whether ${targetUrl} is the landing page for "${q.key}", then strengthen headings, worked examples, and internal links.`,
      dataSource: "GSC + On-Page Audit"
    }));

    const enMatches = matches.filter((m) => m.page.language === "en" && m.score >= 0.6);
    if (enMatches.length >= 2 && q.impressions >= 25) {
      const urls = enMatches.slice(0, 4).map((m) => m.page.urlPath);
      recs.push(makeRec({
        urlPath: urls[0],
        affectedUrls: urls,
        priority: "High",
        confidence: "Medium",
        kind: "GSC Opportunity",
        issue: `Potential keyword cannibalization (estimated overlap) for "${q.key}"`,
        evidence: `GSC (${q.reportingPeriod}): "${q.key}" (${q.impressions} impressions, pos ${q.position}) has estimated token overlap with multiple pages: ${urls.join(", ")}. Confirm in GSC Pages tab before acting.`,
        reason: "If multiple pages target the same query, they may split internal link equity and dilute ranking signals.",
        suggestedImprovement: "Confirm whether both pages actually rank for this query in GSC; if so, differentiate target modifiers or clarify internal anchor text.",
        dataSource: "GSC + On-Page Audit"
      }));
    }
  }
}

function analyzeInternalLinking(indexablePages, signalsByUrl, recs) {
  for (const target of indexablePages) {
    if (target.urlPath === "/" || target.inboundInternalCount >= 2) continue;

    const targetTokens = tokenize(`${target.urlPath.replace(/\//g, " ")} ${target.title} ${target.h1}`);
    const candidates = [];

    for (const src of indexablePages) {
      if (src.urlPath === target.urlPath || src.language !== target.language) continue;
      const srcSig = signalsByUrl.get(src.urlPath);
      const srcLinks = srcSig ? srcSig.links : new Set();
      if (srcLinks.has(target.urlPath)) continue;

      const srcTokens = tokenize(`${src.urlPath.replace(/\//g, " ")} ${src.title} ${src.h1}`);
      const tokenSim = jaccardSimilarity(targetTokens, srcTokens);
      const sameCategory = src.category === target.category;
      const isHub = src.urlPath === "/all-tools/" || src.urlPath === "/" || src.category === "Blog Hub" || src.category === "Language Home";

      // Only suggest genuinely relevant sources (topic overlap, or hub/same-category with some topic connection)
      if (tokenSim >= 0.25 || ((sameCategory || isHub) && tokenSim >= 0.1)) {
        const score = tokenSim + (sameCategory ? 0.15 : 0) + (isHub ? 0.1 : 0);
        candidates.push({ urlPath: src.urlPath, score });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    const topSources = candidates.slice(0, 3).map((c) => c.urlPath);
    if (topSources.length === 0 && target.inboundInternalCount > 0) continue;

    const suggestedAnchor = (target.h1 || target.title.split("|")[0] || target.urlPath).trim();
    const reasonText = target.inboundInternalCount === 0
      ? "Orphan pages receive little crawl priority and are harder for users and search engines to discover."
      : "Adding relevant contextual links from topically related pages strengthens discoverability and user navigation.";

    recs.push(makeRec({
      urlPath: target.urlPath,
      priority: target.inboundInternalCount === 0 ? "High" : "Medium",
      confidence: target.inboundInternalCount === 0 ? "High" : "Medium",
      kind: "SEO Opportunity",
      issue: target.inboundInternalCount === 0
        ? "Orphan page (0 inbound internal links)"
        : "Low internal link support (1 inbound link)",
      evidence: `${target.inboundInternalCount} inbound internal link(s) point to ${target.urlPath}.`,
      reason: reasonText,
      suggestedImprovement: topSources.length > 0
        ? `Source: ${topSources.join(", ")} -> Target: ${target.urlPath} | Suggested anchor: "${suggestedAnchor}" | Reason: Topically related ${target.category} pages that do not currently link to this page.`
        : `Add a contextual link from a relevant ${target.category} or hub page -> Target: ${target.urlPath} | Suggested anchor: "${suggestedAnchor}".`,
      dataSource: "Rule-Based On-Page Audit"
    }));
  }
}

function analyzeContentQuality(indexablePages, signalsByUrl, recs) {
  for (const p of indexablePages) {
    const sig = signalsByUrl.get(p.urlPath) || { visibleFaqCount: 0, hasStepsOrLists: false, hasExamples: false, hasLimitationsOrPrivacy: false };

    // Category-aware content evaluation (never flag by wordCount alone)
    if (p.category === "Core Tool" && p.wordCount < 150) {
      const missingSignals = [];
      if (!sig.hasStepsOrLists) missingSignals.push("usage instructions/steps");
      if (!sig.hasExamples) missingSignals.push("worked examples");
      if (!sig.hasLimitationsOrPrivacy) missingSignals.push("limitations/browser-privacy notes");
      if (missingSignals.length >= 2) {
        recs.push(makeRec({
          urlPath: p.urlPath,
          priority: "Medium",
          confidence: "Medium",
          kind: "SEO Opportunity",
          issue: "Core Tool page lacks supporting instructions/examples",
          evidence: `${p.urlPath} (${p.wordCount} words) is missing ${missingSignals.join(", ")}.`,
          reason: "Tool pages convert and rank better when users can see clear instructions, examples, and scope/privacy notes.",
          suggestedImprovement: `Add ${missingSignals.join(" and ")} below the interactive tool.`,
          dataSource: "Rule-Based On-Page Audit"
        }));
      }
    } else if (p.category === "Blog Article" && p.wordCount < 300 && p.h2Count < 2) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Medium",
        confidence: "Medium",
        kind: "SEO Opportunity",
        issue: "Blog article has limited topic coverage and subheadings",
        evidence: `${p.urlPath} has ${p.wordCount} words and ${p.h2Count} <h2> section(s).`,
        reason: "Informational articles need clear supporting sections to answer follow-up questions thoroughly.",
        suggestedImprovement: "Expand with supporting <h2> sections, practical examples, and actionable takeaways.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    } else if (p.category === "Guide" && p.wordCount < 300 && !sig.hasStepsOrLists) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Medium",
        confidence: "Medium",
        kind: "SEO Opportunity",
        issue: "Guide lacks step-by-step instructions",
        evidence: `${p.urlPath} has ${p.wordCount} words and no ordered/step-by-step list structure detected.`,
        reason: "Guides perform best when structured as clear step-by-step instructions.",
        suggestedImprovement: "Add numbered step-by-step instructions and concrete examples.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    } else if (p.category === "Quick Preset" && p.wordCount < 60 && p.h2Count === 0) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Low",
        confidence: "Medium",
        kind: "SEO Opportunity",
        issue: "Quick Preset lacks brief usage context",
        evidence: `${p.urlPath} has ${p.wordCount} words and 0 <h2> headings.`,
        reason: "Even focused preset pages benefit from a brief section explaining the preset rules or target specs.",
        suggestedImprovement: "Add a short <h2> section summarizing the preset parameters and when to use it.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    }

    // Separate FAQ visibility vs FAQPage JSON-LD check (always optional Low priority)
    const hasFaqSchema = Array.isArray(p.jsonLdBlocks) && p.jsonLdBlocks.some((b) => Array.isArray(b.types) && b.types.includes("FAQPage"));
    if (sig.visibleFaqCount > 0 && !hasFaqSchema) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Low",
        confidence: "Medium",
        kind: "SEO Opportunity",
        issue: "Visible FAQs found without FAQPage JSON-LD (optional)",
        evidence: `${sig.visibleFaqCount} visible FAQ accordion(s) detected on ${p.urlPath}, but no FAQPage JSON-LD block is present.`,
        reason: "Adding matching FAQPage JSON-LD is an optional structured-data enhancement (not a ranking requirement).",
        suggestedImprovement: "Optionally add FAQPage JSON-LD matching the existing visible FAQs.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    } else if (sig.visibleFaqCount === 0 && !hasFaqSchema && (p.category === "Core Tool" || p.category === "Guide" || p.category === "Exam Preset")) {
      recs.push(makeRec({
        urlPath: p.urlPath,
        priority: "Low",
        confidence: "Low",
        kind: "SEO Opportunity",
        issue: "Optional FAQ section missing",
        evidence: `No visible FAQs or FAQPage JSON-LD detected on ${p.urlPath} (${p.category}).`,
        reason: "Optional FAQs can address recurring user questions and edge cases.",
        suggestedImprovement: "If users have common questions about this tool/topic, consider adding 3–5 concise FAQs.",
        dataSource: "Rule-Based On-Page Audit"
      }));
    }
  }

  // Substantial metadata/topic overlap within English pages
  const enPages = indexablePages.filter((p) => p.language === "en" && p.category !== "Language Home");
  const checkedPairs = new Set();
  for (let i = 0; i < enPages.length; i++) {
    const a = enPages[i];
    const tokA = tokenize(`${a.title} ${a.h1} ${a.description}`);
    if (tokA.length < 4) continue;
    for (let j = i + 1; j < enPages.length; j++) {
      const b = enPages[j];
      if (a.title === b.title) continue;
      const tokB = tokenize(`${b.title} ${b.h1} ${b.description}`);
      const sim = jaccardSimilarity(tokA, tokB);
      if (sim >= 0.78) {
        const key = [a.urlPath, b.urlPath].sort().join("|");
        if (!checkedPairs.has(key)) {
          checkedPairs.add(key);
          recs.push(makeRec({
            urlPath: a.urlPath,
            affectedUrls: [a.urlPath, b.urlPath],
            affectedDetails: [
              { urlPath: a.urlPath, detail: `Title: "${a.title}"` },
              { urlPath: b.urlPath, detail: `Title: "${b.title}" (${Math.round(sim * 100)}% overlap)` }
            ],
            priority: "Medium",
            confidence: "Medium",
            kind: "SEO Opportunity",
            issue: "Substantial metadata/topic overlap between two pages",
            evidence: `${a.urlPath} and ${b.urlPath} share ${Math.round(sim * 100)}% title/H1/description token overlap.`,
            reason: "Near-overlapping pages risk competing for identical queries instead of ranking cleanly.",
            suggestedImprovement: "Differentiate each page's angle, target audience, and worked examples.",
            dataSource: "Rule-Based On-Page Audit"
          }));
        }
      }
    }
  }
}

function groupAndDeduplicateRecommendations(recs) {
  const seenExact = new Set();
  const deduped = [];
  for (const r of recs) {
    const key = `${r.urlPath}::${r.issue}`;
    if (!seenExact.has(key)) {
      seenExact.add(key);
      deduped.push(r);
    }
  }

  // Group repetitive Medium/Low rule-based items (>3 pages) while preserving per-URL affectedDetails
  const buckets = new Map();
  const passthrough = [];

  for (const r of deduped) {
    const isGroupable = (r.priority === "Medium" || r.priority === "Low") && r.dataSource === "Rule-Based On-Page Audit";
    if (!isGroupable) {
      passthrough.push(r);
      continue;
    }
    const bKey = `${r.priority}::${r.issue}`;
    if (!buckets.has(bKey)) buckets.set(bKey, []);
    buckets.get(bKey).push(r);
  }

  const finalRecs = [...passthrough];
  for (const [, items] of buckets.entries()) {
    if (items.length <= 3) {
      finalRecs.push(...items);
    } else {
      const sample = items[0];
      const urls = items.map((x) => x.urlPath);
      const details = items.map((x) => ({ urlPath: x.urlPath, detail: x.evidence }));
      finalRecs.push(makeRec({
        urlPath: `${urls[0]} (+${urls.length - 1} more)`,
        affectedUrls: urls,
        affectedDetails: details,
        priority: sample.priority,
        confidence: sample.confidence,
        kind: sample.kind,
        issue: `${sample.issue} (${urls.length} pages)`,
        evidence: `Affects ${urls.length} pages (expand below to inspect each URL and its evidence).`,
        reason: sample.reason,
        suggestedImprovement: sample.suggestedImprovement,
        dataSource: sample.dataSource
      }));
    }
  }

  const order = { Critical: 0, High: 1, Medium: 2, Low: 3 };
  finalRecs.sort((a, b) => (order[a.priority] ?? 9) - (order[b.priority] ?? 9));
  return finalRecs;
}

function generateRuleBasedRecommendations(opts = {}) {
  const rootDir = opts.rootDir || ROOT;
  const invPath = opts.inventoryPath || INVENTORY_PATH;
  const inv = opts.inventory || (fs.existsSync(invPath) ? JSON.parse(fs.readFileSync(invPath, "utf8")) : { pages: [] });
  const gscStore = opts.gscStore || loadGscStore();
  const gsc = analyzeGscData(gscStore);
  const gscByUrl = new Map((gscStore.pages || []).map((p) => [p.urlPath, p]));

  const indexablePages = (inv.pages || []).filter((x) => !x.isNoindex);
  const signalsByUrl = new Map();
  for (const p of indexablePages) {
    signalsByUrl.set(p.urlPath, inspectPageSignals(rootDir, p));
  }

  const { pageToQueries, queryToPages } = matchQueriesToPages(gscStore.queries || [], indexablePages);

  const recs = [];
  analyzeTechnicalCritical(indexablePages, recs);
  analyzeGscKeywords(indexablePages, gsc, gscByUrl, queryToPages, recs);
  for (const p of indexablePages) {
    const matchedQueries = pageToQueries.get(p.urlPath) || [];
    analyzeSmartTitle(p, matchedQueries, recs);
    analyzeSmartMetaDescription(p, matchedQueries, recs);
  }
  analyzeInternalLinking(indexablePages, signalsByUrl, recs);
  analyzeContentQuality(indexablePages, signalsByUrl, recs);

  const finalRecs = groupAndDeduplicateRecommendations(recs);

  return {
    generatedAt: new Date().toISOString(),
    aiApiConfigured: isAiApiConfigured(),
    mode: isAiApiConfigured()
      ? "Context-Aware SEO Advisor + Optional AI Ready (.env key detected server-side)"
      : "Context-Aware Rule-Based SEO Advisor (No API key required)",
    note: "All recommendations are read-only suggestions requiring explicit manual approval. Search volume, keyword difficulty, and traffic are never fabricated.",
    gscConnected: Boolean((gscStore.pages || []).length || (gscStore.queries || []).length),
    totalRecommendations: finalRecs.length,
    recommendations: finalRecs.slice(0, 150)
  };
}

module.exports = {
  isAiApiConfigured,
  generateRuleBasedRecommendations,
  estimateSerpPixelWidth,
  tokenize,
  jaccardSimilarity
};
