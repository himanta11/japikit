"use strict";

const fs = require("fs");
const path = require("path");
const { loadGscStore, analyzeGscData } = require("./gsc-importer");

const BASE_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(BASE_DIR, "..");
const INVENTORY_PATH = path.join(BASE_DIR, "data", "seo-inventory.json");

function readLocalEnv() {
  const envPath = path.join(ROOT, ".env");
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

function generateRuleBasedRecommendations() {
  const inv = fs.existsSync(INVENTORY_PATH) ? JSON.parse(fs.readFileSync(INVENTORY_PATH, "utf8")) : { pages: [] };
  const gscStore = loadGscStore();
  const gsc = analyzeGscData(gscStore);
  const gscByUrl = new Map((gscStore.pages || []).map((p) => [p.urlPath, p]));

  const recs = [];

  // 1. GSC High-Impression / Low-CTR Pages
  for (const gp of gsc.lowCtrPages.slice(0, 15)) {
    const page = (inv.pages || []).find((p) => p.urlPath === gp.urlPath);
    recs.push({
      urlPath: gp.urlPath,
      source: "GSC Data + Rule Audit",
      priority: gp.impressions >= 50 ? "High" : "Medium",
      issue: "High impressions with low CTR",
      evidence: `GSC (${gp.reportingPeriod}): ${gp.impressions} impressions, ${gp.clicks} clicks, ${gp.ctr}% CTR, avg pos ${gp.position}.`,
      suggestedImprovement: page
        ? `Refine <title> (${page.titleLen} chars) & <meta description> (${page.descLen} chars) to include clear user hooks (Free, No Upload, Instant) without exceeding 60 / 155 chars.`
        : "Refine title & meta description to match top user query intent.",
      reason: "Pages already getting impressions at positions 4–15 gain immediate clicks when SERP snippets match query wording."
    });
  }

  // 2. GSC Striking-Distance Queries (Pos 5–30)
  for (const q of gsc.strikingKeywords.slice(0, 10)) {
    recs.push({
      urlPath: "/",
      source: "GSC Data",
      priority: q.position <= 12 ? "High" : "Medium",
      issue: `Striking-distance keyword: "${q.key}"`,
      evidence: `GSC (${q.reportingPeriod}): Avg position ${q.position}, ${q.impressions} impressions, ${q.clicks} clicks (${q.ctr}% CTR).`,
      suggestedImprovement: `Ensure the matching tool page includes "${q.key}" naturally in its title, H1/H2, worked example, and 2–3 internal links.`,
      reason: "Queries ranking between positions 5 and 30 are closest to Page 1 / Top 3 breakthroughs."
    });
  }

  // 3. On-Page Audit Warnings (Title/Desc length, Low inbound links, Missing Schema)
  for (const p of (inv.pages || []).filter((x) => !x.isNoindex)) {
    if (p.urlPath !== "/" && p.inboundInternalCount === 0) {
      recs.push({
        urlPath: p.urlPath,
        source: "Rule-Based Audit",
        priority: "High",
        issue: "Orphan page (0 inbound internal links)",
        evidence: `0 internal links point to ${p.urlPath}; ${p.wordCount} words.`,
        suggestedImprovement: "Add 2–4 contextual internal links from related tools, /all-tools/, or /blog/ guides.",
        reason: "Orphan pages struggle to get crawled and indexed by Googlebot."
      });
    } else if (p.titleLen > 65 || p.titleLen < 35) {
      recs.push({
        urlPath: p.urlPath,
        source: "Rule-Based Audit",
        priority: p.titleLen > 75 ? "Medium" : "Low",
        issue: `Title length outside 45–62 char sweet spot (${p.titleLen} chars)`,
        evidence: `Current <title>: "${p.title}" (${p.titleLen} chars).`,
        suggestedImprovement: p.titleLen > 65
          ? "Trim redundant trailing words so the full title displays cleanly on desktop & mobile SERPs."
          : "Expand title slightly with an accurate modifier (Free, Online, No Upload).",
        reason: "Titles over ~65 chars risk SERP truncation, lowering CTR."
      });
    } else if (p.descLen > 165 || p.descLen < 110) {
      recs.push({
        urlPath: p.urlPath,
        source: "Rule-Based Audit",
        priority: "Low",
        issue: `Meta description length (${p.descLen} chars)`,
        evidence: `Current description is ${p.descLen} chars (recommended 120–160 chars).`,
        suggestedImprovement: "Tighten or clarify meta description to 140–155 chars summarizing exact tool functionality.",
        reason: "Concise descriptions avoid ellipsis truncation in Google Search."
      });
    }

    const gp = gscByUrl.get(p.urlPath);
    if (gp && gp.clicksDelta !== null && gp.clicksDelta < 0) {
      recs.push({
        urlPath: p.urlPath,
        source: "GSC Data",
        priority: "High",
        issue: "Declining clicks compared to previous period",
        evidence: `GSC delta: ${gp.clicksDelta} clicks (${gp.impressions} impressions).`,
        suggestedImprovement: "Inspect query shifts, verify title/meta alignment, and refresh worked examples or FAQs.",
        reason: "Investigating declining URLs early prevents sustained ranking drops."
      });
    }
  }

  const order = { High: 0, Medium: 1, Low: 2 };
  recs.sort((a, b) => order[a.priority] - order[b.priority]);

  return {
    generatedAt: new Date().toISOString(),
    aiApiConfigured: isAiApiConfigured(),
    mode: isAiApiConfigured() ? "Rule-Based + Optional AI Ready (.env key detected server-side)" : "Rule-Based SEO Advisor (No API key required)",
    note: "All recommendations are read-only suggestions requiring explicit manual approval. Search volume and keyword difficulty are never fabricated.",
    totalRecommendations: recs.length,
    recommendations: recs.slice(0, 100)
  };
}

module.exports = {
  isAiApiConfigured,
  generateRuleBasedRecommendations
};
