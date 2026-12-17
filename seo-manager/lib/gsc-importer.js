"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const BASE_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(BASE_DIR, "data");
const GSC_PATH = path.join(DATA_DIR, "gsc-metrics.json");
const INVENTORY_PATH = path.join(DATA_DIR, "seo-inventory.json");

function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseCsv(text) {
  const lines = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) throw new Error("CSV must contain a header row and at least one data row.");
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i]);
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = vals[idx] !== undefined ? vals[idx] : ""; });
    rows.push(obj);
  }
  return { headers, rows };
}

function parseNum(v) {
  const cleaned = String(v || "").replace(/[,%]/g, "").trim();
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function normalizeUrlToPath(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return u.pathname || "/";
  } catch {
    return String(rawUrl || "").trim();
  }
}

function loadGscStore() {
  if (fs.existsSync(GSC_PATH)) {
    try { return JSON.parse(fs.readFileSync(GSC_PATH, "utf8")); } catch {}
  }
  return { imports: [], pages: [], queries: [], updatedAt: null };
}

function saveGscStore(store) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(GSC_PATH, JSON.stringify(store, null, 2), "utf8");
}

function getInventoryMap() {
  if (!fs.existsSync(INVENTORY_PATH)) return new Map();
  try {
    const inv = JSON.parse(fs.readFileSync(INVENTORY_PATH, "utf8"));
    return new Map((inv.pages || []).map((p) => [p.urlPath, p]));
  } catch {
    return new Map();
  }
}

function importGscCsv({ csvText, type = "auto", reportingPeriod = "Last 28 days" }) {
  const hash = crypto.createHash("sha256").update(String(csvText || "").trim() + "|" + reportingPeriod).digest("hex");
  const store = loadGscStore();

  if (store.imports.some((imp) => imp.hash === hash)) {
    return { status: "DUPLICATE_SKIPPED", hash, message: "This exact GSC CSV export for this reporting period has already been imported." };
  }

  const { headers, rows } = parseCsv(csvText);
  const detectedType = type !== "auto"
    ? type
    : headers.some((h) => h.includes("page") || h.includes("url"))
    ? "pages"
    : "queries";

  const invMap = getInventoryMap();
  const keyCol = headers.find((h) => h.includes("page") || h.includes("url") || h.includes("quer")) || headers[0];
  const clicksCol = headers.find((h) => h === "clicks" || h.startsWith("clicks")) || "clicks";
  const prevClicksCol = headers.find((h) => h.includes("previous") && h.includes("click"));
  const impCol = headers.find((h) => h === "impressions" || h.startsWith("impressions")) || "impressions";
  const prevImpCol = headers.find((h) => h.includes("previous") && h.includes("impression"));
  const ctrCol = headers.find((h) => h === "ctr" || h.startsWith("ctr")) || "ctr";
  const posCol = headers.find((h) => h === "position" || h.startsWith("position")) || "position";

  const normalized = rows.map((r) => {
    const rawKey = r[keyCol] || "";
    const clicks = parseNum(r[clicksCol]);
    const impressions = parseNum(r[impCol]);
    const ctr = parseNum(r[ctrCol]);
    const position = parseNum(r[posCol]);
    const prevClicks = prevClicksCol ? parseNum(r[prevClicksCol]) : null;
    const prevImpressions = prevImpCol ? parseNum(r[prevImpCol]) : null;
    const urlPath = detectedType === "pages" ? normalizeUrlToPath(rawKey) : null;
    const mappedPage = urlPath ? invMap.get(urlPath) : null;

    return {
      key: rawKey,
      urlPath,
      mapped: Boolean(mappedPage),
      pageTitle: mappedPage ? mappedPage.title : null,
      clicks,
      impressions,
      ctr,
      position,
      clicksDelta: prevClicks !== null ? clicks - prevClicks : null,
      impressionsDelta: prevImpressions !== null ? impressions - prevImpressions : null,
      reportingPeriod
    };
  });

  if (detectedType === "pages") store.pages = normalized;
  else store.queries = normalized;

  const importMeta = {
    id: "imp_" + hash.slice(0, 10),
    hash,
    type: detectedType,
    reportingPeriod,
    rowCount: normalized.length,
    mappedCount: detectedType === "pages" ? normalized.filter((x) => x.mapped).length : null,
    importedAt: new Date().toISOString()
  };
  store.imports.unshift(importMeta);
  store.updatedAt = importMeta.importedAt;
  saveGscStore(store);

  return { status: "IMPORTED", importMeta, analytics: analyzeGscData(store) };
}

function analyzeGscData(storeInput) {
  const store = storeInput || loadGscStore();
  const pages = store.pages || [];
  const queries = store.queries || [];

  const totalClicks = pages.reduce((s, p) => s + p.clicks, 0) || queries.reduce((s, q) => s + q.clicks, 0);
  const totalImpressions = pages.reduce((s, p) => s + p.impressions, 0) || queries.reduce((s, q) => s + q.impressions, 0);
  const avgCtr = totalImpressions > 0 ? Math.round((totalClicks / totalImpressions) * 1000) / 10 : 0;

  const lowCtrPages = pages
    .filter((p) => p.impressions >= 10 && p.ctr < 5)
    .sort((a, b) => b.impressions - a.impressions);

  const strikingKeywords = queries
    .filter((q) => q.position >= 5 && q.position <= 30)
    .sort((a, b) => b.impressions - a.impressions);

  const losingTraffic = pages.filter((p) => (p.clicksDelta !== null && p.clicksDelta < 0) || (p.impressionsDelta !== null && p.impressionsDelta < 0));

  return {
    updatedAt: store.updatedAt,
    imports: store.imports,
    totals: {
      pagesCount: pages.length,
      queriesCount: queries.length,
      mappedPagesCount: pages.filter((p) => p.mapped).length,
      totalClicks,
      totalImpressions,
      avgCtr
    },
    lowCtrPages,
    strikingKeywords,
    losingTraffic,
    topPages: [...pages].sort((a, b) => b.impressions - a.impressions).slice(0, 50),
    topQueries: [...queries].sort((a, b) => b.impressions - a.impressions).slice(0, 50)
  };
}

module.exports = {
  parseCsv,
  importGscCsv,
  analyzeGscData,
  loadGscStore
};
