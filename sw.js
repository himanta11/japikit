/* ==========================================================================
   JapiKit — Privacy-First Progressive Web App Service Worker
   - Caches static UI shell, CSS, JS tool engines & icons for offline usage
   - NEVER caches user documents, POST requests, blob/data URLs, or analytics
   ========================================================================== */
const CACHE_NAME = "japikit-shell-v20261218f";
const STATIC_ASSETS = [
  "/",
  "/tool.html",
  "/manifest.json",
  "/site.webmanifest",
  "/favicon.svg",
  "/favicon-32x32.png",
  "/apple-touch-icon.png",
  "/android-chrome-192x192.png",
  "/assets/platform-shell.css",
  "/assets/tool-page.css",
  "/assets/platform-shell.js",
  "/assets/i18n-14.js",
  "/assets/pro-manager.js",
  "/assets/business-tools-engine.js",
  "/assets/calculator-tools-engine.js",
  "/assets/pdf-image-tools-engine.js",
  "/assets/photo-id-tools-engine.js",
  "/assets/qr-utility-tools-engine.js",
  "/assets/text-edu-tools-engine.js",
  "/assets/typing-test-engine.js",
  "/name-date-on-photo/",
  "/signature-background-cleaner/",
  "/id-card-a4-print/",
  "/typing-speed-test/"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // Network-first for HTML pages so updates arrive immediately; fallback to cache offline
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/")))
    );
    return;
  }

  // Stale-while-revalidate for static CSS/JS/images
  event.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
