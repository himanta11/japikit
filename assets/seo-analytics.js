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
  const GA_MEASUREMENT_ID = "G-8DQWTZNZX3";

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

  // Dynamic meta sync for JapiKit Deal Builder routes (?mode=receipt|quote|handover)
  function syncDynamicRouteMeta() {
    const p = location.pathname.replace(/\/+$/, "") || "/";
    if (p !== "/deal-builder") return;
    const params = new URLSearchParams(location.search);
    const mode = (params.get("mode") || "").toLowerCase();
    const MODE_SEO = {
      deal: {
        title: "Scope & Deal Card Builder (Receipt, Quote & Handover) — JapiKit",
        description: "Turn messy client chats into a clean 1-page Scope of Work & Deal Builder card with deliverables, payment terms, and revision limits in 30 seconds.",
        canonical: `${CFG.siteOrigin}/deal-builder/`
      },
      receipt: {
        title: "Free Fee & Payment Receipt Card Generator — JapiKit",
        description: "Issue crisp 1-page Fee & Payment Receipt cards online with paid amount, balance due, UTR/UPI reference, and instant WhatsApp/PDF/PNG sharing.",
        canonical: `${CFG.siteOrigin}/payment-receipt-generator/`
      },
      quote: {
        title: "Free Quotation & Payment Request Card (With UPI QR) — JapiKit",
        description: "Create clean client Quotations & Payment Request cards with validity dates, itemized totals, and scannable UPI Auto-QR codes.",
        canonical: `${CFG.siteOrigin}/quotation-generator/`
      },
      handover: {
        title: "Equipment & Room Handover Deposit Card Generator — JapiKit",
        description: "Document room rentals, camera/equipment loans, condition checklists, and refundable security deposits on one clean shareable card.",
        canonical: `${CFG.siteOrigin}/deal-builder/`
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

  const CONSENT_STORAGE_KEY = "japikit_cookie_consent_v1";

  function readConsent() {
    try {
      const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || typeof parsed.analyticsAds !== "boolean") return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeConsent(analyticsAds) {
    const record = {
      essential: true,
      analyticsAds: Boolean(analyticsAds),
      updatedAt: new Date().toISOString()
    };
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {}
    return record;
  }

  function ensureGtagStub() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() { window.dataLayer.push(arguments); };
    }
  }

  function applyGoogleConsentDefault() {
    ensureGtagStub();
    const saved = readConsent();
    const state = saved && saved.analyticsAds ? "granted" : "denied";
    window.gtag("consent", "default", {
      analytics_storage: state,
      ad_storage: state,
      ad_user_data: state,
      ad_personalization: state,
      functionality_storage: "granted",
      security_storage: "granted",
      wait_for_update: 500
    });
  }

  function updateGoogleConsent(analyticsAds) {
    ensureGtagStub();
    const state = analyticsAds ? "granted" : "denied";
    window.gtag("consent", "update", {
      analytics_storage: state,
      ad_storage: state,
      ad_user_data: state,
      ad_personalization: state
    });
  }

  function isValidGa4Id(raw) {
    const id = String(raw || "").trim().toUpperCase();
    if (!id || id === "G-XXXXXXXXXX" || /^G-X+$/.test(id)) return false;
    return /^G-[A-Z0-9]{6,}$/.test(id);
  }

  let ga4Initialized = false;

  // Non-blocking, privacy-first GA4 loader (only runs when a real G-... ID is configured)
  function initPrivacySafeGA4() {
    if (ga4Initialized) return;
    const id = String(CFG.ga4MeasurementId || "").trim();
    if (!isValidGa4Id(id)) return;
    ga4Initialized = true;

    ensureGtagStub();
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
  
  // Privacy-safe GA4 tool lifecycle tracking (never sends filenames, inputs, or PII)
  function initToolLifecycleEvents() {
    const toolId = window.SC_TOOL_ID || "";
    if (!toolId) return;
    trackEvent("tool_open", { tool_id: toolId, page_path: location.pathname });
    let used = false;
    document.addEventListener("change", (ev) => {
      if (!used && ev.target && ev.target.closest(".tool-workspace-grid, .tool-card-panel")) {
        used = true;
        trackEvent("tool_use", { tool_id: toolId, page_path: location.pathname });
      }
    }, { passive: true });
    document.addEventListener("click", (ev) => {
      const btn = ev.target && ev.target.closest("#toolDownloadBtn, #toolActionBtn, .sc-download-btn, .sc-primary-btn");
      if (btn) {
        trackEvent("tool_success", { tool_id: toolId, page_path: location.pathname });
      }
    }, { passive: true });
    window.addEventListener("error", () => {
      trackEvent("tool_error", { tool_id: toolId, page_path: location.pathname });
    });
  }
  window.JAPIKIT_TRACK_TOOL_EVENT = function (eventName, extra) {
    const allowed = new Set(["tool_open", "tool_use", "tool_success", "tool_error"]);
    if (!allowed.has(eventName)) return;
    trackEvent(eventName, Object.assign({ tool_id: window.SC_TOOL_ID || "home", page_path: location.pathname }, extra || {}));
  };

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
      const hasLiveAd = Boolean(slot.querySelector("ins.adsbygoogle"));
      slot.classList.toggle("has-live-ad", shouldShow && hasLiveAd);
      if (shouldShow && hasLiveAd) slot.removeAttribute("hidden");
      else slot.setAttribute("hidden", "");
    });
    if (isPro) {
      document.querySelectorAll('script[src*="googlesyndication.com"]').forEach((el) => el.remove());
    }
  }

  function openCookieSettings(showPrefs = false) {
    let banner = document.getElementById("scCookieBanner");
    if (!banner) banner = buildCookieBanner();
    if (!banner) return;
    const saved = readConsent();
    const toggle = document.getElementById("scCookieAnalyticsToggle");
    if (toggle) toggle.checked = Boolean(saved && saved.analyticsAds);
    const prefs = document.getElementById("scCookiePrefsPanel");
    if (prefs) {
      if (showPrefs) prefs.removeAttribute("hidden");
      else prefs.setAttribute("hidden", "");
    }
    banner.removeAttribute("hidden");
  }

  function buildCookieBanner() {
    if (!document.body || document.getElementById("scCookieBanner")) return document.getElementById("scCookieBanner");
    const banner = document.createElement("aside");
    banner.id = "scCookieBanner";
    banner.className = "sc-cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Cookie and Privacy Consent");
    banner.setAttribute("hidden", "");

    const mainRow = document.createElement("div");
    mainRow.className = "sc-cookie-main";

    const copy = document.createElement("div");
    copy.className = "sc-cookie-copy";
    const title = document.createElement("div");
    title.className = "sc-cookie-title";
    title.textContent = "Your Privacy & Cookie Choices";
    const desc = document.createElement("p");
    desc.className = "sc-cookie-desc";
    desc.append(
      document.createTextNode("All JapiKit tools run 100% locally in your browser with zero file uploads. Optional cookies support privacy-safe analytics and ads. "),
      (() => {
        const a = document.createElement("a");
        a.href = "/privacy/";
        a.textContent = "Privacy Policy";
        return a;
      })()
    );
    copy.append(title, desc);

    const actions = document.createElement("div");
    actions.className = "sc-cookie-actions";

    const btnReject = document.createElement("button");
    btnReject.type = "button";
    btnReject.className = "sc-cookie-btn";
    btnReject.textContent = "Reject Non-Essential";

    const btnPrefs = document.createElement("button");
    btnPrefs.type = "button";
    btnPrefs.className = "sc-cookie-btn";
    btnPrefs.textContent = "Preferences";

    const btnAccept = document.createElement("button");
    btnAccept.type = "button";
    btnAccept.className = "sc-cookie-btn primary";
    btnAccept.textContent = "Accept All";

    actions.append(btnReject, btnPrefs, btnAccept);
    mainRow.append(copy, actions);

    const prefsPanel = document.createElement("div");
    prefsPanel.id = "scCookiePrefsPanel";
    prefsPanel.className = "sc-cookie-prefs";
    prefsPanel.setAttribute("hidden", "");

    const rowEss = document.createElement("div");
    rowEss.className = "sc-cookie-pref-row";
    const essInfo = document.createElement("div");
    essInfo.className = "sc-cookie-pref-info";
    const essStrong = document.createElement("strong");
    essStrong.textContent = "Essential Local Storage (Always Active)";
    const essSpan = document.createElement("span");
    essSpan.textContent = "Required for language preference, local drafts, and Pro/Agency unlock state.";
    essInfo.append(essStrong, essSpan);
    const essState = document.createElement("span");
    essState.style.fontSize = "12px";
    essState.style.fontWeight = "700";
    essState.style.color = "#0369a1";
    essState.textContent = "Active";
    rowEss.append(essInfo, essState);

    const rowAna = document.createElement("label");
    rowAna.className = "sc-cookie-pref-row";
    rowAna.style.cursor = "pointer";
    const anaInfo = document.createElement("div");
    anaInfo.className = "sc-cookie-pref-info";
    const anaStrong = document.createElement("strong");
    anaStrong.textContent = "Analytics & Advertising";
    const anaSpan = document.createElement("span");
    anaSpan.textContent = "Privacy-safe GA4 usage metrics and Google AdSense support for free tools.";
    anaInfo.append(anaStrong, anaSpan);
    const anaInput = document.createElement("input");
    anaInput.type = "checkbox";
    anaInput.id = "scCookieAnalyticsToggle";
    anaInput.style.width = "18px";
    anaInput.style.height = "18px";
    anaInput.style.accentColor = "#0284c7";
    rowAna.append(anaInfo, anaInput);

    const prefFooter = document.createElement("div");
    prefFooter.className = "sc-cookie-pref-footer";
    const btnSavePrefs = document.createElement("button");
    btnSavePrefs.type = "button";
    btnSavePrefs.className = "sc-cookie-btn primary";
    btnSavePrefs.textContent = "Save Preferences";
    prefFooter.appendChild(btnSavePrefs);

    prefsPanel.append(rowEss, rowAna, prefFooter);
    banner.append(mainRow, prefsPanel);
    document.body.appendChild(banner);

    function commitChoice(allowAnalyticsAds) {
      writeConsent(allowAnalyticsAds);
      updateGoogleConsent(allowAnalyticsAds);
      banner.setAttribute("hidden", "");
      if (allowAnalyticsAds) initPrivacySafeGA4();
      initAdSlots();
      initToolLifecycleEvents();
    }

    btnAccept.addEventListener("click", () => commitChoice(true));
    btnReject.addEventListener("click", () => commitChoice(false));
    btnPrefs.addEventListener("click", () => {
      if (prefsPanel.hasAttribute("hidden")) prefsPanel.removeAttribute("hidden");
      else prefsPanel.setAttribute("hidden", "");
    });
    btnSavePrefs.addEventListener("click", () => commitChoice(Boolean(anaInput.checked)));

    return banner;
  }

  function injectFooterCookieTrigger() {
    const targets = document.querySelectorAll(".sc-footer-bottom, .footer-bottom");
    targets.forEach((bar) => {
      if (bar.querySelector("[data-cookie-settings-trigger]")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sc-cookie-footer-btn";
      btn.setAttribute("data-cookie-settings-trigger", "true");
      btn.textContent = "Cookie Settings";
      btn.addEventListener("click", () => openCookieSettings(true));
      bar.appendChild(btn);
    });
    document.querySelectorAll("[data-open-cookie-settings]").forEach((el) => {
      if (el.dataset.cookieBound) return;
      el.dataset.cookieBound = "1";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openCookieSettings(true);
      });
    });
  }

  function initCookieConsent() {
    injectFooterCookieTrigger();
    const saved = readConsent();
    if (!saved) {
      const banner = buildCookieBanner();
      if (banner) banner.removeAttribute("hidden");
    }
  }

  window.SC_SEO = {
    updateMeta,
    trackEvent,
    initAdSlots,
    isValidGa4Id,
    openCookieSettings,
    readCookieConsent: readConsent,
    config: CFG
  };

  applyGoogleConsentDefault();
  syncDynamicRouteMeta();
  ensureBreadcrumbJsonLd();
  applyGscVerification();
  initPrivacySafeGA4();
  initAdSlots();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCookieConsent);
  } else {
    initCookieConsent();
  }
})();
