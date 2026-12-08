#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const rawDomain = (process.argv[2] || "").trim().replace(/\/+$/, "");
const rawEmail = (process.argv[3] || "").trim();

if (!rawDomain || !/^https?:\/\/[a-z0-9.-]+/i.test(rawDomain)) {
  console.error("Usage: npm run set-domain -- https://your-domain.com [japikitconverter@gmail.com]");
  process.exit(1);
}

const host = new URL(rawDomain).host;
const targetEmail = rawEmail || "japikitconverter@gmail.com";
const EXTS = new Set([".html", ".xml", ".txt", ".js", ".json", ".md", ".toml", ".webmanifest"]);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "scripts") continue;
      walk(full, out);
    } else if (EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

const files = walk(ROOT);
let updated = 0;

for (const file of files) {
  let text = fs.readFileSync(file, "utf8");
  if (!text.includes("japikit.com")) continue;
  const next = text
    .replace(/https?:\/\/japikit\.com/gi, rawDomain)
    .replace(/japikitconverter@gmail\.com/gi, targetEmail)
    .replace(/japikit\.com/gi, host);
  if (next !== text) {
    fs.writeFileSync(file, next, "utf8");
    updated++;
  }
}

console.log(`Updated ${updated} files to domain "${rawDomain}" and support email "${targetEmail}".`);
console.log("Run `npm run check` to verify canonicals, sitemap, and JSON-LD.");
