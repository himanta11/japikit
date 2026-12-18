/* ==========================================================================
   JapiKit Client-Side Engine:
   1) pdf-to-jpg-converter (pdf.js + optional JSZip)
   2) exam-photo-signature-resizer (Canvas + binary-search target KB)
   3) pdf-page-organizer (pdf.js thumbnails + pdf-lib rotate/reorder/delete/number)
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

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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
    if (window.SC_UX && typeof window.SC_UX.showWhatsAppShare === "function") {
      const toast = document.getElementById("toolToast");
      if (toast && toast.parentNode) {
        let shareBox = document.getElementById("scPostDownloadShare");
        if (!shareBox) {
          shareBox = document.createElement("div");
          shareBox.id = "scPostDownloadShare";
          shareBox.style.marginTop = "8px";
          toast.parentNode.insertBefore(shareBox, toast);
        }
        window.SC_UX.showWhatsAppShare(shareBox, document.title.split("(")[0].trim());
      }
    }
  }

  function isProActive() {
    try {
      const tier = localStorage.getItem("scopecard_pro_tier_v1") || localStorage.getItem("japikit_pro_tier_v1") || "free";
      return tier === "solo" || tier === "agency" || document.body.classList.contains("is-pro-unlocked");
    } catch {
      return document.body.classList.contains("is-pro-unlocked");
    }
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

  async function ensurePdfJs() {
    if (window.pdfjsLib) {
      if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      }
      return window.pdfjsLib;
    }
    const cdns = [
      {
        lib: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
        worker: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
      },
      {
        lib: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
        worker: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"
      }
    ];
    for (const c of cdns) {
      try {
        await loadScriptOnce(c.lib);
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = c.worker;
          return window.pdfjsLib;
        }
      } catch {}
    }
    throw new Error("Could not load pdf.js library.");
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

  async function ensureJsZip() {
    if (window.JSZip) return window.JSZip;
    const cdns = [
      "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
      "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js"
    ];
    for (const src of cdns) {
      try {
        await loadScriptOnce(src);
        if (window.JSZip) return window.JSZip;
      } catch {}
    }
    throw new Error("Could not load JSZip library.");
  }

  async function buildSamplePdfBytes(pageCount, titlePrefix) {
    const PDFLib = await ensurePdfLib();
    const doc = await PDFLib.PDFDocument.create();
    const bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const reg = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    for (let i = 1; i <= pageCount; i++) {
      const p = doc.addPage([595, 842]);
      p.drawRectangle({ x: 36, y: 740, width: 523, height: 66, color: PDFLib.rgb(0.086, 0.2, 0.0) });
      p.drawText(`${titlePrefix} — Sample Page ${i} of ${pageCount}`, {
        x: 52, y: 767, size: 18, font: bold, color: PDFLib.rgb(0.624, 0.91, 0.439)
      });
      p.drawText("100% Client-Side Sample Document generated locally in your browser.", {
        x: 52, y: 700, size: 13, font: reg, color: PDFLib.rgb(0.15, 0.2, 0.15)
      });
      p.drawRectangle({ x: 52, y: 460, width: 491, height: 210, borderColor: PDFLib.rgb(0.75, 0.82, 0.75), borderWidth: 1.5 });
      p.drawText(`Page ${i} Content Block • Zero Server Uploads • JapiKit`, {
        x: 72, y: 565, size: 14, font: bold, color: PDFLib.rgb(0.086, 0.2, 0.0)
      });
    }
    return await doc.save();
  }

  function renderEmptyStage(card, subtext) {
    const wmHtml = ` <span class="doc-wm-text">• Processed with JapiKit • japikit.com</span>`;
    card.innerHTML = `
      <div class="doc-card-header">
        <div>
          <div class="doc-type-kicker">LIVE PREVIEW STAGE</div>
          <div class="doc-brand-name">Ready for Your Files</div>
          <div class="doc-brand-sub">${esc(subtext || "Drag & drop on the left or click \"Try Sample\" for an instant demo.")}</div>
        </div>
      </div>
      <div class="doc-card-body">
        <div class="sc-canvas-stage">
          <div style="font-size:38px;">📂</div>
          <div class="sc-empty-stage-title">No file loaded yet</div>
          <div class="sc-empty-stage-sub">Your files stay 100% private inside your browser memory—nothing is ever uploaded to a server.</div>
        </div>
      </div>
      <div class="doc-card-footer"><span>Processed Locally in Browser • JapiKit</span>${wmHtml}</div>
    `;
  }

  // ========================================================================
  // TOOL 1: PDF TO JPG / PNG CONVERTER
  // ========================================================================
  function initPdfToJpg() {
    const fileInput = document.getElementById("scFileInput");
    const dropzone = document.getElementById("scDropzone");
    const sampleBtn = document.getElementById("loadSampleBtn");
    const formatSel = document.getElementById("pdfImgFormat");
    const dpiSel = document.getElementById("pdfImgDpi");
    const dlAllBtn = document.getElementById("toolDownloadBtn");
    const resetBtn = document.getElementById("toolResetBtn");
    const card = document.getElementById("toolPreviewCard");
    const queueList = document.getElementById("fileQueueList");
    if (!card) return;

    let currentPdfBytes = null;
    let currentFileName = "document";
    let renderedPages = []; // { pageNum, blob, url, width, height }

    async function renderPdfPages() {
      if (!currentPdfBytes) {
        if (dlAllBtn) dlAllBtn.disabled = true;
        renderEmptyStage(card);
        return;
      }
      const dpiVal = dpiSel ? dpiSel.value : "150";
      if (dpiVal === "300" && !isProActive()) {
        if (typeof window.openProModal === "function") window.openProModal();
        showToast("300 DPI High-Res & ZIP export are Solo Pro features. Using 150 DPI preview.");
        if (dpiSel) dpiSel.value = "150";
      }
      const dpi = dpiSel && dpiSel.value === "300" && isProActive() ? 300 : 150;
      const scale = dpi / 72;
      const fmt = formatSel && formatSel.value === "image/png" ? "image/png" : "image/jpeg";
      const ext = fmt === "image/png" ? "png" : "jpg";

      card.innerHTML = `<div class="doc-card-body" style="padding:28px;text-align:center;">Rendering PDF pages locally at ${dpi} DPI...</div>`;
      try {
        const pdfjsLib = await ensurePdfJs();
        const pdf = await pdfjsLib.getDocument({ data: currentPdfBytes.slice(0) }).promise;
        renderedPages.forEach((p) => URL.revokeObjectURL(p.url));
        renderedPages = [];

        for (let num = 1; num <= pdf.numPages; num++) {
          const page = await pdf.getPage(num);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(viewport.width);
          canvas.height = Math.round(viewport.height);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          const blob = await new Promise((res) => canvas.toBlob(res, fmt, 0.92));
          const url = URL.createObjectURL(blob);
          renderedPages.push({ pageNum: num, blob, url, width: canvas.width, height: canvas.height, ext });
        }

        const wmHtml = ` <span class="doc-wm-text">• Processed with JapiKit • japikit.com</span>`;
        const gridHtml = renderedPages.map((p) => `
          <div class="sc-pdf-page-tile" style="background:var(--bg-card,#fff);border:1px solid var(--border-card,#e2e8de);border-radius:12px;padding:12px;display:grid;gap:8px;">
            <div style="background:#f8fafc;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0;display:flex;justify-content:center;">
              <img src="${p.url}" alt="Page ${p.pageNum}" style="max-width:100%;max-height:220px;object-fit:contain;display:block;" />
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px;">
              <strong>Page ${p.pageNum}</strong>
              <span style="color:var(--text-secondary,#64748b);">${p.width}×${p.height}px • ${formatBytes(p.blob.size)}</span>
            </div>
            <button type="button" class="t-mini-btn" data-dl-page="${p.pageNum}" style="width:100%;justify-content:center;">⬇ Download ${p.ext.toUpperCase()}</button>
          </div>
        `).join("");

        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">PDF TO ${ext.toUpperCase()} CONVERTER • ${dpi} DPI</div>
              <div class="doc-brand-name">${esc(currentFileName)}.pdf (${renderedPages.length} pages)</div>
              <div class="doc-brand-sub">Click any page to download individually or download all pages at once.</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;">
              ${gridHtml}
            </div>
          </div>
          <div class="doc-card-footer"><span>Processed Locally in Browser • JapiKit</span>${wmHtml}</div>
        `;

        card.querySelectorAll("[data-dl-page]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const num = Number(btn.getAttribute("data-dl-page"));
            const item = renderedPages.find((x) => x.pageNum === num);
            if (item) triggerDownload(item.blob, `${currentFileName}-page-${item.pageNum}.${item.ext}`);
          });
        });
        if (dlAllBtn) dlAllBtn.disabled = false;
      } catch (err) {
        renderEmptyStage(card, "Could not render this PDF locally. Please try another PDF file.");
        showToast(err.message || "Error reading PDF.");
      }
    }

    async function handleFile(file) {
      if (!file) return;
      currentFileName = file.name.replace(/\.pdf$/i, "") || "document";
      currentPdfBytes = new Uint8Array(await file.arrayBuffer());
      if (queueList) queueList.innerHTML = `<div class="sc-file-chip"><span>📄 ${esc(file.name)} (${formatBytes(file.size)})</span></div>`;
      await renderPdfPages();
    }

    if (fileInput) fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));
    if (dropzone) {
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("drag-over"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("drag-over");
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
    }
    if (sampleBtn) {
      sampleBtn.addEventListener("click", async () => {
        try {
          currentFileName = "japikit-sample";
          currentPdfBytes = await buildSamplePdfBytes(3, "JapiKit PDF to Image");
          if (queueList) queueList.innerHTML = `<div class="sc-file-chip"><span>📄 japikit-sample.pdf (3 pages)</span></div>`;
          await renderPdfPages();
          showToast("Sample 3-page PDF loaded locally!");
        } catch (err) {
          showToast(err.message || "Could not create sample PDF.");
        }
      });
    }
    if (formatSel) formatSel.addEventListener("change", renderPdfPages);
    if (dpiSel) dpiSel.addEventListener("change", renderPdfPages);

    if (dlAllBtn) {
      dlAllBtn.addEventListener("click", async () => {
        if (!renderedPages.length) return;
        if (renderedPages.length === 1) {
          const p = renderedPages[0];
          triggerDownload(p.blob, `${currentFileName}-page-1.${p.ext}`);
          return;
        }
        if (isProActive()) {
          try {
            const JSZip = await ensureJsZip();
            const zip = new JSZip();
            renderedPages.forEach((p) => zip.file(`${currentFileName}-page-${p.pageNum}.${p.ext}`, p.blob));
            const zipBlob = await zip.generateAsync({ type: "blob" });
            triggerDownload(zipBlob, `${currentFileName}-pages.zip`);
            showToast("Downloaded all pages as ZIP!");
            return;
          } catch {}
        }
        renderedPages.forEach((p, idx) => {
          setTimeout(() => triggerDownload(p.blob, `${currentFileName}-page-${p.pageNum}.${p.ext}`), idx * 200);
        });
        showToast(`Downloading ${renderedPages.length} image files...`);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        currentPdfBytes = null;
        renderedPages.forEach((p) => URL.revokeObjectURL(p.url));
        renderedPages = [];
        if (fileInput) fileInput.value = "";
        if (queueList) queueList.innerHTML = "";
        renderEmptyStage(card);
      });
    }

    renderEmptyStage(card);
  }

  // ========================================================================
  // TOOL 2: EXAM PHOTO & SIGNATURE RESIZER (20KB–50KB PRESETS)
  // ========================================================================
  function initExamResizer() {
    const PRESETS = Object.assign({
      passport: { label: "Passport Photo (35×45mm • Under 50KB)", width: 413, height: 531, targetKb: 48, minKb: 15, dpi: 300 },
      exam: { label: "Exam Photo (200×230px • Under 20KB)", width: 200, height: 230, targetKb: 19, minKb: 10, dpi: 200 },
      signature: { label: "Signature Scan (140×60px • 10KB–20KB)", width: 140, height: 60, targetKb: 16, minKb: 10, dpi: 200 },
      thumb: { label: "Left Thumb Impression (240×240px • Under 30KB)", width: 240, height: 240, targetKb: 28, minKb: 10, dpi: 200 },
      custom: { label: "Custom Size & Target KB", width: 300, height: 300, targetKb: 40, minKb: 5, dpi: 300 }
    }, window.SC_CUSTOM_EXAM_PRESETS || {});
    const defaultPreset = window.SC_DEFAULT_EXAM_PRESET || "passport";

    const fileInput = document.getElementById("scFileInput");
    const dropzone = document.getElementById("scDropzone");
    const sampleBtn = document.getElementById("loadSampleBtn");
    const wInput = document.getElementById("examWidth");
    const hInput = document.getElementById("examHeight");
    const kbInput = document.getElementById("examTargetKb");
    const dpiInput = document.getElementById("examDpi");
    const dlBtn = document.getElementById("toolDownloadBtn");
    const resetBtn = document.getElementById("toolResetBtn");
    const card = document.getElementById("toolPreviewCard");
    const queueList = document.getElementById("fileQueueList");
    if (!card) return;

    let activePreset = "passport";
    let sourceImg = null;
    let sourceSize = 0;
    let sourceName = "exam-photo";
    let outputBlob = null;
    let outputUrl = "";

    function applyPreset(key) {
      activePreset = key;
      const p = PRESETS[key] || PRESETS.passport;
      if (wInput) wInput.value = String(p.width);
      if (hInput) hInput.value = String(p.height);
      if (kbInput) kbInput.value = String(p.targetKb);
      if (dpiInput) dpiInput.value = String(p.dpi);
      document.querySelectorAll("[data-exam-preset]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-exam-preset") === key);
      });
      if (sourceImg) processImage();
    }

    async function compressToTargetKb(canvas, maxBytes) {
      let lo = 0.08;
      let hi = 0.98;
      let bestBlob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.92));
      if (bestBlob.size <= maxBytes) return bestBlob;

      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", mid));
        if (blob.size <= maxBytes) {
          bestBlob = blob;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      if (bestBlob.size > maxBytes) {
        bestBlob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.05));
      }
      return bestBlob;
    }

    async function processImage() {
      if (!sourceImg) {
        if (dlBtn) dlBtn.disabled = true;
        renderEmptyStage(card);
        return;
      }
      const w = Math.max(40, Math.min(2400, Number(wInput ? wInput.value : 200) || 200));
      const h = Math.max(30, Math.min(2400, Number(hInput ? hInput.value : 230) || 230));
      const targetKb = Math.max(5, Math.min(2000, Number(kbInput ? kbInput.value : 20) || 20));
      const dpi = Math.max(72, Math.min(600, Number(dpiInput ? dpiInput.value : 200) || 200));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      // Cover-fit inside target box without distortion
      const scale = Math.max(w / sourceImg.width, h / sourceImg.height);
      const dw = sourceImg.width * scale;
      const dh = sourceImg.height * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;
      ctx.drawImage(sourceImg, dx, dy, dw, dh);

      const maxBytes = targetKb * 1024;
      outputBlob = await compressToTargetKb(canvas, maxBytes);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
      outputUrl = URL.createObjectURL(outputBlob);

      const wmHtml = ` <span class="doc-wm-text">• Processed with JapiKit • japikit.com</span>`;
      const savedPct = sourceSize ? Math.max(0, Math.round((1 - outputBlob.size / sourceSize) * 100)) : 0;

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">EXAM PHOTO &amp; SIGNATURE RESIZER</div>
            <div class="doc-brand-name">${esc(PRESETS[activePreset]?.label || "Custom Resize")}</div>
            <div class="doc-brand-sub">${w} × ${h} px • ${dpi} DPI • Target ≤ ${targetKb} KB</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px;">
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
              <div style="font-size:11px;color:#64748b;font-weight:700;">ORIGINAL SIZE</div>
              <div style="font-size:15px;font-weight:800;color:#0f172a;">${formatBytes(sourceSize)}</div>
            </div>
            <div style="background:#eef7e8;border:1px solid #84cc16;border-radius:10px;padding:10px;">
              <div style="font-size:11px;color:#14532d;font-weight:700;">OUTPUT SIZE</div>
              <div style="font-size:15px;font-weight:800;color:#163300;">${formatBytes(outputBlob.size)} (${savedPct}% smaller)</div>
            </div>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;">
              <div style="font-size:11px;color:#64748b;font-weight:700;">DIMENSIONS &amp; DPI</div>
              <div style="font-size:15px;font-weight:800;color:#0f172a;">${w}×${h}px • ${dpi} DPI</div>
            </div>
          </div>
          <div class="sc-canvas-stage" style="padding:20px;">
            <img src="${outputUrl}" alt="Resized exam output" style="max-width:100%;max-height:280px;border:1px solid #cbd5e1;background:#fff;box-shadow:0 6px 18px rgba(15,23,42,0.12);" />
          </div>
        </div>
        <div class="doc-card-footer"><span>Processed Locally in Browser • JapiKit</span>${wmHtml}</div>
      `;
      if (dlBtn) dlBtn.disabled = false;
    }

    function loadImgFromUrl(url, name, size) {
      const img = new Image();
      img.onload = () => {
        sourceImg = img;
        sourceName = name;
        sourceSize = size;
        processImage();
      };
      img.src = url;
    }

    function handleFile(file) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (queueList) queueList.innerHTML = `<div class="sc-file-chip"><span>🖼️ ${esc(file.name)} (${formatBytes(file.size)})</span></div>`;
        loadImgFromUrl(reader.result, file.name.replace(/\.[^.]+$/, "") || "exam-photo", file.size);
      };
      reader.readAsDataURL(file);
    }

    if (fileInput) fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));
    if (dropzone) {
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("drag-over"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("drag-over");
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
    }

    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        const c = document.createElement("canvas");
        c.width = 600;
        c.height = 700;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(0, 0, 600, 700);
        if (activePreset === "signature") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, 600, 700);
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 10;
          ctx.beginPath();
          ctx.moveTo(80, 420);
          ctx.bezierCurveTo(160, 200, 260, 500, 340, 300);
          ctx.bezierCurveTo(400, 220, 460, 400, 520, 340);
          ctx.stroke();
        } else {
          ctx.fillStyle = "#163300";
          ctx.beginPath();
          ctx.arc(300, 250, 110, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(300, 560, 190, 160, 0, Math.PI, Math.PI * 2);
          ctx.fill();
        }
        c.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          if (queueList) queueList.innerHTML = `<div class="sc-file-chip"><span>🖼️ sample-${activePreset}.jpg (${formatBytes(blob.size)})</span></div>`;
          loadImgFromUrl(url, `sample-${activePreset}`, blob.size);
          showToast("Sample demo image loaded!");
        }, "image/jpeg", 0.95);
      });
    }

    document.querySelectorAll("[data-exam-preset]").forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.getAttribute("data-exam-preset")));
    });
    [wInput, hInput, kbInput, dpiInput].forEach((inp) => {
      if (inp) inp.addEventListener("change", processImage);
    });

    if (dlBtn) {
      dlBtn.addEventListener("click", () => {
        if (!outputBlob) return;
        triggerDownload(outputBlob, `${sourceName}-${activePreset}.jpg`);
        showToast("Downloaded resized JPG!");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        sourceImg = null;
        outputBlob = null;
        if (fileInput) fileInput.value = "";
        if (queueList) queueList.innerHTML = "";
        applyPreset(defaultPreset);
        renderEmptyStage(card);
      });
    }

    applyPreset(defaultPreset);
    renderEmptyStage(card);
  }

  // ========================================================================
  // TOOL 3: PDF PAGE ORGANIZER (ROTATE, DELETE, REORDER, PAGE NUMBERS)
  // ========================================================================
  function initPdfOrganizer() {
    const fileInput = document.getElementById("scFileInput");
    const dropzone = document.getElementById("scDropzone");
    const sampleBtn = document.getElementById("loadSampleBtn");
    const stampSel = document.getElementById("orgPageNumStyle");
    const posSel = document.getElementById("orgPageNumPos");
    const dlBtn = document.getElementById("toolDownloadBtn");
    const resetBtn = document.getElementById("toolResetBtn");
    const card = document.getElementById("toolPreviewCard");
    const queueList = document.getElementById("fileQueueList");
    if (!card) return;

    let pdfBytes = null;
    let fileName = "organized";
    let pagesState = []; // { origIndex, thumbUrl, rotateDeg }

    async function loadPdfDocument(bytes, name) {
      pdfBytes = bytes;
      fileName = name;
      card.innerHTML = `<div class="doc-card-body" style="padding:28px;text-align:center;">Loading PDF page thumbnails locally...</div>`;
      try {
        const pdfjsLib = await ensurePdfJs();
        const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
        pagesState.forEach((p) => URL.revokeObjectURL(p.thumbUrl));
        pagesState = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const vp = page.getViewport({ scale: 0.45 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(vp.width);
          canvas.height = Math.round(vp.height);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.85));
          pagesState.push({ origIndex: i - 1, thumbUrl: URL.createObjectURL(blob), rotateDeg: 0 });
        }
        renderOrganizerGrid();
      } catch (err) {
        renderEmptyStage(card, "Could not load this PDF locally.");
        showToast(err.message || "Error reading PDF.");
      }
    }

    function renderOrganizerGrid() {
      if (!pagesState.length) {
        if (dlBtn) dlBtn.disabled = true;
        renderEmptyStage(card);
        return;
      }
      const wmHtml = ` <span class="doc-wm-text">• Processed with JapiKit • japikit.com</span>`;
      const cardsHtml = pagesState.map((p, idx) => `
        <div style="background:var(--bg-card,#fff);border:1px solid var(--border-card,#e2e8de);border-radius:12px;padding:10px;display:grid;gap:8px;">
          <div style="height:170px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:center;overflow:hidden;">
            <img src="${p.thumbUrl}" alt="Page ${idx + 1}" style="max-width:92%;max-height:155px;transform:rotate(${p.rotateDeg}deg);transition:transform 160ms ease;" />
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;">
            <strong>Pos ${idx + 1} (Orig #${p.origIndex + 1})</strong>
            <span style="color:var(--text-secondary,#64748b);">${p.rotateDeg}°</span>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button type="button" class="t-mini-btn" data-org-act="rotL" data-idx="${idx}" title="Rotate Left">↺</button>
            <button type="button" class="t-mini-btn" data-org-act="rotR" data-idx="${idx}" title="Rotate Right">↻</button>
            <button type="button" class="t-mini-btn" data-org-act="up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} title="Move Earlier">▲</button>
            <button type="button" class="t-mini-btn" data-org-act="down" data-idx="${idx}" ${idx === pagesState.length - 1 ? "disabled" : ""} title="Move Later">▼</button>
            <button type="button" class="t-mini-btn" data-org-act="del" data-idx="${idx}" ${pagesState.length === 1 ? "disabled" : ""} title="Delete Page" style="color:#dc2626;">✕</button>
          </div>
        </div>
      `).join("");

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">PDF PAGE ORGANIZER</div>
            <div class="doc-brand-name">${esc(fileName)}.pdf (${pagesState.length} pages)</div>
            <div class="doc-brand-sub">Rotate, reorder, or delete pages, then click Download Updated PDF.</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px;">
            ${cardsHtml}
          </div>
        </div>
        <div class="doc-card-footer"><span>Processed Locally in Browser • JapiKit</span>${wmHtml}</div>
      `;

      card.querySelectorAll("[data-org-act]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.getAttribute("data-org-act");
          const idx = Number(btn.getAttribute("data-idx"));
          if (act === "rotL") pagesState[idx].rotateDeg = (pagesState[idx].rotateDeg + 270) % 360;
          else if (act === "rotR") pagesState[idx].rotateDeg = (pagesState[idx].rotateDeg + 90) % 360;
          else if (act === "up" && idx > 0) [pagesState[idx - 1], pagesState[idx]] = [pagesState[idx], pagesState[idx - 1]];
          else if (act === "down" && idx < pagesState.length - 1) [pagesState[idx], pagesState[idx + 1]] = [pagesState[idx + 1], pagesState[idx]];
          else if (act === "del" && pagesState.length > 1) pagesState.splice(idx, 1);
          renderOrganizerGrid();
        });
      });

      if (dlBtn) dlBtn.disabled = false;
    }

    document.querySelectorAll("[data-org-all]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!pagesState.length) return;
        const mode = btn.getAttribute("data-org-all");
        const delta = mode === "ccw" ? 270 : (mode === "180" ? 180 : 90);
        pagesState.forEach((p) => { p.rotateDeg = (p.rotateDeg + delta) % 360; });
        renderOrganizerGrid();
      });
    });

    async function handleFile(file) {
      if (!file) return;
      const bytes = new Uint8Array(await file.arrayBuffer());
      const base = file.name.replace(/\.pdf$/i, "") || "organized";
      if (queueList) queueList.innerHTML = `<div class="sc-file-chip"><span>📄 ${esc(file.name)} (${formatBytes(file.size)})</span></div>`;
      await loadPdfDocument(bytes, base);
    }

    if (fileInput) fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));
    if (dropzone) {
      dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("drag-over"); });
      dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("drag-over");
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
    }

    if (sampleBtn) {
      sampleBtn.addEventListener("click", async () => {
        try {
          const bytes = await buildSamplePdfBytes(4, "JapiKit Organizer");
          if (queueList) queueList.innerHTML = `<div class="sc-file-chip"><span>📄 japikit-organizer-sample.pdf (4 pages)</span></div>`;
          await loadPdfDocument(bytes, "japikit-organizer-sample");
          showToast("Sample 4-page PDF loaded!");
        } catch (err) {
          showToast(err.message || "Could not create sample PDF.");
        }
      });
    }

    if (dlBtn) {
      dlBtn.addEventListener("click", async () => {
        if (!pdfBytes || !pagesState.length) return;
        try {
          const PDFLib = await ensurePdfLib();
          const src = await PDFLib.PDFDocument.load(pdfBytes, { ignoreEncryption: true });
          const out = await PDFLib.PDFDocument.create();
          const font = await out.embedFont(PDFLib.StandardFonts.Helvetica);
          const style = stampSel ? stampSel.value : "none";
          const pos = posSel ? posSel.value : "center";

          const copied = await out.copyPages(src, pagesState.map((p) => p.origIndex));
          copied.forEach((page, i) => {
            const state = pagesState[i];
            if (state.rotateDeg) {
              const cur = page.getRotation().angle || 0;
              page.setRotation(PDFLib.degrees((cur + state.rotateDeg) % 360));
            }
            out.addPage(page);
            if (style !== "none") {
              const label = style === "pageOf" ? `Page ${i + 1} of ${copied.length}` : `${i + 1} / ${copied.length}`;
              const { width } = page.getSize();
              const textWidth = font.widthOfTextAtSize(label, 10);
              const x = pos === "right" ? Math.max(24, width - textWidth - 32) : (width - textWidth) / 2;
              page.drawText(label, { x, y: 20, size: 10, font, color: PDFLib.rgb(0.25, 0.3, 0.25) });
            }
          });

          const saved = await out.save();
          triggerDownload(new Blob([saved], { type: "application/pdf" }), `${fileName}-organized.pdf`);
          showToast("Downloaded updated PDF!");
        } catch (err) {
          showToast(err.message || "Export failed.");
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        pdfBytes = null;
        pagesState.forEach((p) => URL.revokeObjectURL(p.thumbUrl));
        pagesState = [];
        if (fileInput) fileInput.value = "";
        if (queueList) queueList.innerHTML = "";
        renderEmptyStage(card);
      });
    }

    renderEmptyStage(card);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (TOOL_ID === "pdf-to-jpg-converter") initPdfToJpg();
    else if (TOOL_ID === "exam-photo-signature-resizer") initExamResizer();
    else if (TOOL_ID === "pdf-page-organizer") initPdfOrganizer();
  });
})();
