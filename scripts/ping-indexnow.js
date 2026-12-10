#!/usr/bin/env node
/**
 * Ping all canonical URLs from sitemap.xml to IndexNow (Bing, Yandex, Naver, AI search engines).
 * Usage:
 *   node scripts/ping-indexnow.js
 *   node scripts/ping-indexnow.js --dry-run
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const HOST = "japikit.com";
const KEY = "ddbd14288d1e9d9bc820fe1b4669e71d";
const KEY_FILE = path.join(ROOT, `${KEY}.txt`);
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

async function main() {
  if (!fs.existsSync(KEY_FILE)) {
    throw new Error(`Missing IndexNow key file: ${KEY_FILE}`);
  }
  const fileKey = fs.readFileSync(KEY_FILE, "utf8").trim();
  if (!/^[a-f0-9]{32}$/i.test(fileKey) || fileKey !== KEY) {
    throw new Error(`Invalid IndexNow key in ${KEY_FILE}`);
  }
  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error(`Missing sitemap.xml at ${SITEMAP_PATH}`);
  }

  const xml = fs.readFileSync(SITEMAP_PATH, "utf8");
  const urlSet = new Set();
  for (const match of xml.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/gi)) {
    urlSet.add(match[1].trim());
  }
  const urlList = Array.from(urlSet);
  if (urlList.length === 0) {
    throw new Error("No <loc> URLs found in sitemap.xml");
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList
  };

  if (process.argv.includes("--dry-run")) {
    console.log(
      JSON.stringify(
        {
          status: "DRY_RUN",
          endpoint: INDEXNOW_ENDPOINT,
          host: payload.host,
          key: payload.key,
          keyLocation: payload.keyLocation,
          urlCount: urlList.length,
          sampleUrls: urlList.slice(0, 5)
        },
        null,
        2
      )
    );
    return;
  }

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload)
  });

  const responseText = await res.text();
  console.log(
    JSON.stringify(
      {
        status: res.ok ? "OK" : "ERROR",
        httpStatus: res.status,
        urlCount: urlList.length,
        keyLocation: payload.keyLocation,
        response: responseText || "(empty)"
      },
      null,
      2
    )
  );

  if (!res.ok) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error("IndexNow ping failed:", err.message || err);
  process.exit(1);
});
