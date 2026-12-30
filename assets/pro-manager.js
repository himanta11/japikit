/* ==========================================================================
   JapiKit Centralized Two-Tier Pro & Agency Manager
   - JapiKit Pro — Solo ($7 / ₹499 One-Time)
   - Agency / Team Pack ($19 / ₹1,299 One-Time; $12 / ₹800 upgrade from Solo)
   - Safe namespaced localStorage with strict schema & XSS validation
   - 14-Language i18n (EN/HI/ES/FR/DE/PT/JA/RU/IT/ID/ZH/KO/BN/TA)
   ========================================================================== */
(function () {
  "use strict";

  const TIER_KEY = "japikit_pro_tier_v1";
  const PRO_KEY = "japikit_pro_unlocked";
  const PRO_ACTIVE_KEY = "japikit_pro_active";
  const LANG_KEY = "japikit_lang";

  const BRANDS_KEY = "japikit_agency_brands_v1";
  const ACTIVE_BRAND_KEY = "japikit_active_brand_id_v1";
  const CLIENTS_KEY = "japikit_clients_v1";

  const LEGACY_LOGO_KEY = "japikit_brand_logo";
  const LEGACY_SIG_KEY = "japikit_stamp_image";
  const LEGACY_ACCENT_KEY = "japikit_pro_header_color";
  const LEGACY_BIZ_DEFAULTS_KEY = "japikit_pro_biz_defaults_v1";

  const SOLO_KEYS = ["SCOPEPRO2026", "SCOPE-PRO-2026", "JAPIKITPRO", "JAPIKITPRO2026", "JAPIKIT-PRO-2026", "SCOPELIFE99"];
  const AGENCY_KEYS = ["SCOPEAGENCY2026", "SCOPE-AGENCY-2026", "AGENCYPRO2026", "JAPIKITAGENCY2026", "JAPIKIT-AGENCY-2026", "JAPIKITTEAM2026"];

  const MAX_BRANDS = 15;
  const MAX_CLIENTS = 200;
  const MAX_WORKSPACE_BYTES = 5 * 1024 * 1024;
  const MAX_DATAURL_LEN = 1500000;

  const PRO_I18N = {
    en: {
      activatePro: "✦ Activate Pro",
      activateProMob: "✦ Pro",
      proActive: "✓ Solo Pro",
      proActiveMob: "✓ Solo",
      kicker: "ONE-TIME LIFETIME ACCESS",
      title: "Choose Your One-Time Pro Plan",
      sub: "Pay once. No subscriptions. Calculators, Education, Text & Code Generators stay 100% free forever.",
      ctaUnlock: "⚡ Unlock Solo Pro ($7 / ₹499)",
      fallbackFree: "Download Free (with subtle watermark)",
      fallbackFreeAlt: "Continue with Free Export",
      alreadyPaid: "Already paid? Enter Solo or Agency Unlock Key:",
      activateBtn: "Activate",
      invalidKey: "Invalid unlock key. Enter a Solo/Agency key or click an unlock button above.",
      unlockedToast: "✓ Solo Pro Active across all tools!",
      resetToast: "↺ Switched back to Free tier",
      proBadge: "PRO",
      proUnlockedBadge: "PRO ACTIVE"
    },
    hi: {
      activatePro: "✦ प्रो सक्रिय करें",
      activateProMob: "✦ प्रो",
      proActive: "✓ सोलो प्रो",
      proActiveMob: "✓ प्रो",
      kicker: "वन-टाइम लाइफ़टाइम एक्सेस",
      title: "अपना वन-टाइम Pro प्लान चुनें",
      sub: "एक बार भुगतान, कोई सब्सक्रिप्शन नहीं। कैलकुलेटर, टेक्स्ट और शिक्षा टूल्स हमेशा 100% मुफ़्त।",
      ctaUnlock: "⚡ सोलो प्रो अनलॉक ($7 / ₹499)",
      fallbackFree: "मुफ़्त डाउनलोड करें (हल्के वॉटरमार्क के साथ)",
      fallbackFreeAlt: "मुफ़्त एक्सपोर्ट जारी रखें",
      alreadyPaid: "पहले भुगतान कर चुके हैं? अनलॉक की दर्ज करें:",
      activateBtn: "सक्रिय करें",
      invalidKey: "अमान्य की। कृपया सही की दर्ज करें या ऊपर प्लान चुनें।",
      unlockedToast: "✓ सोलो प्रो सभी टूल्स पर सक्रिय हो गया!",
      resetToast: "↺ फ़्री प्लान पर वापस आ गए",
      proBadge: "PRO",
      proUnlockedBadge: "PRO सक्रिय"
    },
    es: {
      activatePro: "✦ Activar Pro",
      activateProMob: "✦ Pro",
      proActive: "✓ Solo Pro",
      proActiveMob: "✓ Pro",
      kicker: "ACCESO DE POR VIDA • PAGO ÚNICO",
      title: "Elige tu Plan Pro de Pago Único",
      sub: "Paga una vez, sin suscripciones. Calculadoras, Texto y Educación son 100% gratis.",
      ctaUnlock: "⚡ Activar Solo Pro ($7 / ₹499)",
      fallbackFree: "Descargar Gratis (con marca de agua sutil)",
      fallbackFreeAlt: "Continuar con Exportación Gratuita",
      alreadyPaid: "¿Ya pagaste? Ingresa tu clave Solo o Agencia:",
      activateBtn: "Activar",
      invalidKey: "Clave inválida. Usa tu clave de compra o haz clic arriba.",
      unlockedToast: "✓ ¡Solo Pro activado en todas las herramientas!",
      resetToast: "↺ Vuelto al plan gratuito",
      proBadge: "PRO",
      proUnlockedBadge: "PRO ACTIVO"
    },
    fr: {
      activatePro: "✦ Activer Pro",
      activateProMob: "✦ Pro",
      proActive: "✓ Solo Pro",
      proActiveMob: "✓ Pro",
      kicker: "ACCÈS À VIE • PAIEMENT UNIQUE",
      title: "Choisissez votre Licence Pro Unique",
      sub: "Paiement unique, sans abonnement. Calculatrices, Texte et Éducation restent 100% gratuits.",
      ctaUnlock: "⚡ Activer Solo Pro ($7 / ₹499)",
      fallbackFree: "Télécharger Gratuitement (avec filigrane discret)",
      fallbackFreeAlt: "Continuer l'export gratuit",
      alreadyPaid: "Déjà payé ? Entrez votre clé Solo ou Agence :",
      activateBtn: "Activer",
      invalidKey: "Clé invalide. Utilisez votre clé ou cliquez ci-dessus.",
      unlockedToast: "✓ Solo Pro activé sur tous les outils !",
      resetToast: "↺ Retour à la version gratuite",
      proBadge: "PRO",
      proUnlockedBadge: "PRO ACTIF"
    },
    de: {
      activatePro: "✦ Pro aktivieren",
      activateProMob: "✦ Pro",
      proActive: "✓ Solo Pro",
      proActiveMob: "✓ Pro",
      kicker: "EINMALZAHLUNG • LEBENSLANGER ZUGANG",
      title: "Einmaligen Pro-Tarif wählen",
      sub: "Einmal zahlen, kein Abo. Rechner, Text & Bildung bleiben 100% kostenlos.",
      ctaUnlock: "⚡ Solo Pro aktivieren ($7 / ₹499)",
      fallbackFree: "Kostenlos laden (mit dezentem Wasserzeichen)",
      fallbackFreeAlt: "Mit kostenlosem Export fortfahren",
      alreadyPaid: "Bereits bezahlt? Solo- oder Agentur-Schlüssel eingeben:",
      activateBtn: "Aktivieren",
      invalidKey: "Ungültiger Schlüssel. Bitte prüfen oder oben freischalten.",
      unlockedToast: "✓ Solo Pro auf allen Tools aktiv!",
      resetToast: "↺ Zurück zur kostenlosen Version",
      proBadge: "PRO",
      proUnlockedBadge: "PRO AKTIV"
    }
  };

  if (window.SC_I18N_14 && window.SC_I18N_14.PRO_EXTRA) {
    Object.assign(PRO_I18N, window.SC_I18N_14.PRO_EXTRA);
  }

  let activeModalOpts = null;

  // ==================== SAFE STORAGE & SANITIZATION HELPERS ====================
  function lsGet(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function lsSet(key, val) {
    try {
      localStorage.setItem(key, val);
      return true;
    } catch {
      return false;
    }
  }

  function lsRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  }

  function cleanStr(val, maxLen) {
    if (typeof val !== "string") return "";
    return val.replace(/\u0000/g, "").trim().slice(0, maxLen || 240);
  }

  function sanitizeHex(val, fallback) {
    const s = typeof val === "string" ? val.trim() : "";
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s : (fallback || "#0284c7");
  }

  function sanitizeImageDataUrl(val) {
    if (typeof val !== "string" || !val) return "";
    if (val.length > MAX_DATAURL_LEN) return "";
    return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(val) ? val : "";
  }

  function sanitizeDocPrefix(val) {
    return cleanStr(val, 32).replace(/[^A-Za-z0-9\-_\/]/g, "");
  }

  function sanitizeBrand(raw, idx) {
    const obj = raw && typeof raw === "object" ? raw : {};
    const id = cleanStr(obj.id, 64) || ("brand_" + Date.now() + "_" + (idx || 0));
    return {
      id,
      name: cleanStr(obj.name, 120) || "Primary Brand",
      address: cleanStr(obj.address, 320),
      taxId: cleanStr(obj.taxId, 80),
      upi: cleanStr(obj.upi, 120),
      accent: sanitizeHex(obj.accent, "#0284c7"),
      logo: sanitizeImageDataUrl(obj.logo),
      signature: sanitizeImageDataUrl(obj.signature),
      docPrefix: sanitizeDocPrefix(obj.docPrefix),
      termsPreset: cleanStr(obj.termsPreset, 500)
    };
  }

  function sanitizeClient(raw, idx) {
    const obj = raw && typeof raw === "object" ? raw : {};
    const id = cleanStr(obj.id, 64) || ("client_" + Date.now() + "_" + (idx || 0));
    return {
      id,
      name: cleanStr(obj.name, 120),
      company: cleanStr(obj.company, 140),
      address: cleanStr(obj.address, 320),
      taxId: cleanStr(obj.taxId, 80),
      contact: cleanStr(obj.contact, 120)
    };
  }

  // ==================== LANGUAGE HELPERS ====================
  function getLang() {
    try {
      const l = lsGet(LANG_KEY) || document.getElementById("headerLangSelect")?.value || "en";
      return PRO_I18N[l] || (window.SC_I18N_14 && window.SC_I18N_14.AGENCY_I18N && window.SC_I18N_14.AGENCY_I18N[l]) ? l : "en";
    } catch {
      return "en";
    }
  }

  function t(key) {
    const lang = getLang();
    const dict = PRO_I18N[lang] || PRO_I18N.en;
    return dict[key] || PRO_I18N.en[key] || "";
  }

  function tA(key) {
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.tAgency === "function") {
      const val = window.SC_I18N_14.tAgency(getLang(), key);
      if (val) return val;
    }
    const fallback = {
      soloBadge: "✓ Solo Pro",
      soloBadgeMob: "✓ Solo",
      agencyBadge: "✓ Agency",
      agencyBadgeMob: "✓ Agency",
      tierModalTitle: "Choose Your One-Time Pro Plan",
      tierModalSub: "Pay once. No subscriptions. Calculators, Education, Text & Code Generators stay 100% free forever.",
      soloTitle: "Solo Pro",
      soloPrice: "$7 / ₹499",
      soloPeriod: "One-Time",
      soloFeat1: "1 Brand Profile & Watermark Removal",
      soloFeat2: "Custom Logo & Authorized Signature",
      soloFeat3: "High-Res QR with Logo & Standees",
      soloFeat4: "25-File Batch, ≤ 20 KB / 300 DPI Presets & Passport Sheets",
      soloCta: "⚡ Unlock Solo Pro ($7 / ₹499)",
      soloActiveCta: "✓ Solo Pro Active",
      agencyTag: "TEAM & AGENCY",
      agencyTitle: "Agency / Team Pack",
      agencyPrice: "$19 / ₹1,299",
      agencyPeriod: "One-Time",
      agencyFeat1: "Everything in Solo Pro included",
      agencyFeat2: "Multi-Brand Switcher (up to 15 profiles)",
      agencyFeat3: "Saved Client & Vendor Directory",
      agencyFeat4: "Custom Doc Numbering & Terms Presets",
      agencyFeat5: "1-Click Team Workspace (.json) Transfer",
      agencyFeat6: "50-File Extended Batch Queue",
      agencyCta: "🚀 Unlock Agency Pack ($19 / ₹1,299)",
      agencyUpgradeCta: "🚀 Upgrade to Agency ($12 / ₹800 diff)",
      agencyActiveCta: "✓ Agency Pack Active",
      toastAgencyUnlocked: "✓ Agency / Team Pack unlocked across all tools!"
    };
    return fallback[key] || "";
  }

  // ==================== TWO-TIER PRO STATE ====================
  function getTier() {
    const raw = lsGet(TIER_KEY);
    if (raw === "agency" || raw === "solo" || raw === "free") {
      return raw;
    }
    if (lsGet(PRO_KEY) === "true" || lsGet(PRO_ACTIVE_KEY) === "1" || window.SC_PRO === true) {
      return "solo";
    }
    return "free";
  }

  function isPro() {
    const tier = getTier();
    return tier === "solo" || tier === "agency";
  }

  function isAgency() {
    return getTier() === "agency";
  }

  function emitChange(tier) {
    const tVal = tier || getTier();
    try {
      window.dispatchEvent(new CustomEvent("japikit:prochange", {
        detail: {
          unlocked: tVal === "solo" || tVal === "agency",
          tier: tVal,
          isAgency: tVal === "agency"
        }
      }));
    } catch {}
  }

  function emitAgencyChange(reason) {
    try {
      window.dispatchEvent(new CustomEvent("japikit:agencychange", {
        detail: {
          reason: reason || "update",
          tier: getTier(),
          activeBrandId: lsGet(ACTIVE_BRAND_KEY) || ""
        }
      }));
    } catch {}
  }

  function syncUI() {
    const tier = getTier();
    const pro = tier === "solo" || tier === "agency";
    const agency = tier === "agency";

    window.SC_PRO = pro;
    window.SC_PRO_TIER = tier;
    document.body.classList.toggle("pro-unlocked", pro);
    document.body.classList.toggle("is-pro-unlocked", pro);
    document.body.classList.toggle("agency-unlocked", agency);

    const btn = document.getElementById("proUnlockBtn");
    const desk = document.getElementById("proUnlockDesktopText");
    const mob = document.getElementById("proUnlockMobileText");
    if (btn) {
      btn.classList.toggle("is-pro-active", pro);
      btn.classList.toggle("unlocked", pro);
      btn.classList.toggle("is-agency-active", agency);
    }
    if (desk) {
      desk.textContent = agency ? tA("agencyBadge") : (pro ? tA("soloBadge") : t("activatePro"));
    }
    if (mob) {
      mob.textContent = agency ? tA("agencyBadgeMob") : (pro ? tA("soloBadgeMob") : t("activateProMob"));
    }

    document.querySelectorAll("[data-pro-pill]").forEach((el) => {
      if (el.dataset.proPill === "agency") {
        el.textContent = agency ? "AGENCY ACTIVE" : "AGENCY";
        el.classList.toggle("is-unlocked", agency);
      } else {
        el.textContent = agency ? "AGENCY" : (pro ? t("proUnlockedBadge") : t("proBadge"));
        el.classList.toggle("is-unlocked", pro);
      }
    });

    const modal = document.getElementById("proModal");
    if (modal && modal.classList.contains("open")) {
      renderTwoTierCards(modal);
    }

    if (window.SC_SEO && typeof window.SC_SEO.initAdSlots === "function") {
      window.SC_SEO.initAdSlots();
    }
  }

  function setTier(nextTier, opts) {
    const safeTier = nextTier === "agency" ? "agency" : (nextTier === "solo" ? "solo" : "free");
    lsSet(TIER_KEY, safeTier);
    if (safeTier === "free") {
      lsRemove(PRO_KEY);
      lsRemove(PRO_ACTIVE_KEY);
    } else {
      lsSet(PRO_KEY, "true");
      lsSet(PRO_ACTIVE_KEY, "1");
    }

    const cb = activeModalOpts && typeof activeModalOpts.onUnlocked === "function" ? activeModalOpts.onUnlocked : null;
    syncUI();
    closeModal();
    emitChange(safeTier);
    emitAgencyChange("tier");

    const silent = opts && opts.silent;
    if (!silent && typeof window.showToast === "function") {
      if (safeTier === "agency") window.showToast(tA("toastAgencyUnlocked"));
      else if (safeTier === "solo") window.showToast(t("unlockedToast"));
      else window.showToast(t("resetToast"));
    }

    if (cb && safeTier !== "free") {
      setTimeout(() => { try { cb(safeTier); } catch {} }, 40);
    }
  }

  function unlock() {
    // Keep agency if already agency; otherwise unlock Solo Pro
    if (isAgency()) {
      setTier("agency");
    } else {
      setTier("solo");
    }
  }

  function unlockSolo() {
    unlock();
  }

  function unlockAgency() {
    setTier("agency");
  }

  function resetFree() {
    setTier("free");
  }

  // ==================== AGENCY BRANDS & CLIENT DIRECTORY STORAGE ====================
  function seedLegacyBrand() {
    let legacy = {};
    try {
      const raw = lsGet(LEGACY_BIZ_DEFAULTS_KEY);
      if (raw) legacy = JSON.parse(raw) || {};
    } catch {
      legacy = {};
    }
    return sanitizeBrand({
      id: "brand_default",
      name: cleanStr(legacy.fromName, 120) || "Primary Brand",
      address: cleanStr(legacy.fromAddr, 320),
      taxId: cleanStr(legacy.taxId, 80),
      upi: cleanStr(legacy.upi, 120),
      accent: sanitizeHex(legacy.accent || lsGet(LEGACY_ACCENT_KEY), "#0284c7"),
      logo: sanitizeImageDataUrl(lsGet(LEGACY_LOGO_KEY) || ""),
      signature: sanitizeImageDataUrl(lsGet(LEGACY_SIG_KEY) || ""),
      docPrefix: sanitizeDocPrefix(legacy.docPrefix || ""),
      termsPreset: cleanStr(legacy.notes || legacy.termsPreset, 500)
    }, 0);
  }

  function getBrands() {
    const raw = lsGet(BRANDS_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(0, MAX_BRANDS).map((b, i) => sanitizeBrand(b, i));
        }
      } catch {}
    }
    const seeded = [seedLegacyBrand()];
    lsSet(BRANDS_KEY, JSON.stringify(seeded));
    if (!lsGet(ACTIVE_BRAND_KEY)) lsSet(ACTIVE_BRAND_KEY, seeded[0].id);
    return seeded;
  }

  function syncLegacyKeysFromBrand(brand) {
    if (!brand) return;
    if (brand.logo) lsSet(LEGACY_LOGO_KEY, brand.logo);
    else lsRemove(LEGACY_LOGO_KEY);
    if (brand.signature) lsSet(LEGACY_SIG_KEY, brand.signature);
    else lsRemove(LEGACY_SIG_KEY);
    lsSet(LEGACY_ACCENT_KEY, sanitizeHex(brand.accent, "#0284c7"));
    lsSet(LEGACY_BIZ_DEFAULTS_KEY, JSON.stringify({
      fromName: brand.name || "",
      fromAddr: brand.address || "",
      taxId: brand.taxId || "",
      upi: brand.upi || "",
      accent: sanitizeHex(brand.accent, "#0284c7"),
      docPrefix: brand.docPrefix || "",
      notes: brand.termsPreset || ""
    }));
  }

  function getActiveBrand() {
    const brands = getBrands();
    const activeId = lsGet(ACTIVE_BRAND_KEY);
    const found = brands.find((b) => b.id === activeId);
    if (found) return found;
    lsSet(ACTIVE_BRAND_KEY, brands[0].id);
    return brands[0];
  }

  function setActiveBrand(id) {
    const brands = getBrands();
    const found = brands.find((b) => b.id === id);
    if (!found) return null;
    lsSet(ACTIVE_BRAND_KEY, found.id);
    syncLegacyKeysFromBrand(found);
    emitAgencyChange("brand-switch");
    return found;
  }

  function saveBrand(brandInput) {
    const brands = getBrands();
    const clean = sanitizeBrand(brandInput, brands.length);
    const existingIdx = brands.findIndex((b) => b.id === clean.id);

    if (existingIdx >= 0) {
      brands[existingIdx] = clean;
    } else {
      if (!isAgency() && brands.length >= 1) {
        return { ok: false, reason: "agency_required" };
      }
      if (brands.length >= MAX_BRANDS) {
        return { ok: false, reason: "limit_reached", max: MAX_BRANDS };
      }
      brands.push(clean);
    }

    if (!lsSet(BRANDS_KEY, JSON.stringify(brands))) {
      return { ok: false, reason: "storage_quota" };
    }
    lsSet(ACTIVE_BRAND_KEY, clean.id);
    syncLegacyKeysFromBrand(clean);
    emitAgencyChange("brand-save");
    return { ok: true, brand: clean, brands };
  }

  function deleteBrand(id) {
    const brands = getBrands();
    if (brands.length <= 1) {
      return { ok: false, reason: "last_brand" };
    }
    const next = brands.filter((b) => b.id !== id);
    if (next.length === brands.length) return { ok: false, reason: "not_found" };
    lsSet(BRANDS_KEY, JSON.stringify(next));
    if (lsGet(ACTIVE_BRAND_KEY) === id) {
      lsSet(ACTIVE_BRAND_KEY, next[0].id);
      syncLegacyKeysFromBrand(next[0]);
    }
    emitAgencyChange("brand-delete");
    return { ok: true, brands: next, activeBrand: getActiveBrand() };
  }

  function getClients() {
    const raw = lsGet(CLIENTS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.slice(0, MAX_CLIENTS).map((c, i) => sanitizeClient(c, i));
      }
    } catch {}
    return [];
  }

  function saveClient(clientInput) {
    const clients = getClients();
    const clean = sanitizeClient(clientInput, clients.length);
    if (!clean.name && !clean.company) {
      return { ok: false, reason: "empty" };
    }
    if (!clean.name) clean.name = clean.company;

    const existingIdx = clients.findIndex((c) => c.id === clean.id);
    if (existingIdx >= 0) {
      clients[existingIdx] = clean;
    } else {
      if (clients.length >= MAX_CLIENTS) {
        return { ok: false, reason: "limit_reached", max: MAX_CLIENTS };
      }
      clients.unshift(clean);
    }

    if (!lsSet(CLIENTS_KEY, JSON.stringify(clients))) {
      return { ok: false, reason: "storage_quota" };
    }
    emitAgencyChange("client-save");
    return { ok: true, client: clean, clients };
  }

  function deleteClient(id) {
    const clients = getClients();
    const next = clients.filter((c) => c.id !== id);
    lsSet(CLIENTS_KEY, JSON.stringify(next));
    emitAgencyChange("client-delete");
    return { ok: true, clients: next };
  }

  function updateActiveBrandMedia(patch) {
    if (!patch || typeof patch !== "object") return null;
    const brands = getBrands();
    const active = getActiveBrand();
    if (!active) return null;
    const idx = brands.findIndex((b) => b.id === active.id);
    if (idx < 0) return null;
    const merged = Object.assign({}, brands[idx]);
    if ("logo" in patch) merged.logo = sanitizeImageDataUrl(patch.logo || "");
    if ("signature" in patch) merged.signature = sanitizeImageDataUrl(patch.signature || "");
    if ("accent" in patch) merged.accent = sanitizeHex(patch.accent, merged.accent || "#0284c7");
    brands[idx] = sanitizeBrand(merged, idx);
    lsSet(BRANDS_KEY, JSON.stringify(brands));
    syncLegacyKeysFromBrand(brands[idx]);
    emitAgencyChange("brand-media");
    return brands[idx];
  }

  function exportWorkspaceJson() {
    const active = getActiveBrand();
    const brands = getBrands();
    const clients = getClients();
    const payload = {
      schema: "japikit.agency.workspace.v1",
      version: 1,
      exportedAt: new Date().toISOString(),
      activeBrandId: active.id,
      presets: {
        docPrefix: active.docPrefix || "",
        termsPreset: active.termsPreset || "",
        accent: active.accent || "#0284c7"
      },
      brands,
      clients
    };
    return JSON.stringify(payload, null, 2);
  }

  function importWorkspaceJson(rawText) {
    if (typeof rawText !== "string" || !rawText.trim()) {
      return { ok: false, error: "empty" };
    }
    if (rawText.length > MAX_WORKSPACE_BYTES) {
      return { ok: false, error: "too_large" };
    }
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, error: "invalid_json" };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "invalid_schema" };
    }

    const hasBrands = Array.isArray(parsed.brands);
    const hasClients = Array.isArray(parsed.clients);
    if (parsed.schema !== "japikit.agency.workspace.v1" && !hasBrands && !hasClients) {
      return { ok: false, error: "invalid_schema" };
    }

    const brands = hasBrands && parsed.brands.length > 0
      ? parsed.brands.slice(0, MAX_BRANDS).map((b, i) => sanitizeBrand(b, i))
      : getBrands();
    const clients = hasClients
      ? parsed.clients.slice(0, MAX_CLIENTS).map((c, i) => sanitizeClient(c, i)).filter((c) => c.name || c.company)
      : getClients();

    const activeId = cleanStr(parsed.activeBrandId, 64);
    const matchedBrand = brands.find((b) => b.id === activeId) || brands[0];

    if (!lsSet(BRANDS_KEY, JSON.stringify(brands)) || !lsSet(CLIENTS_KEY, JSON.stringify(clients))) {
      return { ok: false, error: "storage_quota" };
    }
    if (matchedBrand) {
      lsSet(ACTIVE_BRAND_KEY, matchedBrand.id);
      syncLegacyKeysFromBrand(matchedBrand);
    }
    emitAgencyChange("workspace-import");
    return { ok: true, brandCount: brands.length, clientCount: clients.length };
  }

  // ==================== TWO-TIER MODAL (XSS-SAFE DOM API) ====================
  function makeEl(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function renderTwoTierCards(modal) {
    const card = modal.querySelector(".sc-modal-card");
    if (!card) return;
    card.classList.add("sc-two-tier-modal");

    const titleEl = card.querySelector("h3");
    if (titleEl) titleEl.textContent = tA("tierModalTitle") || t("title");
    const subEl = titleEl && titleEl.nextElementSibling && titleEl.nextElementSibling.tagName === "P"
      ? titleEl.nextElementSibling
      : null;
    if (subEl) subEl.textContent = tA("tierModalSub") || t("sub");

    // Hide legacy single-tier bullet list and legacy standalone checkout wrapper
    const legacyList = card.querySelector(".sc-modal-list");
    if (legacyList) legacyList.style.display = "none";
    const legacyConfirm = card.querySelector("#confirmUnlockProBtn");
    if (legacyConfirm && !legacyConfirm.closest("#scTwoTierContainer")) {
      const legacyParent = legacyConfirm.parentElement;
      if (legacyParent && legacyParent !== card) legacyParent.style.display = "none";
      else legacyConfirm.style.display = "none";
    }

    let grid = card.querySelector("#scTwoTierContainer");
    if (!grid) {
      grid = makeEl("div", "sc-tier-grid");
      grid.id = "scTwoTierContainer";
      const banner = card.querySelector("#scProContextBanner");
      if (banner) banner.insertAdjacentElement("afterend", grid);
      else if (subEl) subEl.insertAdjacentElement("afterend", grid);
      else card.appendChild(grid);
    }
    grid.textContent = "";

    const tier = getTier();
    const isSoloOrHigher = tier === "solo" || tier === "agency";
    const isAg = tier === "agency";

    // Card 1: Solo Pro ($7 / ₹499)
    const soloCard = makeEl("div", "sc-tier-card solo");
    const soloTop = makeEl("div");
    soloTop.appendChild(makeEl("span", "sc-tier-badge", tA("soloPeriod") || "ONE-TIME"));
    const soloHead = makeEl("div", "sc-tier-head");
    soloHead.appendChild(makeEl("span", "sc-tier-name", tA("soloTitle") || "Solo Pro"));
    soloHead.appendChild(makeEl("span", "sc-tier-price", tA("soloPrice") || "$7 / ₹499"));
    soloTop.appendChild(soloHead);
    const soloList = makeEl("ul", "sc-tier-list");
    ["soloFeat1", "soloFeat2", "soloFeat3", "soloFeat4"].forEach((k) => {
      const txt = tA(k);
      if (txt) soloList.appendChild(makeEl("li", "", txt));
    });
    soloTop.appendChild(soloList);

    const soloBtn = makeEl(
      "button",
      "sc-tier-cta" + (isSoloOrHigher ? " is-active" : ""),
      isSoloOrHigher ? (tA("soloActiveCta") || "✓ Solo Pro Active") : (tA("soloCta") || t("ctaUnlock"))
    );
    soloBtn.type = "button";
    soloBtn.id = "scTierSoloUnlockBtn";
    soloBtn.setAttribute("data-confirm-pro", "solo");
    if (isSoloOrHigher) soloBtn.disabled = true;

    soloCard.appendChild(soloTop);
    soloCard.appendChild(soloBtn);

    // Card 2: Agency / Team Pack ($19 / ₹1,299 or $12 / ₹800 upgrade)
    const agCard = makeEl("div", "sc-tier-card agency");
    const agTop = makeEl("div");
    agTop.appendChild(makeEl("span", "sc-tier-badge", tA("agencyTag") || "TEAM & AGENCY"));
    const agHead = makeEl("div", "sc-tier-head");
    agHead.appendChild(makeEl("span", "sc-tier-name", tA("agencyTitle") || "Agency / Team Pack"));
    agHead.appendChild(makeEl("span", "sc-tier-price", tier === "solo" ? "$12 / ₹800" : (tA("agencyPrice") || "$19 / ₹1,299")));
    agTop.appendChild(agHead);
    const agList = makeEl("ul", "sc-tier-list");
    ["agencyFeat1", "agencyFeat2", "agencyFeat3", "agencyFeat4", "agencyFeat5", "agencyFeat6"].forEach((k) => {
      const txt = tA(k);
      if (txt) agList.appendChild(makeEl("li", "", txt));
    });
    agTop.appendChild(agList);

    const agCtaLabel = isAg
      ? (tA("agencyActiveCta") || "✦ Agency Pack Active")
      : (tier === "solo"
          ? (tA("agencyUpgradeCta") || "🚀 Upgrade to Agency ($12 / ₹800 diff)")
          : (tA("agencyCta") || "🚀 Unlock Agency Pack ($19 / ₹1,299)"));

    const agBtn = makeEl(
      "button",
      "sc-tier-cta primary" + (isAg ? " is-active" : ""),
      agCtaLabel
    );
    agBtn.type = "button";
    agBtn.id = "confirmUnlockAgencyBtn";
    agBtn.setAttribute("data-confirm-agency", "true");
    if (isAg) agBtn.disabled = true;

    agCard.appendChild(agTop);
    agCard.appendChild(agBtn);

    grid.appendChild(soloCard);
    grid.appendChild(agCard);

    // Update key label, placeholder, and activate button
    const keyLbl = card.querySelector('label[for="proKeyInput"]');
    if (keyLbl) keyLbl.textContent = t("alreadyPaid");
    const keyInp = card.querySelector("#proKeyInput");
    if (keyInp) keyInp.placeholder = "SCOPEPRO2026 / SCOPEAGENCY2026";
    const verifyBtn = card.querySelector("#verifyProKeyBtn");
    if (verifyBtn) verifyBtn.textContent = t("activateBtn");
  }

  function ensureModalEnhancements() {
    const modal = document.getElementById("proModal");
    if (!modal) return null;
    const card = modal.querySelector(".sc-modal-card");
    if (!card) return modal;

    let banner = card.querySelector("#scProContextBanner");
    if (!banner) {
      banner = makeEl("div", "sc-pro-context-banner");
      banner.id = "scProContextBanner";
      banner.hidden = true;
      const heading = card.querySelector("h3");
      if (heading && heading.nextElementSibling) {
        heading.nextElementSibling.insertAdjacentElement("afterend", banner);
      } else {
        card.prepend(banner);
      }
    }

    renderTwoTierCards(modal);

    let fbBtn = card.querySelector("#scProFreeFallbackBtn");
    if (!fbBtn) {
      fbBtn = makeEl("button", "sc-pro-fallback-btn");
      fbBtn.type = "button";
      fbBtn.id = "scProFreeFallbackBtn";
      fbBtn.hidden = true;
      const grid = card.querySelector("#scTwoTierContainer");
      if (grid) grid.insertAdjacentElement("afterend", fbBtn);
      else card.appendChild(fbBtn);

      fbBtn.addEventListener("click", () => {
        const fn = activeModalOpts && typeof activeModalOpts.onFreeFallback === "function"
          ? activeModalOpts.onFreeFallback
          : null;
        closeModal();
        if (fn) fn();
      });
    }

    return modal;
  }

  function openModal(opts) {
    activeModalOpts = opts && typeof opts === "object" ? opts : null;
    const modal = ensureModalEnhancements();
    if (!modal) return;

    const banner = modal.querySelector("#scProContextBanner");
    const fbBtn = modal.querySelector("#scProFreeFallbackBtn");
    const statusEl = modal.querySelector("#proKeyStatus");
    if (statusEl) statusEl.textContent = "";

    if (banner) {
      banner.textContent = "";
      if (activeModalOpts && (activeModalOpts.featureTitle || activeModalOpts.featureDesc)) {
        banner.hidden = false;
        const titleDiv = makeEl("div", "sc-pro-ctx-title", "✦ " + String(activeModalOpts.featureTitle || "Pro Feature"));
        banner.appendChild(titleDiv);
        if (activeModalOpts.featureDesc) {
          banner.appendChild(makeEl("div", "sc-pro-ctx-desc", String(activeModalOpts.featureDesc)));
        }
      } else {
        banner.hidden = true;
      }
    }

    if (fbBtn) {
      if (activeModalOpts && typeof activeModalOpts.onFreeFallback === "function") {
        fbBtn.hidden = false;
        fbBtn.textContent = activeModalOpts.freeFallbackLabel || t("fallbackFree");
      } else {
        fbBtn.hidden = true;
      }
    }

    modal.classList.add("open");
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    const modal = document.getElementById("proModal");
    if (modal) {
      modal.classList.remove("open");
      modal.style.display = "";
      modal.setAttribute("aria-hidden", "true");
    }
    activeModalOpts = null;
  }

  function verifyKey(rawKey) {
    const k = String(rawKey || "").trim().toUpperCase();
    if (AGENCY_KEYS.includes(k)) {
      unlockAgency();
      return true;
    }
    if (SOLO_KEYS.includes(k)) {
      unlockSolo();
      return true;
    }
    if (k === "RESETFREE" || k === "FREE") {
      resetFree();
      return true;
    }
    const st = document.getElementById("proKeyStatus");
    if (st) {
      st.style.color = "#dc2626";
      st.textContent = t("invalidKey");
    }
    return false;
  }

  // ==================== GLOBAL LISTENERS ====================
  function bindGlobalListeners() {
    if (window.__SC_PRO_MGR_BOUND) return;
    window.__SC_PRO_MGR_BOUND = true;

    window.addEventListener("storage", (e) => {
      if (
        e.key === TIER_KEY ||
        e.key === PRO_KEY ||
        e.key === PRO_ACTIVE_KEY ||
        e.key === LANG_KEY
      ) {
        syncUI();
        emitChange(getTier());
      }
      if (e.key === BRANDS_KEY || e.key === ACTIVE_BRAND_KEY || e.key === CLIENTS_KEY) {
        emitAgencyChange("storage");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const m = document.getElementById("proModal");
        if (m && m.classList.contains("open")) closeModal();
      }
    });

    document.addEventListener("click", (e) => {
      const agencyBtn = e.target.closest("#confirmUnlockAgencyBtn, [data-confirm-agency='true']");
      if (agencyBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        unlockAgency();
        return;
      }
      const confirmBtn = e.target.closest("#scTierSoloUnlockBtn, #confirmUnlockProBtn, [data-confirm-pro]");
      if (confirmBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        unlockSolo();
        return;
      }
      const verifyBtn = e.target.closest("#verifyProKeyBtn");
      if (verifyBtn) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const inp = document.getElementById("proKeyInput");
        verifyKey(inp ? inp.value : "");
        return;
      }
      const closeBtn = e.target.closest("#closeProModalBtn, [data-close-pro='true']");
      if (closeBtn) {
        e.preventDefault();
        closeModal();
        return;
      }
      const trigger = e.target.closest("#proUnlockBtn, .open-pro-trigger, [data-pro-trigger='true']");
      if (trigger) {
        e.preventDefault();
        e.stopImmediatePropagation();
        openModal(null);
      }
    }, true);

    const modal = document.getElementById("proModal");
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    const langSel = document.getElementById("headerLangSelect");
    langSel?.addEventListener("change", () => setTimeout(syncUI, 10));
    window.addEventListener("japikit:langchange", () => syncUI());
  }

  window.openProModal = function (optsOrEvent) {
    if (optsOrEvent && typeof optsOrEvent.preventDefault === "function") {
      optsOrEvent.preventDefault();
      openModal(null);
    } else {
      openModal(optsOrEvent || null);
    }
  };
  window.closeProModal = closeModal;

  window.SC_PRO_MGR = {
    TIER_KEY,
    PRO_KEY,
    PRO_ACTIVE_KEY,
    BRANDS_KEY,
    ACTIVE_BRAND_KEY,
    CLIENTS_KEY,
    MAX_BRANDS,
    MAX_CLIENTS,
    MAX_WORKSPACE_BYTES,
    getTier,
    isPro,
    isAgency,
    setTier,
    unlock,
    unlockSolo,
    unlockAgency,
    resetFree,
    syncUI,
    openModal,
    closeModal,
    verifyKey,
    t,
    tAgency: tA,
    getBrands,
    getActiveBrand,
    setActiveBrand,
    saveBrand,
    updateActiveBrandMedia,
    deleteBrand,
    getClients,
    saveClient,
    deleteClient,
    exportWorkspaceJson,
    importWorkspaceJson
  };

  bindGlobalListeners();
  syncUI();
})();
