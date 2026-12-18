/* ==========================================================================
   JapiKit Client-Side Engine:
   1) name-date-on-photo (HTML5 Canvas + Name/DOP strip + target KB binary search)
   2) signature-background-cleaner (Brightness/threshold + contrast + trim PNG)
   3) id-card-a4-print (Real 85.6x53.98mm ISO ID-1 side-by-side A4 PDF + watermark)
   100% Client-Side • Zero Server Uploads
   ========================================================================== */
(function () {
  "use strict";

  const TOOL_ID = window.SC_TOOL_ID || "";
  if (!TOOL_ID) return;

  function showToast(msg) {
    const el = document.getElementById("toolToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function triggerDownload(blob, filename, shareContainer, toolLabel) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (window.SC_UX && typeof window.SC_UX.showWhatsAppShare === "function" && shareContainer) {
      window.SC_UX.showWhatsAppShare(shareContainer, toolLabel);
    }
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Could not decode image file."));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to export canvas."));
      }, mime, quality);
    });
  }

  async function compressCanvasToTargetKb(canvas, targetKb) {
    if (!targetKb || targetKb <= 0) {
      return canvasToBlob(canvas, "image/jpeg", 0.92);
    }
    const targetBytes = targetKb * 1024;
    let lo = 0.08;
    let hi = 0.96;
    let best = await canvasToBlob(canvas, "image/jpeg", 0.85);
    if (best.size <= targetBytes) return best;

    for (let i = 0; i < 9; i++) {
      const mid = (lo + hi) / 2;
      const b = await canvasToBlob(canvas, "image/jpeg", mid);
      if (b.size <= targetBytes) {
        best = b;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    if (best.size > targetBytes) {
      best = await canvasToBlob(canvas, "image/jpeg", 0.08);
    }
    return best;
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
    throw new Error("Could not load PDF engine offline/CDN.");
  }

  function getContrastColor(hex) {
    const clean = String(hex || "#ffffff").replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16) || 255;
    const g = parseInt(clean.slice(2, 4), 16) || 255;
    const b = parseInt(clean.slice(4, 6), 16) || 255;
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 140 ? "#0f172a" : "#ffffff";
  }

  /* ------------------------------------------------------------------------
     TOOL 1: NAME & DATE ON PHOTO (/name-date-on-photo/)
     ------------------------------------------------------------------------ */
  function initNameDateOnPhoto() {
    const fileInput = document.getElementById("ndFileInput");
    const dropZone = document.getElementById("ndDropZone");
    const nameInput = document.getElementById("ndNameInput");
    const dateInput = document.getElementById("ndDateInput");
    const dopPrefix = document.getElementById("ndDopPrefix");
    const stripHeight = document.getElementById("ndStripHeight");
    const fontSize = document.getElementById("ndFontSize");
    const bgColor = document.getElementById("ndBgColor");
    const targetKbSel = document.getElementById("ndTargetKb");
    const canvas = document.getElementById("ndCanvas");
    const statsEl = document.getElementById("ndStats");
    const downloadBtn = document.getElementById("ndDownloadBtn");
    const shareWrap = document.getElementById("ndShareWrap");

    let loadedImg = null;
    let lastBlob = null;

    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    function formatDob(iso) {
      if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "";
      const [y, m, d] = iso.split("-");
      return `${d}-${m}-${y}`;
    }

    async function render() {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const w = loadedImg ? loadedImg.naturalWidth : 413;
      const h = loadedImg ? loadedImg.naturalHeight : 531;
      canvas.width = w;
      canvas.height = h;

      if (loadedImg) {
        ctx.drawImage(loadedImg, 0, 0, w, h);
      } else {
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#475569";
        ctx.font = "600 18px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Upload Passport / Exam Photo", w / 2, h / 2 - 10);
        ctx.font = "400 13px Inter, sans-serif";
        ctx.fillText("100% Local HTML5 Canvas", w / 2, h / 2 + 16);
      }

      const pct = Number(stripHeight ? stripHeight.value : 18) / 100;
      const stripH = Math.max(28, Math.round(h * pct));
      const stripY = h - stripH;
      const fill = bgColor ? bgColor.value : "#ffffff";

      ctx.fillStyle = fill;
      ctx.fillRect(0, stripY, w, stripH);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = Math.max(1, Math.round(h * 0.003));
      ctx.beginPath();
      ctx.moveTo(0, stripY);
      ctx.lineTo(w, stripY);
      ctx.stroke();

      const nameTxt = (nameInput ? nameInput.value : "").trim().toUpperCase() || "YOUR FULL NAME";
      const rawDate = formatDob(dateInput ? dateInput.value : "");
      const dateTxt = rawDate ? ((dopPrefix && dopPrefix.checked ? "DOP: " : "") + rawDate) : "";

      const baseFont = Number(fontSize ? fontSize.value : 0);
      const px = baseFont > 0 ? Math.round((baseFont / 413) * w) : Math.max(12, Math.round(stripH * 0.34));
      ctx.fillStyle = getContrastColor(fill);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${px}px Arial, Helvetica, sans-serif`;

      if (dateTxt) {
        ctx.fillText(nameTxt, w / 2, stripY + stripH * 0.34, w - 16);
        ctx.font = `700 ${Math.max(10, Math.round(px * 0.92))}px Arial, Helvetica, sans-serif`;
        ctx.fillText(dateTxt, w / 2, stripY + stripH * 0.72, w - 16);
      } else {
        ctx.fillText(nameTxt, w / 2, stripY + stripH / 2, w - 16);
      }

      const kb = Number(targetKbSel ? targetKbSel.value : 0);
      lastBlob = await compressCanvasToTargetKb(canvas, kb);
      if (statsEl) {
        statsEl.textContent = `${w}×${h}px • ${(lastBlob.size / 1024).toFixed(1)} KB`;
      }
    }

    async function handleFile(file) {
      if (!file || !file.type.startsWith("image/")) {
        showToast("Please select a valid JPG or PNG photo.");
        return;
      }
      loadedImg = await loadImageFromFile(file);
      await render();
      showToast("Photo loaded locally in browser.");
    }

    if (fileInput) {
      fileInput.addEventListener("change", (e) => e.target.files[0] && handleFile(e.target.files[0]));
    }
    if (dropZone) {
      dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("is-dragover"); });
      dropZone.addEventListener("dragleave", () => dropZone.classList.remove("is-dragover"));
      dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("is-dragover");
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
    }

    [nameInput, dateInput, dopPrefix, stripHeight, fontSize, bgColor, targetKbSel].forEach((el) => {
      if (el) el.addEventListener("input", render);
      if (el) el.addEventListener("change", render);
    });

    if (downloadBtn) {
      downloadBtn.addEventListener("click", async () => {
        if (!loadedImg) {
          showToast("Upload a photo first.");
          return;
        }
        await render();
        const safeName = ((nameInput && nameInput.value) || "photo").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "photo";
        triggerDownload(lastBlob, `${safeName}-name-date.jpg`, shareWrap, "Name & Date on Photo");
        showToast("Downloaded JPG with Name & Date!");
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     TOOL 2: SIGNATURE BACKGROUND CLEANER (/signature-background-cleaner/)
     ------------------------------------------------------------------------ */
  function initSignatureCleaner() {
    const fileInput = document.getElementById("sigFileInput");
    const dropZone = document.getElementById("sigDropZone");
    const thresholdEl = document.getElementById("sigThreshold");
    const contrastEl = document.getElementById("sigContrast");
    const bgModeEl = document.getElementById("sigBgMode");
    const inkColorEl = document.getElementById("sigInkColor");
    const autoCropEl = document.getElementById("sigAutoCrop");
    const canvas = document.getElementById("sigCanvas");
    const statsEl = document.getElementById("sigStats");
    const downloadBtn = document.getElementById("sigDownloadBtn");
    const shareWrap = document.getElementById("sigShareWrap");

    let loadedImg = null;
    let lastBlob = null;

    async function render() {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!loadedImg) {
        canvas.width = 520;
        canvas.height = 200;
        ctx.clearRect(0, 0, 520, 200);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, 520, 200);
        ctx.fillStyle = "#475569";
        ctx.font = "600 16px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Upload Scanned Signature Photo", 260, 92);
        ctx.font = "400 13px Inter, sans-serif";
        ctx.fillText("Converts dim paper into crisp white or transparent PNG", 260, 118);
        return;
      }

      const off = document.createElement("canvas");
      const w = loadedImg.naturalWidth;
      const h = loadedImg.naturalHeight;
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.drawImage(loadedImg, 0, 0, w, h);

      const imgData = octx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const threshold = Number(thresholdEl ? thresholdEl.value : 185);
      const contrastBoost = Number(contrastEl ? contrastEl.value : 45) / 100;
      const transparent = !bgModeEl || bgModeEl.value === "transparent";
      const inkMode = inkColorEl ? inkColorEl.value : "original";

      let minX = w, minY = h, maxX = -1, maxY = -1;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum >= threshold) {
          if (transparent) {
            data[i + 3] = 0;
          } else {
            data[i] = 255;
            data[i + 1] = 255;
            data[i + 2] = 255;
            data[i + 3] = 255;
          }
        } else {
          const factor = Math.max(0.15, 1 - contrastBoost);
          if (inkMode === "black") {
            data[i] = Math.round(lum * 0.25 * factor);
            data[i + 1] = Math.round(lum * 0.25 * factor);
            data[i + 2] = Math.round(lum * 0.25 * factor);
          } else if (inkMode === "blue") {
            data[i] = Math.round(lum * 0.15 * factor);
            data[i + 1] = Math.round(lum * 0.32 * factor);
            data[i + 2] = Math.min(255, Math.round(130 + lum * 0.3));
          } else {
            data[i] = Math.round(r * factor);
            data[i + 1] = Math.round(g * factor);
            data[i + 2] = Math.round(b * factor);
          }
          data[i + 3] = 255;

          const pxIdx = i / 4;
          const x = pxIdx % w;
          const y = Math.floor(pxIdx / w);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      octx.putImageData(imgData, 0, 0);

      let sx = 0, sy = 0, sw = w, sh = h;
      if (autoCropEl && autoCropEl.checked && maxX >= minX && maxY >= minY) {
        const pad = 16;
        sx = Math.max(0, minX - pad);
        sy = Math.max(0, minY - pad);
        sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
        sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);
      }

      canvas.width = sw;
      canvas.height = sh;
      ctx.clearRect(0, 0, sw, sh);
      if (!transparent) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, sw, sh);
      }
      ctx.drawImage(off, sx, sy, sw, sh, 0, 0, sw, sh);

      lastBlob = await canvasToBlob(canvas, "image/png");
      if (statsEl) {
        statsEl.textContent = `${sw}×${sh}px • ${(lastBlob.size / 1024).toFixed(1)} KB • ${transparent ? "Transparent PNG" : "White PNG"}`;
      }
    }

    async function handleFile(file) {
      if (!file || !file.type.startsWith("image/")) {
        showToast("Please upload a signature image (JPG, PNG, WebP).");
        return;
      }
      loadedImg = await loadImageFromFile(file);
      await render();
      showToast("Signature cleaned locally in browser.");
    }

    if (fileInput) {
      fileInput.addEventListener("change", (e) => e.target.files[0] && handleFile(e.target.files[0]));
    }
    if (dropZone) {
      dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("is-dragover"); });
      dropZone.addEventListener("dragleave", () => dropZone.classList.remove("is-dragover"));
      dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("is-dragover");
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
    }

    [thresholdEl, contrastEl, bgModeEl, inkColorEl, autoCropEl].forEach((el) => {
      if (el) el.addEventListener("input", render);
      if (el) el.addEventListener("change", render);
    });

    if (downloadBtn) {
      downloadBtn.addEventListener("click", async () => {
        if (!loadedImg) {
          showToast("Upload a signature image first.");
          return;
        }
        await render();
        triggerDownload(lastBlob, "clean-signature.png", shareWrap, "Signature Background Cleaner");
        showToast("Downloaded clean signature PNG!");
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     TOOL 3: ID CARD A4 PRINT SHEET (/id-card-a4-print/)
     ISO/IEC 7810 ID-1 real card size: 85.60mm x 53.98mm on A4 (210x297mm)
     ------------------------------------------------------------------------ */
  function initIdCardA4Print() {
    const frontInput = document.getElementById("idFrontInput");
    const backInput = document.getElementById("idBackInput");
    const layoutEl = document.getElementById("idLayout");
    const wmEnableEl = document.getElementById("idWmEnable");
    const wmTextEl = document.getElementById("idWmText");
    const cutGuidesEl = document.getElementById("idCutGuides");
    const canvas = document.getElementById("idCanvas");
    const statsEl = document.getElementById("idStats");
    const downloadBtn = document.getElementById("idDownloadPdfBtn");
    const shareWrap = document.getElementById("idShareWrap");

    let frontImg = null;
    let backImg = null;

    // A4 preview scale: 4 px/mm -> 840 x 1188 px
    const PX_PER_MM = 4;
    const A4_W_MM = 210;
    const A4_H_MM = 297;
    const CARD_W_MM = 85.6;
    const CARD_H_MM = 53.98;

    function getCardPositions() {
      const mode = layoutEl ? layoutEl.value : "side-by-side";
      if (mode === "stacked") {
        const x = (A4_W_MM - CARD_W_MM) / 2;
        return [
          { x, y: 40, w: CARD_W_MM, h: CARD_H_MM, label: "FRONT" },
          { x, y: 40 + CARD_H_MM + 16, w: CARD_W_MM, h: CARD_H_MM, label: "BACK" }
        ];
      }
      const gap = 12;
      const totalW = CARD_W_MM * 2 + gap;
      const startX = (A4_W_MM - totalW) / 2;
      return [
        { x: startX, y: 42, w: CARD_W_MM, h: CARD_H_MM, label: "FRONT" },
        { x: startX + CARD_W_MM + gap, y: 42, w: CARD_W_MM, h: CARD_H_MM, label: "BACK" }
      ];
    }

    function drawCardToCanvas(ctx, img, pos) {
      const x = pos.x * PX_PER_MM;
      const y = pos.y * PX_PER_MM;
      const w = pos.w * PX_PER_MM;
      const h = pos.h * PX_PER_MM;

      if (img) {
        ctx.drawImage(img, x, y, w, h);
      } else {
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = "#64748b";
        ctx.font = "600 16px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`Upload ${pos.label} Side`, x + w / 2, y + h / 2);
      }

      if (!cutGuidesEl || cutGuidesEl.checked) {
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);
      }

      if (wmEnableEl && wmEnableEl.checked) {
        const wmTxt = (wmTextEl ? wmTextEl.value : "").trim() || "For KYC verification only";
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(-Math.PI / 7);
        ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
        ctx.font = "700 18px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(wmTxt, 0, 0, w * 0.9);
        ctx.restore();
      }
    }

    function render() {
      if (!canvas) return;
      canvas.width = A4_W_MM * PX_PER_MM;
      canvas.height = A4_H_MM * PX_PER_MM;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const positions = getCardPositions();
      drawCardToCanvas(ctx, frontImg, positions[0]);
      drawCardToCanvas(ctx, backImg, positions[1]);

      if (statsEl) {
        statsEl.textContent = `A4 (210×297mm) • Card Size: 85.6×53.98mm`;
      }
    }

    async function loadSide(file, side) {
      if (!file || !file.type.startsWith("image/")) {
        showToast("Please upload a valid image (JPG/PNG).");
        return;
      }
      const img = await loadImageFromFile(file);
      if (side === "front") frontImg = img;
      else backImg = img;
      render();
      showToast(`${side === "front" ? "Front" : "Back"} card loaded locally.`);
    }

    if (frontInput) frontInput.addEventListener("change", (e) => e.target.files[0] && loadSide(e.target.files[0], "front"));
    if (backInput) backInput.addEventListener("change", (e) => e.target.files[0] && loadSide(e.target.files[0], "back"));
    [layoutEl, wmEnableEl, wmTextEl, cutGuidesEl].forEach((el) => {
      if (el) el.addEventListener("input", render);
      if (el) el.addEventListener("change", render);
    });

    if (downloadBtn) {
      downloadBtn.addEventListener("click", async () => {
        if (!frontImg && !backImg) {
          showToast("Upload at least one card side first.");
          return;
        }
        downloadBtn.disabled = true;
        downloadBtn.textContent = "Generating A4 PDF...";
        try {
          const PDFLib = await ensurePdfLib();
          const doc = await PDFLib.PDFDocument.create();
          const MM_TO_PT = 72 / 25.4;
          const page = doc.addPage([A4_W_MM * MM_TO_PT, A4_H_MM * MM_TO_PT]);
          const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
          const positions = getCardPositions();

          async function embedCard(img, pos) {
            if (!img) return;
            const c = document.createElement("canvas");
            c.width = Math.round(CARD_W_MM * 11.811); // ~300 DPI
            c.height = Math.round(CARD_H_MM * 11.811);
            const cctx = c.getContext("2d");
            cctx.drawImage(img, 0, 0, c.width, c.height);
            const jpgBlob = await canvasToBlob(c, "image/jpeg", 0.94);
            const bytes = await jpgBlob.arrayBuffer();
            const pdfImg = await doc.embedJpg(bytes);

            const xPt = pos.x * MM_TO_PT;
            const yPt = (A4_H_MM - pos.y - pos.h) * MM_TO_PT;
            const wPt = pos.w * MM_TO_PT;
            const hPt = pos.h * MM_TO_PT;

            page.drawImage(pdfImg, { x: xPt, y: yPt, width: wPt, height: hPt });

            if (!cutGuidesEl || cutGuidesEl.checked) {
              page.drawRectangle({
                x: xPt,
                y: yPt,
                width: wPt,
                height: hPt,
                borderWidth: 0.75,
                borderColor: PDFLib.rgb(0.58, 0.64, 0.72)
              });
            }

            if (wmEnableEl && wmEnableEl.checked) {
              const wmTxt = (wmTextEl ? wmTextEl.value : "").trim() || "For KYC verification only";
              page.drawText(wmTxt, {
                x: xPt + wPt * 0.14,
                y: yPt + hPt * 0.34,
                size: 13,
                font,
                color: PDFLib.rgb(0.06, 0.09, 0.16),
                opacity: 0.32,
                rotate: PDFLib.degrees(22)
              });
            }
          }

          await embedCard(frontImg, positions[0]);
          await embedCard(backImg, positions[1]);

          const pdfBytes = await doc.save();
          const pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });
          triggerDownload(pdfBlob, "id-card-a4-print.pdf", shareWrap, "ID Card A4 Print Sheet");
          showToast("Downloaded A4 Print PDF!");
        } catch (err) {
          showToast(err.message || "PDF export failed.");
        } finally {
          downloadBtn.disabled = false;
          downloadBtn.textContent = "⬇ Download A4 Print PDF";
        }
      });
    }

    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (TOOL_ID === "name-date-on-photo") initNameDateOnPhoto();
    else if (TOOL_ID === "signature-background-cleaner") initSignatureCleaner();
    else if (TOOL_ID === "id-card-a4-print") initIdCardA4Print();
  });
})();
