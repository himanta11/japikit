/* ==========================================================================
   JapiKit Phase 3A — 7 Client-Side QR, Barcode & Utility Tools Engine
   Native Canvas QR/UPI/WiFi/Code128/EAN-13 + Secure Crypto Generators
   5-Language i18n (EN/HI/ES/FR/DE), Download PNG, Copy, Reset & Pro Unlock
   ========================================================================== */
(function () {
  "use strict";

  const TOOL_ID = window.SC_TOOL_ID || "";
  if (!TOOL_ID) return;

  const PRO_KEY_STORAGE = "japikit_pro_unlocked";
  const QR_LOGO_KEY = "japikit_qr_logo";
  const VALID_PRO_KEYS = ["SCOPEPRO2026", "SCOPE-PRO-2026", "JAPIKITPRO", "JAPIKITPRO2026", "JAPIKIT-PRO-2026"];
  const IS_QR_TOOL = ["qr-code-generator", "upi-qr-generator", "wifi-qr-generator"].includes(TOOL_ID);
  const IS_QR_OR_BARCODE = IS_QR_TOOL || TOOL_ID === "barcode-generator";
  const HAS_STANDEE = ["upi-qr-generator", "wifi-qr-generator"].includes(TOOL_ID);

  let qrLogoDataUrl = "";
  let qrLogoImg = null;
  let lastExportBuilder = null;

  function loadQrLogoFromStorage() {
    try { qrLogoDataUrl = localStorage.getItem(QR_LOGO_KEY) || ""; } catch { qrLogoDataUrl = ""; }
    if (qrLogoDataUrl) {
      const img = new Image();
      img.onload = () => { qrLogoImg = img; renderTool(); };
      img.src = qrLogoDataUrl;
    } else {
      qrLogoImg = null;
    }
  }

  // WCAG Relative Luminance & Contrast Ratio helper
  function hexToRgb(hex) {
    const clean = String(hex || "#0f172a").replace("#", "");
    if (clean.length !== 6) return { r: 15, g: 23, b: 42 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }
  function relLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const toLin = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  }
  function getContrastInfo(fg, bg) {
    const lFg = relLuminance(fg);
    const lBg = relLuminance(bg);
    const ratio = (Math.max(lFg, lBg) + 0.05) / (Math.min(lFg, lBg) + 0.05);
    const inverted = lFg > lBg + 0.05;
    return { ratio, inverted, isLow: ratio < 3.5 || inverted };
  }
  function isDefaultColors(fg, bg) {
    const f = String(fg || "").toLowerCase();
    const b = String(bg || "").toLowerCase();
    return (f === "#0f172a" || f === "#000000") && b === "#ffffff";
  }

  const QRU_I18N = {
    en: {
      btnGenerate: "⚡ Generate",
      btnDownload: "⬇ Download PNG",
      btnCopy: "📋 Copy Result",
      btnCopyPayload: "📋 Copy Payload",
      btnPrintStandee: "🖨 Print Standee",
      btnCopied: "✓ Copied!",
      btnReset: "↺ Reset",
      toastGenerated: "✓ Generated fresh output!",
      toastCopied: "✓ Copied to clipboard!",
      toastReset: "↺ Reset to defaults",
      secInstructions: "How to Use This Tool",
      secFaq: "Frequently Asked Questions",
      secRelated: "Related QR & Utility Tools",
      proUnlock: "✦ Activate Pro",
      proActive: "✓ Pro Active",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      footerNote: "Generated Locally in Browser • JapiKit"
    },
    hi: {
      btnGenerate: "⚡ जनरेट करें",
      btnDownload: "⬇ PNG डाउनलोड करें",
      btnCopy: "📋 परिणाम कॉपी करें",
      btnCopyPayload: "📋 पेलोड कॉपी करें",
      btnPrintStandee: "🖨 स्टैंडी प्रिंट करें",
      btnCopied: "✓ कॉपी हो गया!",
      btnReset: "↺ रीसेट",
      toastGenerated: "✓ नया आउटपुट तैयार है!",
      toastCopied: "✓ क्लिपबोर्ड पर कॉपी हो गया!",
      toastReset: "↺ डिफ़ॉल्ट पर रीसेट हो गया",
      secInstructions: "इस टूल का उपयोग कैसे करें",
      secFaq: "अक्सर पूछे जाने वाले प्रश्न",
      secRelated: "संबंधित QR और यूटिलिटी टूल्स",
      proUnlock: "✦ Pro अनलॉक करें",
      proActive: "✓ Pro सक्रिय",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      footerNote: "ब्राउज़र में सुरक्षित रूप से निर्मित • JapiKit"
    },
    es: {
      btnGenerate: "⚡ Generar",
      btnDownload: "⬇ Descargar PNG",
      btnCopy: "📋 Copiar Resultado",
      btnCopyPayload: "📋 Copiar Datos",
      btnPrintStandee: "🖨 Imprimir Tarjeta",
      btnCopied: "✓ ¡Copiado!",
      btnReset: "↺ Reiniciar",
      toastGenerated: "✓ ¡Nuevo resultado generado!",
      toastCopied: "✓ ¡Copiado al portapapeles!",
      toastReset: "↺ Restablecido",
      secInstructions: "Cómo usar esta herramienta",
      secFaq: "Preguntas Frecuentes",
      secRelated: "Herramientas QR y Utilidades Relacionadas",
      proUnlock: "✦ Activar Pro",
      proActive: "✓ Pro Activo",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      footerNote: "Generado localmente en el navegador • JapiKit"
    },
    fr: {
      btnGenerate: "⚡ Générer",
      btnDownload: "⬇ Télécharger PNG",
      btnCopy: "📋 Copier le Résultat",
      btnCopyPayload: "📋 Copier le Contenu",
      btnPrintStandee: "🖨 Imprimer Chevalet",
      btnCopied: "✓ Copié !",
      btnReset: "↺ Réinitialiser",
      toastGenerated: "✓ Nouveau résultat généré !",
      toastCopied: "✓ Copié dans le presse-papiers !",
      toastReset: "↺ Réinitialisé",
      secInstructions: "Comment utiliser cet outil",
      secFaq: "Questions Fréquentes",
      secRelated: "Outils QR et Utilitaires Associés",
      proUnlock: "✦ Activer Pro",
      proActive: "✓ Pro Actif",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      footerNote: "Généré localement dans le navigateur • JapiKit"
    },
    de: {
      btnGenerate: "⚡ Generieren",
      btnDownload: "⬇ PNG herunterladen",
      btnCopy: "📋 Ergebnis kopieren",
      btnCopyPayload: "📋 Payload kopieren",
      btnPrintStandee: "🖨 Aufsteller drucken",
      btnCopied: "✓ Kopiert!",
      btnReset: "↺ Zurücksetzen",
      toastGenerated: "✓ Neue Ausgabe erstellt!",
      toastCopied: "✓ In Zwischenablage kopiert!",
      toastReset: "↺ Zurückgesetzt",
      secInstructions: "Anleitung für dieses Tool",
      secFaq: "Häufig gestellte Fragen",
      secRelated: "Verwandte QR- & Utility-Tools",
      proUnlock: "✦ Pro aktivieren",
      proActive: "✓ Pro Aktiv",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      footerNote: "Lokal im Browser generiert • JapiKit"
    }
  };

  let currentLang = "en";
  let lastCopyText = "";
  let activeCanvas = null;
  let activeDownloadName = "japikit-output.png";

  function tDict() {
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.resolveDict === "function") {
      return window.SC_I18N_14.resolveDict(QRU_I18N, currentLang, "qrUtility");
    }
    return QRU_I18N[currentLang] || QRU_I18N.en;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function valOf(id, fb = "") { const e = document.getElementById(id); return e ? e.value : fb; }
  function num(v, fb = 0) { const n = parseFloat(v); return Number.isFinite(n) ? n : fb; }
  function checkedOf(id) { const e = document.getElementById(id); return !!(e && e.checked); }

  function showToast(msg) {
    const el = document.getElementById("toolToast");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ""; }, 3000);
  }
  window.showToast = showToast;

  // ==================== PRO STATE ====================
  function isProUnlocked() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.isPro === "function") return window.SC_PRO_MGR.isPro();
    try { return localStorage.getItem(PRO_KEY_STORAGE) === "true"; } catch { return false; }
  }
  function syncProUI() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.syncUI === "function") {
      window.SC_PRO_MGR.syncUI();
      return;
    }
    const unlocked = isProUnlocked();
    document.body.classList.toggle("pro-unlocked", unlocked);
    const d = tDict();
    const btn = document.getElementById("proUnlockBtn");
    const desk = document.getElementById("proUnlockDesktopText");
    const mob = document.getElementById("proUnlockMobileText");
    if (btn) btn.classList.toggle("is-pro-active", unlocked);
    if (desk) desk.textContent = unlocked ? d.proActive : d.proUnlock;
    if (mob) mob.textContent = unlocked ? d.proMobileActive : d.proMobile;
  }
  function openProModal(opts) {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.openModal === "function") {
      window.SC_PRO_MGR.openModal(opts || null);
      return;
    }
    document.getElementById("proModal")?.classList.add("open");
  }
  function closeProModal() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.closeModal === "function") {
      window.SC_PRO_MGR.closeModal();
      return;
    }
    document.getElementById("proModal")?.classList.remove("open");
  }
  function unlockProNow() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.unlock === "function") {
      window.SC_PRO_MGR.unlock();
      return;
    }
    try { localStorage.setItem(PRO_KEY_STORAGE, "true"); } catch {}
    syncProUI();
    closeProModal();
    if (window.SC_SEO && typeof window.SC_SEO.initAdSlots === "function") window.SC_SEO.initAdSlots();
    renderTool();
    showToast("✓ JapiKit Pro unlocked!");
  }

  // ==================== PRO QR & BARCODE CONTROLS PANEL ====================
  function getActiveFgBg() {
    if (TOOL_ID === "qr-code-generator") {
      return { fg: valOf("qrFg", "#0f172a"), bg: valOf("qrBg", "#ffffff") };
    }
    return { fg: valOf("scQrFg", "#0f172a"), bg: valOf("scQrBg", "#ffffff") };
  }

  function updateContrastBanner() {
    const box = document.getElementById("scQrContrastStatus");
    if (!box) return;
    const { fg, bg } = getActiveFgBg();
    const info = getContrastInfo(fg, bg);
    if (info.isLow) {
      box.className = "pro-contrast-warn";
      box.innerHTML = `<span>⚠️</span><span><span data-i18n="proContrastWarn">Low contrast detected — scanners may fail. Use a dark foreground on a light background.</span> (${info.ratio.toFixed(1)}:1)</span>`;
    } else {
      box.className = "pro-contrast-ok";
      box.textContent = `✓ Scannable Contrast Safe (${info.ratio.toFixed(1)}:1)`;
    }
  }

  function isUsingQrProPerks() {
    if (!IS_QR_OR_BARCODE) return false;
    const { fg, bg } = getActiveFgBg();
    const res = valOf("scQrExportRes", "std");
    const standee = HAS_STANDEE && checkedOf("scQrStandeeMode");
    const hasLogo = IS_QR_TOOL && Boolean(qrLogoDataUrl);
    return !isDefaultColors(fg, bg) || res !== "std" || standee || hasLogo;
  }

  function mountQrProPanel() {
    if (!IS_QR_OR_BARCODE) return;
    const form = document.getElementById("toolEditorForm");
    if (!form || document.getElementById("scQrProPanel")) return;

    const panel = document.createElement("div");
    panel.id = "scQrProPanel";
    panel.className = "pro-panel-box";
    const needColorPickers = TOOL_ID !== "qr-code-generator";

    panel.innerHTML = `
      <div class="pro-panel-head">
        <span class="pro-panel-title">
          <span class="pro-pill-badge" data-pro-pill>PRO</span>
          <span data-i18n="proQrStudioTitle">Pro Branding, Logo &amp; Print Resolution</span>
        </span>
        <span class="pro-panel-hint" data-i18n="proBrandHint">Preview live for free • Solo Pro ($7 / ₹499) &amp; Agency ($19 / ₹1,299)</span>
      </div>

      <div class="sc-agency-bar" id="scQrAgencyBar">
        <div class="sc-agency-row">
          <span class="pro-pill-badge" data-pro-pill="agency">AGENCY</span>
          <strong id="scQrBrandLbl" style="font-size:12.2px; color:#0f172a;">Active Brand Profile</strong>
          <select id="scQrBrandSelect" aria-label="Active Brand Profile"></select>
        </div>
      </div>

      ${needColorPickers ? `
        <div class="t-row">
          <div class="t-field">
            <label for="scQrFg">Foreground Color</label>
            <div class="sc-color-row">
              <input type="color" id="scQrFg" value="#0f172a" />
              <span style="font-size:12px; color:#475569;">Code / Bars</span>
            </div>
          </div>
          <div class="t-field">
            <label for="scQrBg">Background Color</label>
            <div class="sc-color-row">
              <input type="color" id="scQrBg" value="#ffffff" />
              <span style="font-size:12px; color:#475569;">Light canvas</span>
            </div>
          </div>
        </div>
      ` : ""}

      <div id="scQrContrastStatus" class="pro-contrast-ok">✓ Scannable Contrast Safe</div>

      ${IS_QR_TOOL ? `
        <div class="t-field">
          <label data-i18n="proQrLogoLabel">Center Brand / Shop Logo (Auto ECC-H)</label>
          <div class="pro-upload-row">
            <label class="pro-upload-label">
              <span>📷 Upload Center Logo</span>
              <input type="file" id="scQrLogoUpload" accept="image/*" />
            </label>
            <img id="scQrLogoThumb" class="pro-mini-thumb" alt="QR logo preview" hidden />
            <button type="button" id="scQrLogoClear" class="pro-clear-btn" hidden>&times; Clear</button>
          </div>
        </div>
      ` : ""}

      <div class="t-row">
        <div class="t-field">
          <label for="scQrExportRes" data-i18n="proQrResLabel">Export Resolution &amp; Standee Layout</label>
          <select id="scQrExportRes">
            <option value="std" selected>Standard Print (Free)</option>
            <option value="1024">High-Res 1024 px (Pro)</option>
            <option value="2048">Ultra Print 2048 px (Pro)</option>
          </select>
        </div>
        ${HAS_STANDEE ? `
          <div class="t-field" style="display:flex; align-items:flex-end;">
            <label class="t-check-item" style="width:100%;">
              <input type="checkbox" id="scQrStandeeMode" />
              <span data-i18n="proStandeeLabel">Printable 1-Page Standee Card</span>
            </label>
          </div>
        ` : ""}
      </div>
    `;

    form.appendChild(panel);

    const syncLogoUI = () => {
      const th = document.getElementById("scQrLogoThumb");
      const cl = document.getElementById("scQrLogoClear");
      if (th) { th.src = qrLogoDataUrl || ""; th.hidden = !qrLogoDataUrl; }
      if (cl) cl.hidden = !qrLogoDataUrl;
    };
    syncLogoUI();

    const applyBrandToQr = (brand, withToast) => {
      if (!brand) return;
      const fgEl = document.getElementById(TOOL_ID === "qr-code-generator" ? "qrFg" : "scQrFg");
      if (fgEl && /^#[0-9a-fA-F]{6}$/.test(brand.accent || "")) {
        fgEl.value = brand.accent;
      }
      if (TOOL_ID === "upi-qr-generator") {
        const payeeEl = document.getElementById("upiPayee");
        const vpaEl = document.getElementById("upiVpa");
        if (payeeEl && brand.name && brand.name !== "Primary Brand") payeeEl.value = brand.name;
        if (vpaEl && brand.upi) vpaEl.value = brand.upi;
      }
      if (IS_QR_TOOL) {
        if (brand.logo) {
          qrLogoDataUrl = brand.logo;
          const img = new Image();
          img.onload = () => {
            qrLogoImg = img;
            syncLogoUI();
            updateContrastBanner();
            renderTool();
          };
          img.src = brand.logo;
        } else {
          qrLogoDataUrl = "";
          qrLogoImg = null;
          syncLogoUI();
        }
      }
      updateContrastBanner();
      renderTool();
      if (withToast) {
        const msg = window.SC_PRO_MGR && typeof window.SC_PRO_MGR.tAgency === "function"
          ? window.SC_PRO_MGR.tAgency("toastBrandSwitched")
          : "✓ Switched active brand profile";
        showToast(msg || "✓ Switched active brand profile");
      }
    };

    const populateQrBrands = () => {
      const sel = document.getElementById("scQrBrandSelect");
      const lbl = document.getElementById("scQrBrandLbl");
      if (lbl && window.SC_PRO_MGR && typeof window.SC_PRO_MGR.tAgency === "function") {
        lbl.textContent = window.SC_PRO_MGR.tAgency("brandSwitcherLbl") || "Active Brand Profile";
      }
      if (!sel || !window.SC_PRO_MGR || typeof window.SC_PRO_MGR.getBrands !== "function") return;
      const brands = window.SC_PRO_MGR.getBrands();
      const active = window.SC_PRO_MGR.getActiveBrand();
      sel.textContent = "";
      brands.forEach((b) => {
        const opt = document.createElement("option");
        opt.value = b.id;
        opt.textContent = b.name + (b.upi ? " (" + b.upi + ")" : "");
        if (active && b.id === active.id) opt.selected = true;
        sel.appendChild(opt);
      });
    };
    populateQrBrands();

    document.getElementById("scQrBrandSelect")?.addEventListener("change", (e) => {
      if (!window.SC_PRO_MGR || typeof window.SC_PRO_MGR.setActiveBrand !== "function") return;
      const switched = window.SC_PRO_MGR.setActiveBrand(e.target.value);
      if (switched) applyBrandToQr(switched, true);
    });

    window.addEventListener("japikit:agencychange", populateQrBrands);
    window.addEventListener("japikit:langchange", populateQrBrands);

    document.getElementById("scQrLogoUpload")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas");
          const s = Math.min(1, 220 / Math.max(img.width, img.height));
          c.width = Math.max(1, Math.round(img.width * s));
          c.height = Math.max(1, Math.round(img.height * s));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          qrLogoDataUrl = c.toDataURL("image/png");
          try { localStorage.setItem(QR_LOGO_KEY, qrLogoDataUrl); } catch {}
          const readyImg = new Image();
          readyImg.onload = () => {
            qrLogoImg = readyImg;
            syncLogoUI();
            renderTool();
            showToast("✓ Center logo added (Error Correction upgraded to H)");
          };
          readyImg.src = qrLogoDataUrl;
        };
        img.src = r.result;
      };
      r.readAsDataURL(f);
      e.target.value = "";
    });

    document.getElementById("scQrLogoClear")?.addEventListener("click", () => {
      qrLogoDataUrl = "";
      qrLogoImg = null;
      try { localStorage.removeItem(QR_LOGO_KEY); } catch {}
      syncLogoUI();
      renderTool();
      showToast("Center logo cleared");
    });

    ["scQrFg", "scQrBg", "scQrExportRes", "scQrStandeeMode"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => { updateContrastBanner(); renderTool(); });
      el.addEventListener("change", () => { updateContrastBanner(); renderTool(); });
    });

    // Add Print Standee button next to Download PNG when applicable
    if (HAS_STANDEE) {
      const actions = document.querySelector(".tool-actions-grid");
      if (actions && !document.getElementById("toolPrintStandeeBtn")) {
        const pBtn = document.createElement("button");
        pBtn.type = "button";
        pBtn.id = "toolPrintStandeeBtn";
        pBtn.className = "t-act-btn";
        pBtn.textContent = "🖨 Print Standee";
        pBtn.hidden = true;
        actions.insertBefore(pBtn, document.getElementById("toolCopyTextBtn") || null);
        pBtn.addEventListener("click", () => {
          const doPrint = () => window.print();
          if (!isProUnlocked()) {
            openProModal({
              featureTitle: "Printable 1-Page Payment / WiFi Standee Card",
              featureDesc: "Unlock Pro ($7 / ₹499 one-time) to print clean unbranded tabletop standee cards, or continue with standard free download.",
              freeFallbackLabel: "Download Free Standard PNG (with subtle watermark)",
              onFreeFallback: () => triggerQrPngDownload(true),
              onUnlocked: () => { renderTool(); setTimeout(doPrint, 60); }
            });
            return;
          }
          doPrint();
        });
      }
    }
  }

  // ==================== QR CANVAS RENDERER ====================
  function drawQrMatrixToCanvas(payload, sizePx, ecc = "M", fg = "#0f172a", bg = "#ffffff", frameMeta = null, opts = {}) {
    const c = document.createElement("canvas");
    const isStandee = Boolean(opts.standee && frameMeta);
    const hasFrame = Boolean(frameMeta);
    const qrBox = Math.max(180, Math.min(2048, Math.round(sizePx)));
    const scale = qrBox / 280;
    const pad = Math.round((isStandee ? 36 : (hasFrame ? 26 : 18)) * scale);
    const headerH = isStandee ? Math.round(108 * scale) : (hasFrame ? Math.round(64 * scale) : 0);
    const footerH = isStandee ? Math.round(92 * scale) : (hasFrame ? Math.round(54 * scale) : (opts.addWatermark ? Math.round(24 * scale) : 0));

    c.width = qrBox + pad * 2;
    c.height = headerH + qrBox + pad * 2 + footerH;
    const ctx = c.getContext("2d");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);

    if (hasFrame) {
      const accent = fg && fg.toLowerCase() !== "#ffffff" ? fg : "#0f172a";
      ctx.fillStyle = isStandee ? accent : "#0f172a";
      ctx.fillRect(0, 0, c.width, headerH);
      ctx.fillStyle = "#bae6fd";
      ctx.font = `bold ${Math.max(10, Math.round((isStandee ? 13 : 11) * scale))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(frameMeta.kicker.toUpperCase(), c.width / 2, Math.round((isStandee ? 34 : 24) * scale));
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${Math.max(14, Math.round((isStandee ? 24 : 18) * scale))}px Inter, sans-serif`;
      ctx.fillText(frameMeta.title.slice(0, 32), c.width / 2, Math.round((isStandee ? 68 : 48) * scale));
      if (isStandee && frameMeta.badgeLine) {
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.font = `600 ${Math.max(10, Math.round(12 * scale))}px Inter, sans-serif`;
        ctx.fillText(frameMeta.badgeLine.slice(0, 42), c.width / 2, Math.round(92 * scale));
      }
    }

    const qrX = pad;
    const qrY = headerH + pad;
    const effectiveEcc = opts.logoImg ? "H" : ecc;

    if (typeof window.qrcode === "function") {
      try {
        const qr = window.qrcode(0, effectiveEcc);
        qr.addData(payload || "https://japikit.com");
        qr.make();
        const count = qr.getModuleCount();
        const cell = qrBox / count;
        ctx.fillStyle = fg;
        for (let r = 0; r < count; r++) {
          for (let col = 0; col < count; col++) {
            if (qr.isDark(r, col)) {
              ctx.fillRect(
                Math.floor(qrX + col * cell),
                Math.floor(qrY + r * cell),
                Math.ceil(cell),
                Math.ceil(cell)
              );
            }
          }
        }
      } catch {
        drawDeterministicQrFallback(ctx, payload, qrX, qrY, qrBox, fg);
      }
    } else {
      drawDeterministicQrFallback(ctx, payload, qrX, qrY, qrBox, fg);
    }

    // Center Brand Logo Overlay with white rounded backing (safe with ECC-H)
    if (opts.logoImg) {
      const boxSz = Math.round(qrBox * 0.23);
      const bx = Math.round(qrX + (qrBox - boxSz) / 2);
      const by = Math.round(qrY + (qrBox - boxSz) / 2);
      const rad = Math.max(6, Math.round(boxSz * 0.16));
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") ctx.roundRect(bx, by, boxSz, boxSz, rad);
      else ctx.rect(bx, by, boxSz, boxSz);
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = Math.max(1.5, Math.round(2 * scale));
      ctx.stroke();
      const innerPad = Math.round(boxSz * 0.14);
      const avail = boxSz - innerPad * 2;
      const ratio = Math.min(avail / opts.logoImg.width, avail / opts.logoImg.height);
      const lw = opts.logoImg.width * ratio;
      const lh = opts.logoImg.height * ratio;
      ctx.drawImage(opts.logoImg, bx + (boxSz - lw) / 2, by + (boxSz - lh) / 2, lw, lh);
      ctx.restore();
    }

    if (hasFrame) {
      ctx.fillStyle = "#0f172a";
      ctx.font = `bold ${Math.max(12, Math.round((isStandee ? 16 : 14) * scale))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(frameMeta.footerLine1.slice(0, 38), c.width / 2, headerH + pad + qrBox + Math.round((isStandee ? 32 : 26) * scale));
      ctx.fillStyle = "#475569";
      ctx.font = `600 ${Math.max(10, Math.round((isStandee ? 13 : 12) * scale))}px Inter, sans-serif`;
      ctx.fillText(frameMeta.footerLine2.slice(0, 44), c.width / 2, headerH + pad + qrBox + Math.round((isStandee ? 54 : 46) * scale));
      if (isStandee && frameMeta.standeeFoot) {
        ctx.fillStyle = "#0284c7";
        ctx.font = `bold ${Math.max(10, Math.round(11.5 * scale))}px Inter, sans-serif`;
        ctx.fillText(frameMeta.standeeFoot, c.width / 2, headerH + pad + qrBox + Math.round(78 * scale));
      }
    }

    if (opts.addWatermark) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = `600 ${Math.max(9, Math.round(10 * scale))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("Created with JapiKit (japikit.com)", c.width / 2, c.height - Math.max(6, Math.round(7 * scale)));
    }

    return c;
  }

  // Deterministic visual QR matrix fallback if external script is blocked offline
  function drawDeterministicQrFallback(ctx, payload, x, y, box, fg) {
    const n = 25;
    const cell = box / n;
    ctx.fillStyle = fg;
    const drawFinder = (fr, fc) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          if (border || inner) ctx.fillRect(Math.floor(x + (fc + c) * cell), Math.floor(y + (fr + r) * cell), Math.ceil(cell), Math.ceil(cell));
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);
    let seed = 2166136261;
    for (let i = 0; i < payload.length; i++) seed = Math.imul(seed ^ payload.charCodeAt(i), 16777619);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const inFinder = (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
        if (inFinder) continue;
        seed = Math.imul(seed ^ (r * 31 + c * 17), 16777619);
        if ((seed >>> 28) % 2 === 0) {
          ctx.fillRect(Math.floor(x + c * cell), Math.floor(y + r * cell), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
  }

  // ==================== NATIVE BARCODE ENCODER (CODE 128B & EAN-13) ====================
  const CODE128_PATTERNS = [
    "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
    "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
    "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
    "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
    "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
    "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
    "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
    "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
    "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
    "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
    "114131","311141","411131","211412","211214","211232","2331112"
  ];

  function encodeCode128B(text) {
    const clean = String(text || "SCOPE-2026").replace(/[^\x20-\x7E]/g, "").slice(0, 48) || "SCOPE-2026";
    const codes = [104]; // Start Code B
    let checksum = 104;
    for (let i = 0; i < clean.length; i++) {
      const code = clean.charCodeAt(i) - 32;
      codes.push(code);
      checksum += code * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop
    let bits = "";
    for (const c of codes) {
      const pat = CODE128_PATTERNS[c];
      for (let i = 0; i < pat.length; i++) {
        bits += (i % 2 === 0 ? "1" : "0").repeat(Number(pat[i]));
      }
    }
    return { bits, label: clean };
  }

  const EAN_L = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
  const EAN_G = ["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"];
  const EAN_R = ["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"];
  const EAN_PARITY = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];

  function encodeEan13(raw) {
    const digitsOnly = String(raw || "").replace(/\D/g, "");
    if (digitsOnly.length !== 12 && digitsOnly.length !== 13) return null;
    const base12 = digitsOnly.slice(0, 12);
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += Number(base12[i]) * (i % 2 === 0 ? 1 : 3);
    const check = (10 - (sum % 10)) % 10;
    const full13 = base12 + String(check);
    const parity = EAN_PARITY[Number(full13[0])];
    let bits = "101";
    for (let i = 1; i <= 6; i++) {
      const d = Number(full13[i]);
      bits += parity[i - 1] === "L" ? EAN_L[d] : EAN_G[d];
    }
    bits += "01010";
    for (let i = 7; i <= 12; i++) {
      bits += EAN_R[Number(full13[i])];
    }
    bits += "101";
    return { bits, label: `${full13[0]} ${full13.slice(1, 7)} ${full13.slice(7)}` };
  }

  function drawBarcodeToCanvas(type, value, barW, barH, showText, fg = "#0f172a", bg = "#ffffff", scaleMult = 1, addWatermark = false) {
    const encoded = type === "ean13" ? encodeEan13(value) : encodeCode128B(value);
    if (!encoded) return { canvas: null, label: "" };
    const effW = barW * scaleMult;
    const effH = barH * scaleMult;
    const quiet = Math.round(22 * scaleMult);
    const textH = (showText ? 28 : 8) * scaleMult;
    const wmH = addWatermark ? Math.round(18 * scaleMult) : 0;
    const c = document.createElement("canvas");
    c.width = encoded.bits.length * effW + quiet * 2;
    c.height = effH + Math.round(24 * scaleMult) + textH + wmH;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = fg;
    const topY = Math.round(14 * scaleMult);
    for (let i = 0; i < encoded.bits.length; i++) {
      if (encoded.bits[i] === "1") {
        ctx.fillRect(quiet + i * effW, topY, effW, effH);
      }
    }
    if (showText) {
      ctx.font = `bold ${Math.round(16 * scaleMult)}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.fillText(encoded.label, c.width / 2, effH + Math.round(36 * scaleMult));
    }
    if (addWatermark) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = `600 ${Math.max(9, Math.round(10 * scaleMult))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("Created with JapiKit (japikit.com)", c.width / 2, c.height - Math.max(5, Math.round(6 * scaleMult)));
    }
    return { canvas: c, label: encoded.label };
  }

  // ==================== CRYPTO RANDOM HELPERS ====================
  function cryptoRandInt(maxExclusive) {
    const m = Math.floor(Number(maxExclusive));
    if (!Number.isFinite(m) || m <= 1) return 0;
    if (m > 0x100000000) {
      const pair = new Uint32Array(2);
      window.crypto.getRandomValues(pair);
      const frac = ((pair[0] >>> 5) * 67108864 + (pair[1] >>> 6)) / 9007199254740992;
      return Math.floor(frac * m);
    }
    const arr = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / m) * m;
    let r;
    do {
      window.crypto.getRandomValues(arr);
      r = arr[0];
    } while (r >= limit);
    return r % m;
  }

  function generateUuidV4() {
    if (typeof window.crypto?.randomUUID === "function") return window.crypto.randomUUID();
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  // ==================== MAIN TOOL RENDERER ====================
  function triggerQrPngDownload(forceFreeStandard = false) {
    const canvasToExport = typeof lastExportBuilder === "function"
      ? lastExportBuilder(forceFreeStandard)
      : activeCanvas;
    if (!canvasToExport) return;
    const a = document.createElement("a");
    a.download = activeDownloadName;
    a.href = canvasToExport.toDataURL("image/png");
    a.click();
    showToast(forceFreeStandard ? `✓ Downloaded standard PNG (${activeDownloadName})` : `✓ Downloaded ${activeDownloadName} (${canvasToExport.width}×${canvasToExport.height}px)`);
  }

  const WISH_THEMES = {
    newyear: {
      badge: "New Year Greeting",
      emoji: "🎆",
      headline: "Happy New Year 2027!",
      themeClass: "theme-newyear",
      defaultMsg: "Wishing you joy, good health, and bright success in the New Year 2027!"
    },
    birthday: {
      badge: "Birthday Celebration",
      emoji: "🎂",
      headline: "Happy Birthday!",
      themeClass: "theme-birthday",
      defaultMsg: "Wishing you an unforgettable birthday filled with laughter, love, and great memories!"
    },
    congrats: {
      badge: "Celebration",
      emoji: "🏆",
      headline: "Congratulations!",
      themeClass: "theme-congrats",
      defaultMsg: "So proud of your hard work and achievement—wishing you even greater milestones ahead!"
    },
    thanks: {
      badge: "With Gratitude",
      emoji: "💐",
      headline: "Thank You!",
      themeClass: "theme-thanks",
      defaultMsg: "Thank you sincerely for your kindness, support, and generosity—it truly means a lot!"
    }
  };

  function getWishThemeMeta(key) {
    return WISH_THEMES[key] || WISH_THEMES.newyear;
  }

  function cleanWishText(raw, fallback, maxLen) {
    const S = window.JK_SANITIZE;
    const stripped = S ? S.stripScripts(String(raw == null ? "" : raw), maxLen) : String(raw == null ? "" : raw).slice(0, maxLen);
    const cleaned = stripped.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
    return cleaned || fallback;
  }

  function buildWishCardUrl(th, to, from, msg) {
    const base = window.location.protocol.startsWith("http")
      ? `${window.location.origin}${window.location.pathname.replace(/\/?$/, "/")}`
      : "https://japikit.com/qr-code-generator/";
    const params = new URLSearchParams();
    params.set("wish", "1");
    params.set("th", WISH_THEMES[th] ? th : "newyear");
    if (to) params.set("to", to);
    if (from) params.set("from", from);
    if (msg) params.set("msg", msg);
    return `${base}?${params.toString()}`;
  }

  function openWishCardOverlay(data) {
    const meta = getWishThemeMeta(data.th);
    const toText = cleanWishText(data.to, "", 60);
    const fromText = cleanWishText(data.from, "", 60);
    const msgText = cleanWishText(data.msg, meta.defaultMsg, 280);

    let overlay = document.getElementById("scWishViewer");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "scWishViewer";
      overlay.className = "sc-wish-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", "Greeting Wish Card");
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = "";
    const box = document.createElement("div");
    box.className = `sc-wish-card-box ${meta.themeClass}`;

    const closeX = document.createElement("button");
    closeX.type = "button";
    closeX.className = "sc-wish-close-x";
    closeX.setAttribute("aria-label", "Close Wish Card");
    closeX.textContent = "×";

    const emojiEl = document.createElement("div");
    emojiEl.className = "sc-wish-emoji";
    emojiEl.setAttribute("aria-hidden", "true");
    emojiEl.textContent = meta.emoji;

    const pill = document.createElement("div");
    pill.className = "sc-wish-pill";
    pill.textContent = meta.badge;

    const h1 = document.createElement("h2");
    h1.className = "sc-wish-headline";
    h1.textContent = meta.headline;

    box.append(closeX, emojiEl, pill, h1);

    if (toText) {
      const toEl = document.createElement("div");
      toEl.className = "sc-wish-to";
      toEl.textContent = `Dear ${toText},`;
      box.appendChild(toEl);
    }

    const msgEl = document.createElement("p");
    msgEl.className = "sc-wish-message";
    msgEl.textContent = msgText;
    box.appendChild(msgEl);

    if (fromText) {
      const fromEl = document.createElement("div");
      fromEl.className = "sc-wish-from";
      fromEl.textContent = `— Warm wishes from ${fromText}`;
      box.appendChild(fromEl);
    }

    const actions = document.createElement("div");
    actions.className = "sc-wish-actions";

    const makeOwnBtn = document.createElement("button");
    makeOwnBtn.type = "button";
    makeOwnBtn.className = "sc-wish-btn-primary";
    makeOwnBtn.textContent = "✨ Create Your Own Wish QR";

    const dismissBtn = document.createElement("button");
    dismissBtn.type = "button";
    dismissBtn.className = "sc-wish-btn-secondary";
    dismissBtn.textContent = "Open QR Generator";

    actions.append(makeOwnBtn, dismissBtn);
    box.appendChild(actions);

    const foot = document.createElement("div");
    foot.className = "sc-wish-brand-foot";
    foot.textContent = "Created privately with JapiKit QR Card Generator";
    box.appendChild(foot);

    overlay.appendChild(box);
    overlay.removeAttribute("hidden");

    const closeOverlay = (focusWishTab) => {
      overlay.setAttribute("hidden", "");
      if (focusWishTab) {
        const wishBtn = document.querySelector('.calc-seg-btn[data-target="qrType"][data-val="wish"]');
        if (wishBtn) wishBtn.click();
        document.getElementById("wishTo")?.focus();
      }
    };

    closeX.onclick = () => closeOverlay(false);
    dismissBtn.onclick = () => closeOverlay(false);
    makeOwnBtn.onclick = () => closeOverlay(true);
    overlay.onclick = (e) => { if (e.target === overlay) closeOverlay(false); };
    if (!overlay.dataset.escBound) {
      overlay.dataset.escBound = "1";
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !overlay.hasAttribute("hidden")) closeOverlay(false);
      });
    }
  }

  function initWishCardFromUrl() {
    if (TOOL_ID !== "qr-code-generator") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("wish") !== "1") return;

    // Prevent personalized ?wish=... scan links from being indexed separately in Google Search
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement("meta");
      robotsMeta.setAttribute("name", "robots");
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute("content", "noindex, follow");

    const thRaw = (params.get("th") || "newyear").toLowerCase();
    const th = WISH_THEMES[thRaw] ? thRaw : "newyear";
    const meta = getWishThemeMeta(th);
    const to = cleanWishText(params.get("to"), "", 60);
    const from = cleanWishText(params.get("from"), "", 60);
    const msg = cleanWishText(params.get("msg"), meta.defaultMsg, 280);

    const qrTypeEl = document.getElementById("qrType");
    if (qrTypeEl && document.getElementById("qrWishFields")) {
      qrTypeEl.value = "wish";
      document.querySelectorAll('.calc-seg-btn[data-target="qrType"]').forEach((b) => {
        const act = b.dataset.val === "wish";
        b.classList.toggle("active", act);
        b.setAttribute("aria-pressed", act ? "true" : "false");
      });
      const themeEl = document.getElementById("wishTheme");
      const toEl = document.getElementById("wishTo");
      const fromEl = document.getElementById("wishFrom");
      const msgEl = document.getElementById("wishMsg");
      if (themeEl) themeEl.value = th;
      if (toEl && to) toEl.value = to;
      if (fromEl && from) fromEl.value = from;
      if (msgEl) msgEl.value = msg;
    }

    openWishCardOverlay({ th, to, from, msg });
  }

  function renderTool() {
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;
    card.classList.toggle("media-panel-mode", IS_QR_OR_BARCODE);
    card.classList.toggle("result-panel-mode", !IS_QR_OR_BARCODE);
    const d = tDict();
    const wmHtml = IS_QR_OR_BARCODE ? ` <span class="doc-wm-text">• Created with JapiKit (japikit.com)</span>` : "";
    activeCanvas = null;
    lastExportBuilder = null;
    if (IS_QR_OR_BARCODE) updateContrastBanner();

    const expRes = valOf("scQrExportRes", "std");
    const isStandee = HAS_STANDEE && checkedOf("scQrStandeeMode");
    const printStandeeBtn = document.getElementById("toolPrintStandeeBtn");
    if (printStandeeBtn) printStandeeBtn.hidden = !isStandee;

    // ---- 1. QR CODE GENERATOR ----
    if (TOOL_ID === "qr-code-generator") {
      const qrType = valOf("qrType", "url");
      const contentWrap = document.getElementById("qrContentField");
      const wishWrap = document.getElementById("qrWishFields");
      const isWishMode = qrType === "wish" && Boolean(wishWrap);
      if (contentWrap) contentWrap.hidden = isWishMode;
      if (wishWrap) wishWrap.hidden = !isWishMode;

      const S = window.JK_SANITIZE;
      let payload = "https://japikit.com";
      let wishData = null;

      if (isWishMode) {
        const th = valOf("wishTheme", "newyear");
        const meta = getWishThemeMeta(th);
        const to = cleanWishText(valOf("wishTo", ""), "", 60);
        const from = cleanWishText(valOf("wishFrom", ""), "", 60);
        const msg = cleanWishText(valOf("wishMsg", ""), meta.defaultMsg, 280);
        wishData = { th, to, from, msg, meta };
        payload = buildWishCardUrl(th, to, from, msg);
      } else {
        const rawInput = valOf("qrContent", "https://japikit.com").trim() || "https://japikit.com";
        const raw = S ? S.stripScripts(rawInput, 1500).trim() : rawInput;
        payload = raw || "https://japikit.com";
        if (qrType === "url") {
          const compactRaw = raw.replace(/\s+/g, "").toLowerCase();
          const isUnsafeProtocol = /^(?:javascript|vbscript|file|blob):/.test(compactRaw)
            || /^data:(?:text\/html|image\/svg\+xml|application\/javascript)/.test(compactRaw);
          if (isUnsafeProtocol) {
            payload = "https://japikit.com";
            showToast("Unsafe URL protocol blocked (javascript:/data: not allowed).");
          } else {
            const looksLikeUrl = /^(?:https?:\/\/|mailto:|tel:|upi:\/\/|wifi:)/i.test(raw)
              || /^[a-z0-9.-]+\.[a-z]{2,}(?:\/.*)?$/i.test(raw);
            payload = looksLikeUrl && S ? S.sanitizeUrl(raw, raw) : raw;
          }
        } else if (qrType === "email" && !raw.toLowerCase().startsWith("mailto:")) {
          payload = `mailto:${raw.replace(/[<>"'\s]/g, "")}`;
        } else if (qrType === "phone" && !raw.toLowerCase().startsWith("tel:")) {
          payload = `tel:${raw.replace(/[^+\d#*()\-]/g, "")}`;
        }
      }

      const stdSize = num(valOf("qrSize", "300"), 300);
      const exportSize = expRes === "2048" ? 2048 : (expRes === "1024" ? 1024 : stdSize);
      const userEcc = valOf("qrEcc", "M");
      const effectiveEcc = qrLogoImg ? "H" : userEcc;
      const { fg, bg } = getActiveFgBg();

      activeCanvas = drawQrMatrixToCanvas(payload, Math.min(340, stdSize), effectiveEcc, fg, bg, null, { logoImg: qrLogoImg });
      lastExportBuilder = (forceFree) => {
        if (forceFree) {
          return drawQrMatrixToCanvas(payload, Math.min(400, stdSize), userEcc, "#0f172a", "#ffffff", null, { addWatermark: true });
        }
        return drawQrMatrixToCanvas(payload, exportSize, effectiveEcc, fg, bg, null, { logoImg: qrLogoImg, addWatermark: !isProUnlocked() });
      };
      activeDownloadName = isWishMode
        ? (expRes === "std" ? "japikit-wish-card-qr.png" : `japikit-wish-card-qr-${exportSize}px.png`)
        : (expRes === "std" ? "japikit-qr-code.png" : `japikit-qr-code-${exportSize}px.png`);
      lastCopyText = payload;

      const miniCardHtml = wishData ? `
        <div class="sc-wish-mini-card ${wishData.meta.themeClass}">
          <div class="sc-wish-mini-badge">${esc(wishData.meta.emoji)} ${esc(wishData.meta.badge)}</div>
          <div class="sc-wish-mini-title">${esc(wishData.meta.headline)}</div>
          <div class="sc-wish-mini-msg">${wishData.to ? `<strong>Dear ${esc(wishData.to)},</strong> ` : ""}${esc(wishData.msg)}</div>
          ${wishData.from ? `<div class="sc-wish-mini-meta">— From ${esc(wishData.from)}</div>` : ""}
          <button type="button" class="sc-wish-preview-btn" id="previewWishCardBtn">👁️ Preview Full-Screen Card</button>
        </div>
      ` : "";

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${isWishMode ? "WISH CARD QR PREVIEW" : "LIVE QR CODE PREVIEW"}</div>
            <div class="doc-brand-name">${exportSize} × ${exportSize} px • ECC ${esc(effectiveEcc)}${qrLogoImg ? " (Logo)" : ""}</div>
            <div class="doc-brand-sub">${isWishMode ? "Scan with any phone camera to open the full-screen greeting card" : "Scannable with any smartphone camera — ready for PNG download"}</div>
          </div>
        </div>
        <div class="doc-card-body">
          ${miniCardHtml}
          <div class="sc-qr-stage" id="qrCanvasMount"></div>
          <div class="sc-payload-chip" style="margin-top:12px;"><strong>${isWishMode ? "Wish Card Link:" : "Encoded Payload:"}</strong> ${esc(payload)}</div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      document.getElementById("qrCanvasMount")?.appendChild(activeCanvas);
      if (wishData) {
        document.getElementById("previewWishCardBtn")?.addEventListener("click", () => openWishCardOverlay(wishData));
      }
      return;
    }

    // ---- 2. UPI QR GENERATOR ----
    if (TOOL_ID === "upi-qr-generator") {
      const vpa = valOf("upiVpa", "studionorth@okhdfcbank").trim() || "studionorth@okhdfcbank";
      const name = valOf("upiPayee", "Studio North Design").trim() || "JapiKit Payee";
      const amt = valOf("upiAmount", "2500").trim();
      const note = valOf("upiNote", "Project Payment").trim();
      const { fg, bg } = getActiveFgBg();
      const exportSize = expRes === "2048" ? 1600 : (expRes === "1024" ? 860 : 280);

      const params = new URLSearchParams();
      params.set("pa", vpa);
      params.set("pn", name);
      if (amt && num(amt, 0) > 0) params.set("am", String(num(amt, 0)));
      if (note) params.set("tn", note);
      params.set("cu", "INR");
      const payload = `upi://pay?${params.toString()}`;

      const frameMeta = {
        kicker: isStandee ? "OFFICIAL UPI PAYMENT STANDEE" : "SCAN & PAY WITH ANY UPI APP",
        title: name,
        badgeLine: amt && num(amt, 0) > 0 ? `Instant Payment • ₹${Number(amt).toLocaleString("en-IN")}` : "Instant 0% Fee UPI Transfer",
        footerLine1: `UPI ID: ${vpa}`,
        footerLine2: amt && num(amt, 0) > 0 ? `Preset Amount: ₹${Number(amt).toLocaleString("en-IN")}${note ? ` • ${note}` : ""}` : (note || "GPay • PhonePe • Paytm • BHIM"),
        standeeFoot: "ACCEPTED VIA GPAY • PHONEPE • PAYTM • BHIM • ALL UPI APPS"
      };

      activeCanvas = drawQrMatrixToCanvas(payload, 280, qrLogoImg ? "H" : "M", fg, bg, frameMeta, { logoImg: qrLogoImg, standee: isStandee });
      lastExportBuilder = (forceFree) => {
        if (forceFree) {
          return drawQrMatrixToCanvas(payload, 280, "M", "#0f172a", "#ffffff", frameMeta, { addWatermark: true });
        }
        return drawQrMatrixToCanvas(payload, exportSize, qrLogoImg ? "H" : "M", fg, bg, frameMeta, { logoImg: qrLogoImg, standee: isStandee, addWatermark: !isProUnlocked() });
      };
      activeDownloadName = `japikit-upi-${isStandee ? "standee-" : "qr-"}${vpa.replace(/[^a-z0-9]/gi, "-")}.png`;
      lastCopyText = payload;

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${isStandee ? "PRINTABLE UPI STANDEE CARD" : "UPI PAYMENT QR CARD"}</div>
            <div class="doc-brand-name">${esc(name)}</div>
            <div class="doc-brand-sub">${esc(vpa)}${amt && num(amt, 0) > 0 ? ` • ₹${Number(amt).toLocaleString("en-IN")}` : ""}${expRes !== "std" ? ` • ${expRes}px Print` : ""}</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-qr-stage" id="qrCanvasMount"></div>
          <div class="sc-payload-chip" style="margin-top:12px;"><strong>UPI URI:</strong> ${esc(payload)}</div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      document.getElementById("qrCanvasMount")?.appendChild(activeCanvas);
      return;
    }

    // ---- 3. WIFI QR GENERATOR ----
    if (TOOL_ID === "wifi-qr-generator") {
      const escWifi = (s) => String(s || "").replace(/([\\;,:"])/g, "\\$1");
      const ssid = valOf("wifiSsid", "JapiKit_Guest_5G").trim() || "MyWiFi";
      const pass = valOf("wifiPass", "Welcome2026");
      const sec = valOf("wifiSec", "WPA"); // WPA | WEP | nopass
      const hidden = checkedOf("wifiHidden");
      const { fg, bg } = getActiveFgBg();
      const exportSize = expRes === "2048" ? 1600 : (expRes === "1024" ? 860 : 280);
      const payload = `WIFI:T:${sec};S:${escWifi(ssid)};P:${sec === "nopass" ? "" : escWifi(pass)};H:${hidden ? "true" : "false"};;`;

      const frameMeta = {
        kicker: isStandee ? "GUEST WI-FI ACCESS STANDEE" : "SCAN TO JOIN WI-FI NETWORK",
        title: ssid,
        badgeLine: "Open Phone Camera & Point at Code",
        footerLine1: `Security: ${sec === "nopass" ? "Open (No Password)" : (sec === "WPA" ? "WPA / WPA2 / WPA3" : "WEP")}`,
        footerLine2: hidden ? "Hidden SSID Enabled" : "Instant 1-Scan Auto-Connect",
        standeeFoot: "WORKS ON IPHONE (iOS) & ANDROID CAMERAS"
      };

      activeCanvas = drawQrMatrixToCanvas(payload, 280, qrLogoImg ? "H" : "M", fg, bg, frameMeta, { logoImg: qrLogoImg, standee: isStandee });
      lastExportBuilder = (forceFree) => {
        if (forceFree) {
          return drawQrMatrixToCanvas(payload, 280, "M", "#0f172a", "#ffffff", frameMeta, { addWatermark: true });
        }
        return drawQrMatrixToCanvas(payload, exportSize, qrLogoImg ? "H" : "M", fg, bg, frameMeta, { logoImg: qrLogoImg, standee: isStandee, addWatermark: !isProUnlocked() });
      };
      activeDownloadName = `japikit-wifi-${isStandee ? "standee-" : "qr-"}${ssid.replace(/[^a-z0-9]/gi, "-")}.png`;
      lastCopyText = payload;

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${isStandee ? "PRINTABLE WI-FI STANDEE CARD" : "WI-FI ACCESS QR CODE"}</div>
            <div class="doc-brand-name">${esc(ssid)}</div>
            <div class="doc-brand-sub">Security: ${sec === "nopass" ? "None (Open)" : esc(sec)}${hidden ? " • Hidden Network" : ""}${expRes !== "std" ? ` • ${expRes}px Print` : ""}</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-qr-stage" id="qrCanvasMount"></div>
          <div class="sc-payload-chip" style="margin-top:12px;"><strong>WiFi Payload:</strong> ${esc(payload)}</div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      document.getElementById("qrCanvasMount")?.appendChild(activeCanvas);
      return;
    }

    // ---- 4. BARCODE GENERATOR (CODE 128 & EAN-13) ----
    if (TOOL_ID === "barcode-generator") {
      const dlBtn = document.getElementById("toolDownloadPngBtn");
      const bType = valOf("barcodeType", "code128"); // code128 | ean13
      const bVal = valOf("barcodeValue", bType === "ean13" ? "890123456789" : "SCOPE-2026-01");
      const rawTrim = String(bVal || "").trim();
      if (bType === "ean13" && !/^\d{12,13}$/.test(rawTrim)) {
        activeCanvas = null;
        lastExportBuilder = null;
        lastCopyText = "";
        if (dlBtn) dlBtn.disabled = true;
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">EAN-13 RETAIL BARCODE</div>
              <div class="doc-brand-name">Invalid EAN-13 Input</div>
              <div class="doc-brand-sub">EAN-13 requires exactly 12 or 13 numeric digits (13th check digit auto-computed).</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:10px;padding:12px 14px;font-size:13px;font-weight:600;">
              Enter 12 or 13 digits (0–9) to generate a valid EAN-13 barcode (currently ${rawTrim.replace(/\D/g, "").length} digit${rawTrim.replace(/\D/g, "").length === 1 ? "" : "s"}). Example: <code>890123456789</code>.
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        return;
      }

      if (dlBtn) dlBtn.disabled = false;
      const barW = Math.min(4, Math.max(1, Math.round(num(valOf("barcodeWidth", "2"), 2))));
      const barH = Math.min(160, Math.max(50, Math.round(num(valOf("barcodeHeight", "90"), 90))));
      const showText = checkedOf("barcodeShowText");
      const { fg, bg } = getActiveFgBg();
      const mult = expRes === "2048" ? 4 : (expRes === "1024" ? 2 : 1);

      const { canvas, label } = drawBarcodeToCanvas(bType, bVal, barW, barH, showText, fg, bg, 1, false);
      activeCanvas = canvas;
      lastExportBuilder = (forceFree) => {
        if (forceFree) return drawBarcodeToCanvas(bType, bVal, barW, barH, showText, "#0f172a", "#ffffff", 1, true).canvas;
        return drawBarcodeToCanvas(bType, bVal, barW, barH, showText, fg, bg, mult, !isProUnlocked()).canvas;
      };
      activeDownloadName = `japikit-barcode-${bType}${mult > 1 ? `-${expRes}px` : ""}.png`;
      lastCopyText = label;

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${bType === "ean13" ? "EAN-13 RETAIL BARCODE" : "CODE 128B BARCODE"}</div>
            <div class="doc-brand-name">${esc(label)}</div>
            <div class="doc-brand-sub">${canvas.width * mult} × ${canvas.height * mult} px • Auto Checksum Included</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-qr-stage" id="qrCanvasMount"></div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      document.getElementById("qrCanvasMount")?.appendChild(activeCanvas);
      return;
    }

    // ---- 5. PASSWORD GENERATOR ----
    if (TOOL_ID === "password-generator") {
      const len = Math.min(64, Math.max(6, Math.round(num(valOf("pwLength", "16"), 16))));
      const useUpper = checkedOf("pwUpper");
      const useLower = checkedOf("pwLower");
      const useNums = checkedOf("pwNums");
      const useSyms = checkedOf("pwSyms");
      const noAmbig = checkedOf("pwNoAmbig");

      const strip = (s) => (noAmbig ? s.replace(/[0OIl1]/g, "") : s);
      const sets = [];
      if (useUpper) sets.push(strip("ABCDEFGHIJKLMNOPQRSTUVWXYZ"));
      if (useLower) sets.push(strip("abcdefghijklmnopqrstuvwxyz"));
      if (useNums) sets.push(strip("0123456789"));
      if (useSyms) sets.push("!@#$%^&*()-_=+[]{}?");
      if (!sets.length) sets.push("abcdefghijklmnopqrstuvwxyz0123456789");

      const allChars = sets.join("");
      const chars = [];
      // Guarantee at least 1 character from each selected set
      sets.forEach((s) => { if (s.length && chars.length < len) chars.push(s[cryptoRandInt(s.length)]); });
      while (chars.length < len) chars.push(allChars[cryptoRandInt(allChars.length)]);
      // Fisher-Yates shuffle
      for (let i = chars.length - 1; i > 0; i--) {
        const j = cryptoRandInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      const pwd = chars.join("");
      lastCopyText = pwd;

      const entropy = Math.round(len * Math.log2(Math.max(2, allChars.length)));
      let strength = "Weak", color = "#ef4444", pct = 28;
      if (entropy >= 80) { strength = "Very Strong"; color = "#059669"; pct = 100; }
      else if (entropy >= 60) { strength = "Strong"; color = "#0284c7"; pct = 78; }
      else if (entropy >= 42) { strength = "Fair"; color = "#f59e0b"; pct = 54; }

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">CRYPTOGRAPHICALLY SECURE PASSWORD</div>
            <div class="doc-brand-name">${strength} (${entropy} bits)</div>
            <div class="doc-brand-sub">${len} characters • Generated locally via Web Crypto API</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-output-box" id="generatedOutputText">${esc(pwd)}</div>
          <div class="sc-strength-wrap">
            <div class="sc-strength-track">
              <div class="sc-strength-fill" style="width:${pct}%; background:${color};"></div>
            </div>
            <div class="sc-strength-meta">
              <span style="color:${color};">Strength: ${strength}</span>
              <span>Entropy: ~${entropy} bits • Pool: ${allChars.length} chars</span>
            </div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 6. RANDOM NUMBER GENERATOR ----
    if (TOOL_ID === "random-number-generator") {
      let minV = Math.round(num(valOf("rngMin", "1"), 1));
      let maxV = Math.round(num(valOf("rngMax", "100"), 100));
      if (minV > maxV) [minV, maxV] = [maxV, minV];
      let count = Math.min(100, Math.max(1, Math.round(num(valOf("rngCount", "5"), 5))));
      const unique = checkedOf("rngUnique");
      const sortAsc = checkedOf("rngSort");

      const rangeSize = maxV - minV + 1;
      if (unique && count > rangeSize) count = rangeSize;

      const results = [];
      if (unique) {
        const picked = new Set();
        while (picked.size < count) {
          picked.add(minV + cryptoRandInt(rangeSize));
        }
        results.push(...picked);
      } else {
        for (let i = 0; i < count; i++) results.push(minV + cryptoRandInt(rangeSize));
      }
      if (sortAsc) results.sort((a, b) => a - b);

      lastCopyText = results.join(", ");
      const sum = results.reduce((a, b) => a + b, 0);
      const avg = (sum / results.length).toFixed(1);

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">UNBIASED RANDOM NUMBERS</div>
            <div class="doc-brand-name">${results.length} Number${results.length > 1 ? "s" : ""} Generated</div>
            <div class="doc-brand-sub">Range: ${minV} to ${maxV}${unique ? " • No Duplicates" : ""}${sortAsc ? " • Sorted" : ""}</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-num-chips" id="generatedOutputText">
            ${results.map((n) => `<span class="sc-num-chip">${n}</span>`).join("")}
          </div>
          <div class="doc-summary-highlight" style="margin-top:16px; margin-bottom:0;">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Minimum</div><div class="doc-kpi-val">${Math.min(...results)}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Maximum</div><div class="doc-kpi-val">${Math.max(...results)}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Average</div><div class="doc-kpi-val">${avg}</div></div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 7. UUID GENERATOR ----
    if (TOOL_ID === "uuid-generator") {
      const count = Math.min(50, Math.max(1, Math.round(num(valOf("uuidCount", "5"), 5))));
      const upper = valOf("uuidCase", "lower") === "upper";
      const keepHyphens = checkedOf("uuidHyphens");

      const list = [];
      for (let i = 0; i < count; i++) {
        let u = generateUuidV4();
        if (!keepHyphens) u = u.replace(/-/g, "");
        if (upper) u = u.toUpperCase();
        list.push(u);
      }
      lastCopyText = list.join("\n");

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">RFC 4122 UUID V4 GENERATOR</div>
            <div class="doc-brand-name">${list.length} UUID${list.length > 1 ? "s" : ""} Ready</div>
            <div class="doc-brand-sub">${upper ? "UPPERCASE" : "lowercase"} • ${keepHyphens ? "Standard Hyphens" : "Compact (32-char)"}</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-output-box" id="generatedOutputText" style="font-size:13.5px; white-space:pre;">${esc(lastCopyText)}</div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }
  }

  // ==================== LANGUAGE SYNC ====================
  function applyLang(lang) {
    const valid = window.SC_I18N_14 ? window.SC_I18N_14.LANG_CODES.includes(lang) : Boolean(QRU_I18N[lang]);
    currentLang = valid ? lang : "en";
    if (typeof window.applyPlatformI18n === "function") window.applyPlatformI18n(currentLang);
    const d = tDict();
    const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setTxt("toolGenerateBtn", d.btnGenerate);
    setTxt("toolDownloadPngBtn", d.btnDownload);
    setTxt("toolCopyTextBtn", IS_QR_OR_BARCODE ? d.btnCopyPayload : d.btnCopy);
    setTxt("toolPrintStandeeBtn", d.btnPrintStandee);
    setTxt("toolResetBtn", d.btnReset);
    setTxt("secInstructionsTitle", d.secInstructions);
    setTxt("secFaqTitle", d.secFaq);
    setTxt("secRelatedTitle", d.secRelated);
    const sel = document.getElementById("headerLangSelect");
    if (sel && sel.value !== currentLang) sel.value = currentLang;
    const qrBrandLbl = document.getElementById("scQrBrandLbl");
    if (qrBrandLbl && window.SC_PRO_MGR && typeof window.SC_PRO_MGR.tAgency === "function") {
      qrBrandLbl.textContent = window.SC_PRO_MGR.tAgency("brandSwitcherLbl") || "Active Brand Profile";
    }
    syncProUI();
    renderTool();
  }

  // ==================== BOOTSTRAP ====================
  function bootQrUtilityEngine() {
    const form = document.getElementById("toolEditorForm");
    const defaultSnapshot = {};
    if (form) {
      form.querySelectorAll("input, select, textarea").forEach((el) => {
        if (!el.id) return;
        defaultSnapshot[el.id] = el.type === "checkbox" ? el.checked : el.value;
        el.addEventListener("input", renderTool);
        el.addEventListener("change", renderTool);
      });
    }

    document.querySelectorAll(".calc-seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hidden = document.getElementById(btn.dataset.target);
        if (hidden) hidden.value = btn.dataset.val;
        btn.parentElement?.querySelectorAll(".calc-seg-btn").forEach((b) => {
          const act = b === btn;
          b.classList.toggle("active", act);
          b.setAttribute("aria-pressed", act ? "true" : "false");
        });
        if (TOOL_ID === "barcode-generator") {
          const vEl = document.getElementById("barcodeValue");
          if (vEl && btn.dataset.val === "ean13" && !/^\d{12,13}$/.test(vEl.value)) {
            vEl.value = "890123456789";
          } else if (vEl && btn.dataset.val === "code128" && vEl.value === "890123456789") {
            vEl.value = "SCOPE-2026-01";
          }
        }
        renderTool();
      });
    });

    document.querySelectorAll("input[type='range'][data-val-id]").forEach((rng) => {
      const sync = () => {
        const t = document.getElementById(rng.dataset.valId);
        if (t) t.textContent = rng.value + (rng.dataset.suffix || "");
      };
      sync();
      rng.addEventListener("input", () => { sync(); renderTool(); });
    });

    document.getElementById("toolGenerateBtn")?.addEventListener("click", () => {
      renderTool();
      showToast(tDict().toastGenerated);
    });

    document.getElementById("toolDownloadPngBtn")?.addEventListener("click", () => {
      if (!activeCanvas) return;
      if (IS_QR_OR_BARCODE && !isProUnlocked() && isUsingQrProPerks()) {
        openProModal({
          featureTitle: "Custom Brand QR Colors, Logo Overlay & High-Res Print Export",
          featureDesc: "You are previewing Pro QR/Barcode styling (custom colors, center logo, 1024px/2048px print, or standee card). Unlock Pro ($7 / ₹499 one-time) or download a free standard B&W PNG.",
          freeFallbackLabel: "Download Free (Standard B&W with subtle watermark)",
          onFreeFallback: () => triggerQrPngDownload(true),
          onUnlocked: () => { renderTool(); triggerQrPngDownload(false); }
        });
        return;
      }
      triggerQrPngDownload(false);
    });

    document.getElementById("toolCopyTextBtn")?.addEventListener("click", () => {
      const done = () => {
        const b = document.getElementById("toolCopyTextBtn");
        if (b) {
          b.textContent = tDict().btnCopied;
          setTimeout(() => { b.textContent = IS_QR_OR_BARCODE ? tDict().btnCopyPayload : tDict().btnCopy; }, 1700);
        }
        showToast(tDict().toastCopied);
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(lastCopyText).then(done).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = lastCopyText;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          done();
        });
      } else done();
    });

    document.getElementById("toolResetBtn")?.addEventListener("click", () => {
      Object.entries(defaultSnapshot).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.type === "checkbox") el.checked = val;
        else el.value = val;
      });
      const scFg = document.getElementById("scQrFg"); if (scFg) scFg.value = "#0f172a";
      const scBg = document.getElementById("scQrBg"); if (scBg) scBg.value = "#ffffff";
      const scRes = document.getElementById("scQrExportRes"); if (scRes) scRes.value = "std";
      const scSt = document.getElementById("scQrStandeeMode"); if (scSt) scSt.checked = false;
      document.querySelectorAll(".calc-seg-group").forEach((grp) => {
        const first = grp.querySelector(".calc-seg-btn");
        if (!first) return;
        const t = document.getElementById(first.dataset.target);
        const dv = t ? t.value : first.dataset.val;
        grp.querySelectorAll(".calc-seg-btn").forEach((b) => {
          const act = b.dataset.val === dv;
          b.classList.toggle("active", act);
          b.setAttribute("aria-pressed", act ? "true" : "false");
        });
      });
      document.querySelectorAll("input[type='range'][data-val-id]").forEach((rng) => {
        const t = document.getElementById(rng.dataset.valId);
        if (t) t.textContent = rng.value + (rng.dataset.suffix || "");
      });
      renderTool();
      showToast(tDict().toastReset);
    });

    const langSel = document.getElementById("headerLangSelect");
    langSel?.addEventListener("change", () => applyLang(langSel.value));

    const mobToggle = document.getElementById("mobileNavToggle");
    const mobDrawer = document.getElementById("mobileNavDrawer");
    mobToggle?.addEventListener("click", () => {
      const open = !mobDrawer?.classList.contains("open");
      mobDrawer?.classList.toggle("open", open);
      mobToggle.setAttribute("aria-expanded", open ? "true" : "false");
      mobDrawer?.setAttribute("aria-hidden", open ? "false" : "true");
    });

    if (!window.SC_PRO_MGR) {
      document.querySelectorAll("[data-pro-trigger='true']").forEach((btn) => btn.addEventListener("click", () => openProModal()));
      document.getElementById("closeProModalBtn")?.addEventListener("click", closeProModal);
      document.getElementById("proModal")?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeProModal(); });
      document.getElementById("confirmUnlockProBtn")?.addEventListener("click", unlockProNow);
      document.getElementById("verifyProKeyBtn")?.addEventListener("click", () => {
        const k = (document.getElementById("proKeyInput")?.value || "").trim().toUpperCase();
        if (VALID_PRO_KEYS.includes(k)) unlockProNow();
        else {
          const st = document.getElementById("proKeyStatus");
          if (st) { st.style.color = "#dc2626"; st.textContent = "Invalid key. Use your purchase key or click Unlock Pro above."; }
        }
      });
    }

    if (IS_QR_OR_BARCODE) {
      loadQrLogoFromStorage();
      mountQrProPanel();
    }

    window.addEventListener("japikit:prochange", () => {
      syncProUI();
      renderTool();
    });

    syncProUI();
    initWishCardFromUrl();
    const wishThemeEl = document.getElementById("wishTheme");
    const wishMsgEl = document.getElementById("wishMsg");
    if (wishThemeEl && wishMsgEl) {
      const defaultMsgs = new Set(Object.values(WISH_THEMES).map((t) => t.defaultMsg));
      wishThemeEl.addEventListener("change", () => {
        const curr = wishMsgEl.value.trim();
        if (!curr || defaultMsgs.has(curr)) {
          wishMsgEl.value = getWishThemeMeta(wishThemeEl.value).defaultMsg;
        }
        renderTool();
      });
    }
    const savedLang = typeof window.getSavedJapiKitLang === "function" ? window.getSavedJapiKitLang() : "en";
    applyLang(savedLang || "en");

    // Lazy-load qrcode-generator after initial paint if not already loaded
    if (["qr-code-generator", "upi-qr-generator", "wifi-qr-generator"].includes(TOOL_ID) && typeof window.qrcode !== "function") {
      const loadQr = () => {
        if (typeof window.qrcode === "function") { renderTool(); return; }
        const s = document.createElement("script");
        s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
        s.async = true;
        s.onload = () => { if (typeof window.qrcode === "function") renderTool(); };
        document.head.appendChild(s);
      };
      if ("requestIdleCallback" in window) window.requestIdleCallback(loadQr, { timeout: 1200 });
      else setTimeout(loadQr, 80);
    }
  }

  bootQrUtilityEngine();
})();
