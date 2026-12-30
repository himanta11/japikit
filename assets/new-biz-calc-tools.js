/* ==========================================================================
   JapiKit Client-Side Engine:
   1) letterhead-offer-letter-maker (Offer Letter, Experience Cert, Letterhead)
   2) visiting-card-maker (3.5x2in Card / Vertical ID + 10-Card A4 PDF)
   3) gstin-validator (15-char GSTIN Checksum + 38 Indian State/UT Codes)
   4) sip-calculator (Monthly SIP / Lumpsum / Step-Up + Table + CSV/Print)
   100% Client-Side • Zero Server Uploads
   ========================================================================== */
(function () {
  "use strict";

  const TOOL_ID = window.SC_TOOL_ID || "";
  if (!TOOL_ID) return;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    const el = document.getElementById("toolToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function isProActive() {
    try {
      const tier = localStorage.getItem("scopecard_pro_tier_v1") || localStorage.getItem("japikit_pro_tier_v1") || "free";
      return tier === "solo" || tier === "agency" || document.body.classList.contains("is-pro-unlocked");
    } catch {
      return document.body.classList.contains("is-pro-unlocked");
    }
  }

  function getActiveAgencyBrand() {
    try {
      const parseBrandPayload = (raw) => {
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          const activeId = localStorage.getItem("japikit_active_brand_id_v1");
          return parsed.find((b) => b && b.id === activeId) || parsed[0];
        }
        if (parsed && Array.isArray(parsed.brands) && parsed.brands.length) {
          const activeId = parsed.activeId || localStorage.getItem("japikit_active_brand_id_v1");
          return parsed.brands.find((b) => b && b.id === activeId) || parsed.brands[0];
        }
        return null;
      };
      const primary = parseBrandPayload(localStorage.getItem("japikit_agency_brands_v1"));
      if (primary) return primary;
      return parseBrandPayload(localStorage.getItem("scopecard_agency_brands_v1"));
    } catch {}
    return null;
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === "1") return resolve();
        existing.addEventListener("load", () => resolve());
        existing.addEventListener("error", () => reject(new Error("Failed " + src)));
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => { s.dataset.loaded = "1"; resolve(); };
      s.onerror = () => reject(new Error("Failed " + src));
      document.head.appendChild(s);
    });
  }

  async function ensurePdfLib() {
    if (window.PDFLib && window.PDFLib.PDFDocument) return window.PDFLib;
    const cdns = [
      "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js",
      "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"
    ];
    for (const src of cdns) {
      try {
        await loadScriptOnce(src);
        if (window.PDFLib && window.PDFLib.PDFDocument) return window.PDFLib;
      } catch {}
    }
    throw new Error("Could not load pdf-lib library.");
  }

  async function ensureHtml2Canvas() {
    if (window.html2canvas) return window.html2canvas;
    const cdns = [
      "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
      "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"
    ];
    for (const src of cdns) {
      try {
        await loadScriptOnce(src);
        if (window.html2canvas) return window.html2canvas;
      } catch {}
    }
    throw new Error("Could not load html2canvas.");
  }

  async function ensureQrCodeLib() {
    if (window.QRCode) return window.QRCode;
    const cdns = [
      "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js",
      "https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js"
    ];
    for (const src of cdns) {
      try {
        await loadScriptOnce(src);
        if (window.QRCode) return window.QRCode;
      } catch {}
    }
    throw new Error("Could not load QRCode library.");
  }

  // ========================================================================
  // TOOL 1: LETTERHEAD, OFFER LETTER & EXPERIENCE CERTIFICATE MAKER
  // ========================================================================
  function initLetterheadMaker() {
    const MODES = {
      offer: {
        title: "OFFER OF EMPLOYMENT",
        ref: "HR/OFFER/2026-041",
        recipient: "Ananya Sharma\nSenior Product Designer",
        body: "Dear Ananya,\n\nWe are pleased to offer you the full-time position of Senior Product Designer at Apex Digital Labs Pvt. Ltd., effective May 1, 2026.\n\nYour annual Cost to Company (CTC) will be INR 12,00,000, payable monthly subject to statutory deductions. You will report to the Head of Product at our Bengaluru office with a 3-month probation period.\n\nPlease sign and return a copy of this letter to confirm your acceptance by April 20, 2026."
      },
      experience: {
        title: "EXPERIENCE & RELIEVING CERTIFICATE",
        ref: "HR/REL/2026-118",
        recipient: "To Whomsoever It May Concern",
        body: "This is to certify that Mr. Rohan Verma (Employee ID: ADL-204) was employed with Apex Digital Labs Pvt. Ltd. as a Full-Stack Software Engineer from June 1, 2023 to March 31, 2026.\n\nDuring his tenure, he demonstrated strong technical ownership, professionalism, and teamwork across client and internal web projects. He has been relieved from his duties on March 31, 2026 after completing all handover formalities.\n\nWe wish him every success in his future endeavors."
      },
      letterhead: {
        title: "OFFICIAL COMMUNICATION",
        ref: "ADM/2026-009",
        recipient: "The Managing Director\nNorthstar Logistics Ltd.",
        body: "Subject: Annual Vendor Rate Confirmation for FY 2026–27\n\nDear Sir/Madam,\n\nPlease find enclosed our updated service schedule and GST-compliant billing details for FY 2026–27. All existing SLA timelines and support channels remain unchanged.\n\nKindly acknowledge receipt of this letter for your procurement records."
      }
    };

    const companyEl = document.getElementById("lhCompany");
    const addrEl = document.getElementById("lhAddress");
    const dateEl = document.getElementById("lhDate");
    const refEl = document.getElementById("lhRef");
    const recEl = document.getElementById("lhRecipient");
    const bodyEl = document.getElementById("lhBody");
    const sigNameEl = document.getElementById("lhSigName");
    const sigRoleEl = document.getElementById("lhSigRole");
    const logoInput = document.getElementById("lhLogoInput");
    const stampInput = document.getElementById("lhStampInput");
    const sampleBtn = document.getElementById("loadSampleBtn");
    const printBtn = document.getElementById("toolPrintBtn");
    const pngBtn = document.getElementById("toolDownloadBtn");
    const resetBtn = document.getElementById("toolResetBtn");
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;

    let activeMode = "offer";
    let logoData = "";
    let stampData = "";

    const brand = getActiveAgencyBrand();
    if (brand) {
      if (companyEl && brand.name) companyEl.value = brand.name;
      if (addrEl && brand.address) addrEl.value = brand.address;
      if (brand.logo) logoData = brand.logo;
      if (brand.signature) stampData = brand.signature;
    }
    if (dateEl && !dateEl.value) {
      dateEl.value = new Date().toISOString().slice(0, 10);
    }

    function applyMode(mode) {
      activeMode = mode;
      const m = MODES[mode] || MODES.offer;
      if (refEl) refEl.value = m.ref;
      if (recEl) recEl.value = m.recipient;
      if (bodyEl) bodyEl.value = m.body;
      document.querySelectorAll("[data-lh-mode]").forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-lh-mode") === mode);
      });
      renderPreview();
    }

    function renderPreview() {
      const m = MODES[activeMode] || MODES.offer;
      const company = (companyEl && companyEl.value.trim()) || "Apex Digital Labs Pvt. Ltd.";
      const address = (addrEl && addrEl.value.trim()) || "42 Residency Road, Bengaluru 560025 • hello@apexlabs.example";
      const dateVal = (dateEl && dateEl.value) || new Date().toISOString().slice(0, 10);
      const refVal = (refEl && refEl.value.trim()) || m.ref;
      const recipient = (recEl && recEl.value.trim()) || m.recipient;
      const body = (bodyEl && bodyEl.value.trim()) || m.body;
      const sigName = (sigNameEl && sigNameEl.value.trim()) || "Vikramaditya Rao";
      const sigRole = (sigRoleEl && sigRoleEl.value.trim()) || "Director, People Operations";
      const wmHtml = ` <span class="doc-wm-text">• Created with JapiKit (japikit.com)</span>`;

      card.innerHTML = `
        <div id="printableCard" style="background:#ffffff;color:#0f172a;padding:34px 36px;min-height:620px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:3px solid #163300;padding-bottom:16px;margin-bottom:20px;">
              <div style="display:flex;align-items:center;gap:12px;">
                ${logoData ? `<img src="${logoData}" alt="Company Logo" style="max-height:54px;max-width:130px;object-fit:contain;" />` : ""}
                <div>
                  <div style="font-size:20px;font-weight:800;color:#163300;letter-spacing:-0.02em;">${esc(company)}</div>
                  <div style="font-size:12px;color:#475569;margin-top:3px;white-space:pre-line;">${esc(address)}</div>
                </div>
              </div>
              <div style="text-align:right;font-size:12px;color:#334155;">
                <div><strong>Ref:</strong> ${esc(refVal)}</div>
                <div><strong>Date:</strong> ${esc(dateVal)}</div>
              </div>
            </div>

            <div style="text-align:center;font-size:14px;font-weight:800;letter-spacing:0.08em;color:#163300;margin-bottom:18px;text-transform:uppercase;">${esc(m.title)}</div>

            <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:16px;white-space:pre-line;">${esc(recipient)}</div>

            <div style="font-size:13.2px;line-height:1.72;color:#1e293b;white-space:pre-line;">${esc(body)}</div>
          </div>

          <div style="margin-top:36px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;padding-top:16px;border-top:1px solid #e2e8f0;">
              <div>
                ${stampData ? `<img src="${stampData}" alt="Authorized Signature" style="max-height:54px;max-width:140px;object-fit:contain;margin-bottom:6px;display:block;" />` : `<div style="height:36px;"></div>`}
                <div style="font-size:13.5px;font-weight:800;color:#0f172a;">${esc(sigName)}</div>
                <div style="font-size:12px;color:#475569;">${esc(sigRole)}</div>
                <div style="font-size:11.5px;color:#64748b;">${esc(company)}</div>
              </div>
              <div style="text-align:right;font-size:11.5px;color:#64748b;">
                <div>Authorized Signatory</div>
              </div>
            </div>
            <div class="doc-card-footer" style="margin:18px -36px -34px;"><span>Generated Locally in Browser • JapiKit</span>${wmHtml}</div>
          </div>
        </div>
      `;
    }

    function handleUpload(inp, cb) {
      if (!inp) return;
      inp.addEventListener("change", (e) => {
        if (!isProActive()) {
          if (typeof window.openProModal === "function") window.openProModal();
          showToast("Custom Logo & Stamp upload is a Solo Pro / Agency feature.");
          inp.value = "";
          return;
        }
        const f = e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { cb(r.result); renderPreview(); };
        r.readAsDataURL(f);
      });
    }

    handleUpload(logoInput, (d) => { logoData = d; });
    handleUpload(stampInput, (d) => { stampData = d; });

    document.querySelectorAll("[data-lh-mode]").forEach((btn) => {
      btn.addEventListener("click", () => applyMode(btn.getAttribute("data-lh-mode")));
    });
    [companyEl, addrEl, dateEl, refEl, recEl, bodyEl, sigNameEl, sigRoleEl].forEach((el) => {
      if (el) el.addEventListener("input", renderPreview);
    });

    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        if (companyEl) companyEl.value = "Apex Digital Labs Pvt. Ltd.";
        if (addrEl) addrEl.value = "42 Residency Road, Bengaluru 560025 • hr@apexlabs.example";
        if (sigNameEl) sigNameEl.value = "Vikramaditya Rao";
        if (sigRoleEl) sigRoleEl.value = "Director, People Operations";
        applyMode(activeMode);
        showToast("Sample template loaded!");
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    if (pngBtn) {
      pngBtn.addEventListener("click", async () => {
        const el = document.getElementById("printableCard");
        if (!el) return;
        try {
          const h2c = await ensureHtml2Canvas();
          const canvas = await h2c(el, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
          canvas.toBlob((blob) => {
            triggerDownload(blob, `japikit-${activeMode}-letter.png`);
            showToast("Downloaded high-res PNG!");
          }, "image/png");
        } catch (err) {
          showToast(err.message || "Could not export PNG.");
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        logoData = "";
        stampData = "";
        if (logoInput) logoInput.value = "";
        if (stampInput) stampInput.value = "";
        applyMode("offer");
      });
    }

    applyMode("offer");
  }

  // ========================================================================
  // TOOL 2: PRINT-READY VISITING CARD & ID CARD MAKER (A4 SHEET)
  // ========================================================================
  function initVisitingCardMaker() {
    const layoutEl = document.getElementById("vcLayout");
    const nameEl = document.getElementById("vcName");
    const titleEl = document.getElementById("vcTitle");
    const bizEl = document.getElementById("vcBusiness");
    const phoneEl = document.getElementById("vcPhone");
    const emailEl = document.getElementById("vcEmail");
    const webEl = document.getElementById("vcWebsite");
    const addrEl = document.getElementById("vcAddress");
    const colorEl = document.getElementById("vcColor");
    const qrModeEl = document.getElementById("vcQrMode");
    const qrValEl = document.getElementById("vcQrValue");
    const logoInput = document.getElementById("vcLogoInput");
    const sampleBtn = document.getElementById("loadSampleBtn");
    const pngBtn = document.getElementById("toolDownloadBtn");
    const a4Btn = document.getElementById("vcA4SheetBtn");
    const resetBtn = document.getElementById("toolResetBtn");
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;

    let logoData = "";
    const brand = getActiveAgencyBrand();
    if (brand) {
      if (bizEl && brand.name) bizEl.value = brand.name;
      if (addrEl && brand.address) addrEl.value = brand.address;
      if (colorEl && brand.accent) colorEl.value = brand.accent;
      if (brand.logo) logoData = brand.logo;
    }

    function getQrPayload() {
      const mode = qrModeEl ? qrModeEl.value : "url";
      if (mode === "none") return "";
      const custom = qrValEl && qrValEl.value.trim();
      if (mode === "upi") {
        const upi = custom || "merchant@okicici";
        return `upi://pay?pa=${encodeURIComponent(upi)}&pn=${encodeURIComponent((bizEl && bizEl.value) || "Business")}&cu=INR`;
      }
      if (mode === "vcard") {
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${(nameEl && nameEl.value) || ""}\nORG:${(bizEl && bizEl.value) || ""}\nTEL:${(phoneEl && phoneEl.value) || ""}\nEMAIL:${(emailEl && emailEl.value) || ""}\nURL:${(webEl && webEl.value) || ""}\nEND:VCARD`;
      }
      return custom || (webEl && webEl.value.trim()) || "https://japikit.com";
    }

    async function renderCardPreview() {
      const layout = layoutEl ? layoutEl.value : "horizontal";
      const name = (nameEl && nameEl.value.trim()) || "Aarav Mehta";
      const role = (titleEl && titleEl.value.trim()) || "Founder & Principal Architect";
      const biz = (bizEl && bizEl.value.trim()) || "Mehta Studio & Partners";
      const phone = (phoneEl && phoneEl.value.trim()) || "+91 98765 43210";
      const email = (emailEl && emailEl.value.trim()) || "aarav@mehtastudio.example";
      const web = (webEl && webEl.value.trim()) || "https://mehtastudio.example";
      const addr = (addrEl && addrEl.value.trim()) || "MG Road, Bengaluru 560001";
      const accent = (colorEl && colorEl.value) || "#163300";
      const qrPayload = getQrPayload();
      const wmHtml = ` <span class="doc-wm-text">• Created with JapiKit (japikit.com)</span>`;

      const isVert = layout === "vertical";
      const cardW = isVert ? "280px" : "430px";
      const cardH = isVert ? "430px" : "248px";

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${isVert ? "VERTICAL ID BADGE" : "STANDARD 3.5 × 2 INCH VISITING CARD"}</div>
            <div class="doc-brand-name">${esc(biz)}</div>
            <div class="doc-brand-sub">Download Single Card PNG free or export a 10-Card A4 Sheet PDF (2×5 + crop marks).</div>
          </div>
        </div>
        <div class="doc-card-body" style="display:flex;justify-content:center;padding:24px 16px;">
          <div id="printableCard" style="width:${cardW};max-width:100%;min-height:${cardH};background:#ffffff;color:#0f172a;border:1px solid #cbd5e1;border-radius:14px;overflow:hidden;box-shadow:0 12px 28px rgba(15,23,42,0.12);display:flex;flex-direction:column;justify-content:space-between;">
            <div style="background:${esc(accent)};color:#ffffff;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                ${logoData ? `<img src="${logoData}" alt="Logo" style="width:32px;height:32px;border-radius:6px;object-fit:contain;background:#fff;padding:2px;" />` : ""}
                <div style="font-size:14.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(biz)}</div>
              </div>
              <span style="font-size:10px;font-weight:700;opacity:0.85;text-transform:uppercase;">${isVert ? "ID PASS" : "CARD"}</span>
            </div>
            <div style="padding:16px 18px;display:flex;${isVert ? "flex-direction:column;align-items:flex-start;" : "align-items:center;justify-content:space-between;"}gap:14px;flex:1;">
              <div style="min-width:0;flex:1;">
                <div style="font-size:17px;font-weight:800;color:#0f172a;line-height:1.2;">${esc(name)}</div>
                <div style="font-size:12px;font-weight:700;color:${esc(accent)};margin-top:2px;">${esc(role)}</div>
                <div style="margin-top:10px;font-size:11.5px;color:#475569;display:grid;gap:3px;">
                  <div>📞 ${esc(phone)}</div>
                  <div>✉️ ${esc(email)}</div>
                  <div>🌐 ${esc(web)}</div>
                  <div>📍 ${esc(addr)}</div>
                </div>
              </div>
              ${qrPayload ? `<div id="vcQrBox" style="background:#ffffff;padding:6px;border:1px solid #e2e8f0;border-radius:8px;flex-shrink:0;"></div>` : ""}
            </div>
          </div>
        </div>
        <div class="doc-card-footer"><span>Processed Locally in Browser • JapiKit</span>${wmHtml}</div>
      `;

      if (qrPayload) {
        const box = document.getElementById("vcQrBox");
        if (box) {
          try {
            const QRCode = await ensureQrCodeLib();
            box.innerHTML = "";
            new QRCode(box, { text: qrPayload, width: 76, height: 76, colorDark: "#0f172a", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.M });
          } catch {}
        }
      }
    }

    if (logoInput) {
      logoInput.addEventListener("change", (e) => {
        const f = e.target.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => { logoData = r.result; renderCardPreview(); };
        r.readAsDataURL(f);
      });
    }

    [layoutEl, nameEl, titleEl, bizEl, phoneEl, emailEl, webEl, addrEl, colorEl, qrModeEl, qrValEl].forEach((el) => {
      if (el) el.addEventListener("input", renderCardPreview);
      if (el && el.tagName === "SELECT") el.addEventListener("change", renderCardPreview);
    });

    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        if (nameEl) nameEl.value = "Aarav Mehta";
        if (titleEl) titleEl.value = "Founder & Principal Architect";
        if (bizEl) bizEl.value = "Mehta Studio & Partners";
        if (phoneEl) phoneEl.value = "+91 98765 43210";
        if (emailEl) emailEl.value = "aarav@mehtastudio.example";
        if (webEl) webEl.value = "https://mehtastudio.example";
        if (addrEl) addrEl.value = "MG Road, Bengaluru 560001";
        renderCardPreview();
        showToast("Sample visiting card loaded!");
      });
    }

    if (pngBtn) {
      pngBtn.addEventListener("click", async () => {
        const el = document.getElementById("printableCard");
        if (!el) return;
        try {
          const h2c = await ensureHtml2Canvas();
          const canvas = await h2c(el, { scale: 3, backgroundColor: "#ffffff", useCORS: true });
          canvas.toBlob((blob) => {
            triggerDownload(blob, "japikit-visiting-card.png");
            showToast("Downloaded single card PNG!");
          }, "image/png");
        } catch (err) {
          showToast(err.message || "Could not export PNG.");
        }
      });
    }

    if (a4Btn) {
      a4Btn.addEventListener("click", async () => {
        if (!isProActive()) {
          if (typeof window.openProModal === "function") window.openProModal();
          showToast("10-Card A4 Sheet PDF with crop marks is a Solo Pro / Agency feature.");
          return;
        }
        const el = document.getElementById("printableCard");
        if (!el) return;
        try {
          const h2c = await ensureHtml2Canvas();
          const PDFLib = await ensurePdfLib();
          const canvas = await h2c(el, { scale: 3, backgroundColor: "#ffffff", useCORS: true });
          const pngBytes = await new Promise((res) => canvas.toBlob((b) => b.arrayBuffer().then(res), "image/png"));

          const pdfDoc = await PDFLib.PDFDocument.create();
          const page = pdfDoc.addPage([595.28, 841.89]); // A4 pt
          const img = await pdfDoc.embedPng(pngBytes);

          // 3.5 x 2 in = 252 x 144 pt, 2 columns x 5 rows
          const cardW = 252;
          const cardH = 144;
          const gapX = 24;
          const gapY = 14;
          const startX = (595.28 - (cardW * 2 + gapX)) / 2;
          const startY = 841.89 - 42 - cardH;

          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 2; c++) {
              const x = startX + c * (cardW + gapX);
              const y = startY - r * (cardH + gapY);
              page.drawImage(img, { x, y, width: cardW, height: cardH });
              // Subtle crop marks at corners
              const cm = 6;
              const col = PDFLib.rgb(0.45, 0.45, 0.45);
              page.drawLine({ start: { x: x - cm, y }, end: { x: x - 1, y }, thickness: 0.5, color: col });
              page.drawLine({ start: { x: x + cardW + 1, y }, end: { x: x + cardW + cm, y }, thickness: 0.5, color: col });
              page.drawLine({ start: { x: x - cm, y: y + cardH }, end: { x: x - 1, y: y + cardH }, thickness: 0.5, color: col });
              page.drawLine({ start: { x: x + cardW + 1, y: y + cardH }, end: { x: x + cardW + cm, y: y + cardH }, thickness: 0.5, color: col });
            }
          }
          const pdfBytes = await pdfDoc.save();
          triggerDownload(new Blob([pdfBytes], { type: "application/pdf" }), "japikit-visiting-cards-10up-a4.pdf");
          showToast("Downloaded 10-Card A4 Sheet PDF!");
        } catch (err) {
          showToast(err.message || "Could not export A4 sheet PDF.");
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        logoData = "";
        if (logoInput) logoInput.value = "";
        if (layoutEl) layoutEl.value = "horizontal";
        renderCardPreview();
      });
    }

    renderCardPreview();
  }

  // ========================================================================
  // TOOL 3: GSTIN VALIDATOR & INDIAN STATE CODE LOOKUP (100% FREE)
  // ========================================================================
  function initGstinValidator() {
    const STATES = {
      "01": "Jammu & Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh",
      "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan",
      "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh",
      "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura",
      "17": "Meghalaya", "18": "Assam", "19": "West Bengal", "20": "Jharkhand",
      "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat",
      "25": "Daman & Diu (Merged)", "26": "Dadra & Nagar Haveli and Daman & Diu", "27": "Maharashtra",
      "28": "Andhra Pradesh (Old)", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep",
      "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman & Nicobar Islands",
      "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh", "97": "Other Territory"
    };

    const ENTITIES = {
      P: "Individual / Proprietorship",
      C: "Company (Pvt Ltd / Public Ltd)",
      F: "Partnership Firm / LLP",
      H: "Hindu Undivided Family (HUF)",
      A: "Association of Persons (AOP)",
      T: "Trust",
      B: "Body of Individuals (BOI)",
      G: "Government Body",
      L: "Local Authority",
      J: "Artificial Juridical Person"
    };

    const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    function computeChecksumChar(gstin14) {
      let sum = 0;
      for (let i = 0; i < 14; i++) {
        const val = CHARS.indexOf(gstin14[i]);
        if (val === -1) return null;
        const factor = (i % 2 === 0) ? 1 : 2;
        const prod = val * factor;
        sum += Math.floor(prod / 36) + (prod % 36);
      }
      const rem = sum % 36;
      const checkCode = (36 - rem) % 36;
      return CHARS[checkCode];
    }

    const inputEl = document.getElementById("gstinInput");
    const sampleBtn = document.getElementById("loadSampleBtn");
    const resetBtn = document.getElementById("toolResetBtn");
    const stateFilterEl = document.getElementById("gstStateSearch");
    const stateTableBody = document.getElementById("gstStateTableBody");
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;

    function validateAndRender() {
      const raw = (inputEl && inputEl.value || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
      if (inputEl && inputEl.value !== raw) inputEl.value = raw;

      if (!raw) {
        card.classList.add("result-panel-mode");
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">100% FREE GSTIN VALIDATOR</div>
              <div class="doc-brand-name">Enter a 15-Character Indian GSTIN</div>
              <div class="doc-brand-sub">Verifies format, State/UT code, PAN structure, entity type, and 15th checksum digit locally.</div>
            </div>
          </div>
          <div class="doc-card-body" style="padding:20px;">
            <p style="font-size:13.5px;color:var(--text-secondary,#475569);">Type a 15-character GSTIN on the left (e.g. <code>27AAPFU0939F1ZV</code>) or click <strong>Try Sample</strong>.</p>
          </div>
          <div class="doc-card-footer"><span>Verified Locally in Browser • 100% Free</span></div>
        `;
        return;
      }

      const lenOk = raw.length === 15;
      const stateCode = raw.slice(0, 2);
      const stateName = STATES[stateCode] || null;
      const pan = raw.slice(2, 12);
      const panOk = /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);
      const entityChar = pan[3] || "";
      const entityType = ENTITIES[entityChar] || "Other / Unclassified";
      const regCount = raw.slice(12, 13);
      const zChar = raw.slice(13, 14);
      const expectedCheck = lenOk ? computeChecksumChar(raw.slice(0, 14)) : null;
      const checksumOk = Boolean(lenOk && expectedCheck && raw[14] === expectedCheck);
      const structureOk = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(raw);
      const isValid = lenOk && Boolean(stateName) && panOk && structureOk && checksumOk;

      card.classList.add("result-panel-mode");
      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">GSTIN STRUCTURE &amp; CHECKSUM REPORT</div>
            <div class="doc-brand-name" style="color:${isValid ? "#15803d" : "#dc2626"};">${isValid ? "✓ VALID GSTIN" : "✕ INVALID GSTIN"} — ${esc(raw)}</div>
            <div class="doc-brand-sub">${isValid ? "Format, Indian State Code, PAN, and 15th check-digit verified." : "One or more GSTIN rules failed below."}</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
            <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
              <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">STATE / UT (${esc(stateCode || "--")})</div>
              <div style="font-size:14px;font-weight:800;margin-top:3px;">${esc(stateName || "Unknown State Code")}</div>
            </div>
            <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
              <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">EXTRACTED PAN</div>
              <div style="font-size:14px;font-weight:800;margin-top:3px;">${esc(pan || "--")} (${panOk ? "Valid" : "Invalid"})</div>
            </div>
            <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
              <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">ENTITY TYPE</div>
              <div style="font-size:14px;font-weight:800;margin-top:3px;">${esc(entityType)}</div>
            </div>
            <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
              <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">CHECKSUM (15TH CHAR)</div>
              <div style="font-size:14px;font-weight:800;margin-top:3px;">${checksumOk ? `✓ Matches (${esc(raw[14])})` : `✕ Expected ${esc(expectedCheck || "?")}`}</div>
            </div>
          </div>
          <div style="margin-top:12px;font-size:12.5px;color:var(--text-secondary,#475569);">
            Length: <strong>${raw.length}/15</strong> • Entity Registrations in State: <strong>${esc(regCount || "-")}</strong> • Default 14th Char: <strong>${esc(zChar || "-")}</strong>
          </div>
        </div>
        <div class="doc-card-footer"><span>100% Free GSTIN Checksum Utility • JapiKit</span></div>
      `;
    }

    function renderStateTable(q) {
      if (!stateTableBody) return;
      const needle = (q || "").trim().toLowerCase();
      const rows = Object.entries(STATES)
        .filter(([code, name]) => !needle || code.includes(needle) || name.toLowerCase().includes(needle))
        .map(([code, name]) => `<tr><td style="padding:8px 10px;border-bottom:1px solid var(--border-card,#e2e8de);font-weight:800;">${esc(code)}</td><td style="padding:8px 10px;border-bottom:1px solid var(--border-card,#e2e8de);">${esc(name)}</td></tr>`)
        .join("");
      stateTableBody.innerHTML = rows || `<tr><td colspan="2" style="padding:12px;">No matching state code found.</td></tr>`;
    }

    if (inputEl) inputEl.addEventListener("input", validateAndRender);
    if (stateFilterEl) stateFilterEl.addEventListener("input", (e) => renderStateTable(e.target.value));
    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        if (inputEl) inputEl.value = "27AAPFU0939F1ZV";
        validateAndRender();
        showToast("Sample Maharashtra GSTIN loaded!");
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (inputEl) inputEl.value = "";
        validateAndRender();
      });
    }

    renderStateTable("");
    validateAndRender();
  }

  // ========================================================================
  // TOOL 4: SIP & MUTUAL FUND RETURN CALCULATOR (100% FREE)
  // ========================================================================
  function initSipCalculator() {
    const invEl = document.getElementById("sipAmount");
    const rateEl = document.getElementById("sipRate");
    const yearsEl = document.getElementById("sipYears");
    const stepEl = document.getElementById("sipStepUp");
    const stepWrap = document.getElementById("sipStepWrap");
    const sampleBtn = document.getElementById("loadSampleBtn");
    const csvBtn = document.getElementById("sipCsvBtn");
    const printBtn = document.getElementById("toolPrintBtn");
    const resetBtn = document.getElementById("toolResetBtn");
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;

    let mode = "sip"; // sip | lumpsum
    let lastRows = [];

    function fmtInr(num) {
      return "₹" + Math.round(num).toLocaleString("en-IN");
    }

    function compute() {
      const invRaw = invEl ? String(invEl.value).trim() : "10000";
      const rateRaw = rateEl ? String(rateEl.value).trim() : "12";
      const yearsRaw = yearsEl ? String(yearsEl.value).trim() : "10";
      const stepRaw = stepEl ? String(stepEl.value).trim() : "0";

      const invNum = Number(invRaw);
      const rateNum = Number(rateRaw);
      const yearsNum = Number(yearsRaw);
      const years = Math.min(45, Math.round(yearsNum));

      const validAmount = invRaw !== "" && Number.isFinite(invNum) && invNum > 0;
      const validYears = yearsRaw !== "" && Number.isFinite(yearsNum) && years >= 1;
      const validRate = rateRaw !== "" && Number.isFinite(rateNum) && rateNum >= 0;

      if (!validAmount || !validYears || !validRate) {
        lastRows = [];
        card.classList.add("result-panel-mode");
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">${mode === "sip" ? "MONTHLY SIP" : "LUMPSUM"} PROJECTION</div>
              <div class="doc-brand-name">—</div>
              <div class="doc-brand-sub">Enter a valid investment amount (&gt; 0), duration (≥ 1 year), and return rate (≥ 0%).</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div style="background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:10px;padding:11px 13px;font-size:13px;font-weight:600;margin-bottom:14px;">
              ${!validAmount ? "Please enter an investment amount greater than ₹0." : (!validYears ? "Please enter an investment period of at least 1 year." : "Please enter an expected annual return rate (0% or higher).")}
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;">
              <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
                <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">INVESTED AMOUNT</div>
                <div style="font-size:16px;font-weight:800;margin-top:3px;">N/A</div>
              </div>
              <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
                <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">EST. RETURNS</div>
                <div style="font-size:16px;font-weight:800;margin-top:3px;">N/A</div>
              </div>
              <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
                <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">TOTAL VALUE</div>
                <div style="font-size:16px;font-weight:800;margin-top:3px;">N/A</div>
              </div>
            </div>
          </div>
          <div class="doc-card-footer"><span>100% Free SIP Calculator • JapiKit</span></div>
        `;
        return;
      }

      const amount = invNum;
      const annualRate = Math.max(0, Math.min(40, rateNum));
      const stepParsed = Number(stepRaw);
      const stepPct = mode === "sip" && stepRaw !== "" && Number.isFinite(stepParsed) ? Math.max(0, Math.min(50, stepParsed)) : 0;

      const monthlyRate = annualRate / 12 / 100;
      let totalInvested = 0;
      let corpus = 0;
      let curMonthly = amount;
      lastRows = [];

      if (mode === "lumpsum") {
        totalInvested = amount;
        for (let y = 1; y <= years; y++) {
          corpus = amount * Math.pow(1 + annualRate / 100, y);
          lastRows.push({ year: y, invested: totalInvested, returns: corpus - totalInvested, total: corpus });
        }
      } else {
        for (let y = 1; y <= years; y++) {
          for (let m = 0; m < 12; m++) {
            totalInvested += curMonthly;
            corpus = (corpus + curMonthly) * (1 + monthlyRate);
          }
          lastRows.push({ year: y, invested: totalInvested, returns: corpus - totalInvested, total: corpus });
          curMonthly = curMonthly * (1 + stepPct / 100);
        }
      }

      const estReturns = Math.max(0, corpus - totalInvested);
      const invPct = corpus > 0 ? Math.round((totalInvested / corpus) * 100) : 50;
      const retPct = 100 - invPct;

      const tableRows = lastRows.map((r) => `
        <tr>
          <td style="padding:7px 10px;border-bottom:1px solid var(--border-card,#e2e8de);">Year ${r.year}</td>
          <td style="padding:7px 10px;border-bottom:1px solid var(--border-card,#e2e8de);">${fmtInr(r.invested)}</td>
          <td style="padding:7px 10px;border-bottom:1px solid var(--border-card,#e2e8de);color:#15803d;">${fmtInr(r.returns)}</td>
          <td style="padding:7px 10px;border-bottom:1px solid var(--border-card,#e2e8de);font-weight:700;">${fmtInr(r.total)}</td>
        </tr>
      `).join("");

      card.classList.add("result-panel-mode");
      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${mode === "sip" ? "MONTHLY SIP" : "LUMPSUM"}${stepPct > 0 ? ` + ${stepPct}% STEP-UP` : ""} PROJECTION</div>
            <div class="doc-brand-name" style="color:#15803d;">${fmtInr(corpus)}</div>
            <div class="doc-brand-sub">Projected value after ${years} years @ ${annualRate}% p.a.</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:14px;">
            <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
              <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">INVESTED AMOUNT</div>
              <div style="font-size:16px;font-weight:800;margin-top:3px;">${fmtInr(totalInvested)}</div>
            </div>
            <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
              <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">EST. RETURNS</div>
              <div style="font-size:16px;font-weight:800;color:#15803d;margin-top:3px;">${fmtInr(estReturns)}</div>
            </div>
            <div style="background:var(--bg-input,#f8fafc);border:1px solid var(--border-input,#e2e8f0);border-radius:10px;padding:11px;">
              <div style="font-size:11px;font-weight:700;color:var(--text-secondary,#64748b);">TOTAL VALUE</div>
              <div style="font-size:16px;font-weight:800;margin-top:3px;">${fmtInr(corpus)}</div>
            </div>
          </div>

          <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;margin-bottom:5px;color:var(--text-secondary,#475569);">
              <span>Invested (${invPct}%)</span>
              <span>Returns (${retPct}%)</span>
            </div>
            <div style="height:12px;border-radius:999px;overflow:hidden;display:flex;background:#e2e8f0;">
              <div style="width:${invPct}%;background:#163300;"></div>
              <div style="width:${retPct}%;background:#84cc16;"></div>
            </div>
          </div>

          <details>
            <summary style="cursor:pointer;font-weight:700;font-size:13px;padding:8px 0;">View Year-by-Year Wealth Growth Table (${years} Years)</summary>
            <div style="overflow-x:auto;margin-top:8px;">
              <table style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left;">
                <thead>
                  <tr>
                    <th style="padding:8px 10px;border-bottom:2px solid var(--border-card,#cbd5e1);">Year</th>
                    <th style="padding:8px 10px;border-bottom:2px solid var(--border-card,#cbd5e1);">Invested</th>
                    <th style="padding:8px 10px;border-bottom:2px solid var(--border-card,#cbd5e1);">Est. Returns</th>
                    <th style="padding:8px 10px;border-bottom:2px solid var(--border-card,#cbd5e1);">Total Value</th>
                  </tr>
                </thead>
                <tbody>${tableRows}</tbody>
              </table>
            </div>
          </details>
        </div>
        <div class="doc-card-footer"><span>100% Free SIP Calculator • JapiKit</span></div>
      `;
    }

    document.querySelectorAll("[data-sip-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.getAttribute("data-sip-mode");
        document.querySelectorAll("[data-sip-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        if (stepWrap) stepWrap.style.display = mode === "sip" ? "" : "none";
        const lbl = document.getElementById("sipAmountLabel");
        if (lbl) lbl.textContent = mode === "sip" ? "Monthly SIP Investment (₹)" : "One-Time Lumpsum Investment (₹)";
        compute();
      });
    });

    [invEl, rateEl, yearsEl, stepEl].forEach((el) => {
      if (el) el.addEventListener("input", compute);
    });

    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        mode = "sip";
        if (invEl) invEl.value = "15000";
        if (rateEl) rateEl.value = "12";
        if (yearsEl) yearsEl.value = "15";
        if (stepEl) stepEl.value = "10";
        if (stepWrap) stepWrap.style.display = "";
        compute();
        showToast("Sample ₹15,000/mo Step-Up SIP loaded!");
      });
    }

    if (csvBtn) {
      csvBtn.addEventListener("click", () => {
        if (!lastRows.length) return;
        const lines = ["Year,Invested (INR),Estimated Returns (INR),Total Value (INR)"];
        lastRows.forEach((r) => lines.push(`${r.year},${Math.round(r.invested)},${Math.round(r.returns)},${Math.round(r.total)}`));
        triggerDownload(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" }), "japikit-sip-growth.csv");
        showToast("Exported Year-by-Year CSV!");
      });
    }

    if (printBtn) printBtn.addEventListener("click", () => window.print());
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (invEl) invEl.value = "10000";
        if (rateEl) rateEl.value = "12";
        if (yearsEl) yearsEl.value = "10";
        if (stepEl) stepEl.value = "0";
        compute();
      });
    }

    compute();
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (TOOL_ID === "letterhead-offer-letter-maker") initLetterheadMaker();
    else if (TOOL_ID === "visiting-card-maker") initVisitingCardMaker();
    else if (TOOL_ID === "gstin-validator") initGstinValidator();
    else if (TOOL_ID === "sip-calculator") initSipCalculator();
  });
})();
