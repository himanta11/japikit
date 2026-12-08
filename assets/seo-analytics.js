/* ==========================================================================
   JapiKit — Privacy-First SEO, Dynamic Meta & Google Analytics 4 (GA4) Helper
   - Asynchronous gtag.js loader (zero Core Web Vitals impact)
   - Strict privacy guard: NEVER tracks form inputs, invoice content, or filenames
   - Dynamic <title>, <meta description>, OG/Twitter & BreadcrumbList sync
   ========================================================================== */
(function () {
  "use strict";

  // =========================================================================
  // GOOGLE ANALYTICS 4 (GA4) CONFIGURATION
  // 👉 Paste your live GA4 Measurement ID on the line below (e.g., "G-ABC123XYZ9").
  // Leave as "G-XXXXXXXXXX" to keep GA4 completely disabled during local/staging use.
  // =========================================================================
  const GA_MEASUREMENT_ID = "G-XXXXXXXXXX";

  const CFG = Object.assign(
    {
      siteOrigin: "https://japikit.com",
      ga4MeasurementId: window.JAPIKIT_GA_MEASUREMENT_ID || GA_MEASUREMENT_ID,
      // Optional Google Search Console verification token when deploying
      gscVerificationToken: ""
    },
    window.JAPIKIT_SEO_CONFIG || {}
  );
  window.JAPIKIT_SEO_CONFIG = CFG;

  function setOrCreateMeta(name, content) {
    if (!content) return;
    let el = document.querySelector(`meta[name="${name}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute("name", name);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  }

  function setOrCreateCanonical(href) {
    if (!href) return;
    let el = document.querySelector('link[rel="canonical"]');
    if (!el) {
      el = document.createElement("link");
      el.setAttribute("rel", "canonical");
      document.head.appendChild(el);
    }
    el.setAttribute("href", href);
  }

  function updateMeta({ title, description, canonical }) {
    if (title) {
      document.title = title;
      const ogT = document.querySelector('meta[property="og:title"]');
      if (ogT) ogT.setAttribute("content", title);
      const twT = document.querySelector('meta[name="twitter:title"]');
      if (twT) twT.setAttribute("content", title);
    }
    if (description) {
      setOrCreateMeta("description", description);
      const ogD = document.querySelector('meta[property="og:description"]');
      if (ogD) ogD.setAttribute("content", description);
      const twD = document.querySelector('meta[name="twitter:description"]');
      if (twD) twD.setAttribute("content", description);
    }
    if (canonical) {
      setOrCreateCanonical(canonical);
      const ogU = document.querySelector('meta[property="og:url"]');
      if (ogU) ogU.setAttribute("content", canonical);
    }
  }

  // Dynamic meta sync for homepage JapiKit builder modes (?mode=receipt|quote|handover)
  function syncDynamicRouteMeta() {
    const p = location.pathname.replace(/\/+$/, "") || "/";
    if (p !== "/" && p !== "/index.html") return;
    const params = new URLSearchParams(location.search);
    const mode = (params.get("mode") || "").toLowerCase();
    const MODE_SEO = {
      deal: {
        title: "Deal & Scope of Work Summary Card Generator — JapiKit",
        description: "Turn messy client chats into a clean 1-page Scope of Work & Deal Summary Card with deliverables, payment terms, and revision limits in 30 seconds.",
        canonical: `${CFG.siteOrigin}/`
      },
      receipt: {
        title: "Free Fee & Payment Receipt Card Generator — JapiKit",
        description: "Issue crisp 1-page Fee & Payment Receipt cards online with paid amount, balance due, UTR/UPI reference, and instant WhatsApp/PDF/PNG sharing.",
        canonical: `${CFG.siteOrigin}/payment-receipt-generator`
      },
      quote: {
        title: "Free Quotation & Payment Request Card (With UPI QR) — JapiKit",
        description: "Create clean client Quotations & Payment Request cards with validity dates, itemized totals, and scannable UPI Auto-QR codes.",
        canonical: `${CFG.siteOrigin}/quotation-generator`
      },
      handover: {
        title: "Equipment & Room Handover Deposit Card Generator — JapiKit",
        description: "Document room rentals, camera/equipment loans, condition checklists, and refundable security deposits on one clean shareable card.",
        canonical: `${CFG.siteOrigin}/`
      }
    };
    if (mode && MODE_SEO[mode]) {
      updateMeta(MODE_SEO[mode]);
    }
  }

  // Inject BreadcrumbList JSON-LD automatically if a page has .tool-breadcrumb but lacks BreadcrumbList schema
  function ensureBreadcrumbJsonLd() {
    const nav = document.querySelector(".tool-breadcrumb");
    if (!nav) return;
    const existing = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some((s) =>
      (s.textContent || "").includes('"BreadcrumbList"')
    );
    if (existing) return;

    const crumbs = [];
    let pos = 1;
    nav.querySelectorAll("a, span[aria-current='page'], span.curr").forEach((el) => {
      const name = (el.textContent || "").trim();
      if (!name || name === ">") return;
      const href = el.tagName === "A" ? el.getAttribute("href") || "/" : location.pathname.replace(/\/+$/, "") || "/";
      const absUrl = href.startsWith("http") ? href : `${CFG.siteOrigin}${href.startsWith("/") ? href : "/" + href}`;
      crumbs.push({ "@type": "ListItem", position: pos++, name, item: absUrl });
    });
    if (crumbs.length < 2) return;

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs
    });
    document.head.appendChild(script);
  }

  // Non-blocking Google Search Console meta verification hook
  function applyGscVerification() {
    if (CFG.gscVerificationToken && !document.querySelector('meta[name="google-site-verification"]')) {
      setOrCreateMeta("google-site-verification", CFG.gscVerificationToken);
    }
  }

  function isValidGa4Id(raw) {
    const id = String(raw || "").trim().toUpperCase();
    if (!id || id === "G-XXXXXXXXXX" || /^G-X+$/.test(id)) return false;
    return /^G-[A-Z0-9]{6,}$/.test(id);
  }

  // Non-blocking, privacy-first GA4 loader (only runs when a real G-... ID is configured)
  function initPrivacySafeGA4() {
    const id = String(CFG.ga4MeasurementId || "").trim();
    if (!isValidGa4Id(id)) return;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_path: location.pathname,
      page_title: document.title
    });

    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);

    // Lightweight, zero-PII tool-tab navigation events (never reads form inputs or file names)
    document.addEventListener("click", (e) => {
      const tab = e.target && e.target.closest ? e.target.closest("[data-mode], [data-blog-cat], .sc-dropdown-link") : null;
      if (!tab) return;
      const mode = tab.getAttribute("data-mode");
      const blogCat = tab.getAttribute("data-blog-cat");
      const href = tab.getAttribute("href");
      if (mode) {
        trackEvent("tool_tab_select", { tool_tab: mode, page_path: location.pathname });
      } else if (blogCat) {
        trackEvent("blog_filter_select", { category: blogCat });
      } else if (href && href.startsWith("/")) {
        trackEvent("tool_nav_click", { target_path: href });
      }
    }, { passive: true });
  }

  // Safe anonymized event tracker (never sends user form inputs, invoice content, or filenames)
  function trackEvent(eventName, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  }

  // AdSense-safe responsive slot controller (hidden until publisher enables)
  function initAdSlots() {
    const adsCfg = Object.assign({ enabled: false }, window.JAPIKIT_ADS_CONFIG || {});
    window.JAPIKIT_ADS_CONFIG = adsCfg;
    const params = new URLSearchParams(location.search);
    const previewOn = params.get("adpreview") === "1";
    const isPro = (() => {
      try {
        const tier = (localStorage.getItem("japikit_pro_tier_v1") || "").toLowerCase();
        return tier === "solo" || tier === "agency" || localStorage.getItem("japikit_pro_unlocked") === "true";
      } catch {
        return false;
      }
    })();
    const shouldShow = (adsCfg.enabled || previewOn) && !isPro;
    document.body.classList.toggle("ads-enabled", shouldShow);
    document.querySelectorAll(".sc-ad-slot").forEach((slot) => {
      if (shouldShow) slot.removeAttribute("hidden");
      else slot.setAttribute("hidden", "");
    });
    if (isPro) {
      document.querySelectorAll('script[src*="googlesyndication.com"]').forEach((el) => el.remove());
    }
  }

  window.SC_SEO = { updateMeta, trackEvent, initAdSlots, isValidGa4Id, config: CFG };

  syncDynamicRouteMeta();
  ensureBreadcrumbJsonLd();
  applyGscVerification();
  initPrivacySafeGA4();
  initAdSlots();
})();
