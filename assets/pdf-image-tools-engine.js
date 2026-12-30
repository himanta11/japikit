/* ==========================================================================
   JapiKit Phase 3A — 9 Client-Side PDF & Image Tools Engine
   100% In-Browser Processing (No Uploads, No Login), 5-Language i18n, Pro Unlock
   ========================================================================== */
(function () {
  "use strict";

  const TOOL_ID = window.SC_TOOL_ID || "";
  if (!TOOL_ID) return;

  const PRO_KEY_STORAGE = "japikit_pro_unlocked";
  const VALID_PRO_KEYS = ["SCOPEPRO2026", "SCOPE-PRO-2026", "JAPIKITPRO", "JAPIKITPRO2026", "JAPIKIT-PRO-2026"];
  const FREE_BATCH_LIMIT = 3;
  const PRO_BATCH_LIMIT = 25;
  const AGENCY_BATCH_LIMIT = 50;
  function isAgencyUnlocked() {
    return Boolean(window.SC_PRO_MGR && typeof window.SC_PRO_MGR.isAgency === "function" && window.SC_PRO_MGR.isAgency());
  }
  const HAS_TARGET_PRESETS = ["image-compressor", "image-resizer", "passport-photo-maker", "pdf-compressor"].includes(TOOL_ID);
  const IS_BATCH_TOOL = ["jpg-to-pdf-converter", "pdf-merger", "image-compressor", "image-resizer", "png-to-jpg-converter", "image-to-jpg-converter"].includes(TOOL_ID);

  let activeTargetPreset = String(window.SC_DEFAULT_TARGET_PRESET || "off"); // off | 20 | 50 | 100 | 200 | 300dpi
  function isPresetFree(presetVal) {
    if (!presetVal || presetVal === "off") return true;
    if (TOOL_ID === "pdf-compressor") return presetVal === "100" || presetVal === "200";
    return presetVal === "50";
  }
  let lastFreeFallbackBlob = null;
  let lastFreeFallbackName = "";
  let renderSeq = 0;

  const PI_I18N = {
    en: {
      btnProcess: "⚡ Update Preview",
      btnDownload: "⬇ Download",
      btnReset: "↺ Reset",
      lblBefore: "Before (Original)",
      lblAfter: "After (Processed)",
      toastReset: "↺ Reset to defaults",
      toastSample: "✓ Loaded browser-generated sample file!",
      secInstructions: "How to Use This Tool",
      secFaq: "Frequently Asked Questions",
      secRelated: "Related PDF & Image Tools",
      proUnlock: "✦ Activate Pro",
      proActive: "✓ Pro Active",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      privacyBadge: "🔒 100% Local Browser Processing — Files Never Leave Your Device",
      footerNote: "Processed Locally in Browser • JapiKit"
    },
    hi: {
      btnProcess: "⚡ प्रीव्यू अपडेट करें",
      btnDownload: "⬇ डाउनलोड करें",
      btnReset: "↺ रीसेट",
      lblBefore: "पहले (मूल फ़ाइल)",
      lblAfter: "बाद में (प्रोसेस्ड)",
      toastReset: "↺ डिफ़ॉल्ट पर रीसेट हो गया",
      toastSample: "✓ सैंपल फ़ाइल लोड हो गई!",
      secInstructions: "इस टूल का उपयोग कैसे करें",
      secFaq: "अक्सर पूछे जाने वाले प्रश्न",
      secRelated: "संबंधित PDF और इमेज टूल्स",
      proUnlock: "✦ Pro अनलॉक करें",
      proActive: "✓ Pro सक्रिय",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      privacyBadge: "🔒 100% ब्राउज़र में प्रोसेसिंग — फ़ाइलें कभी अपलोड नहीं होतीं",
      footerNote: "ब्राउज़र में सुरक्षित प्रोसेसिंग • JapiKit"
    },
    es: {
      btnProcess: "⚡ Actualizar",
      btnDownload: "⬇ Descargar",
      btnReset: "↺ Reiniciar",
      lblBefore: "Antes (Original)",
      lblAfter: "Después (Procesado)",
      toastReset: "↺ Restablecido",
      toastSample: "✓ ¡Archivo de muestra cargado!",
      secInstructions: "Cómo usar esta herramienta",
      secFaq: "Preguntas Frecuentes",
      secRelated: "Herramientas PDF e Imagen Relacionadas",
      proUnlock: "✦ Activar Pro",
      proActive: "✓ Pro Activo",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      privacyBadge: "🔒 Procesamiento 100% Local — Tus archivos no se suben a ningún servidor",
      footerNote: "Procesado localmente en el navegador • JapiKit"
    },
    fr: {
      btnProcess: "⚡ Actualiser",
      btnDownload: "⬇ Télécharger",
      btnReset: "↺ Réinitialiser",
      lblBefore: "Avant (Original)",
      lblAfter: "Après (Traité)",
      toastReset: "↺ Réinitialisé",
      toastSample: "✓ Fichier d'exemple chargé !",
      secInstructions: "Comment utiliser cet outil",
      secFaq: "Questions Fréquentes",
      secRelated: "Outils PDF et Image Associés",
      proUnlock: "✦ Activer Pro",
      proActive: "✓ Pro Actif",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      privacyBadge: "🔒 Traitement 100% local — Aucun fichier envoyé sur un serveur",
      footerNote: "Traité localement dans le navigateur • JapiKit"
    },
    de: {
      btnProcess: "⚡ Aktualisieren",
      btnDownload: "⬇ Herunterladen",
      btnReset: "↺ Zurücksetzen",
      lblBefore: "Vorher (Original)",
      lblAfter: "Nachher (Verarbeitet)",
      toastReset: "↺ Zurückgesetzt",
      toastSample: "✓ Beispieldatei geladen!",
      secInstructions: "Anleitung für dieses Tool",
      secFaq: "Häufig gestellte Fragen",
      secRelated: "Verwandte PDF- & Bild-Tools",
      proUnlock: "✦ Pro aktivieren",
      proActive: "✓ Pro Aktiv",
      proMobile: "✦ Pro",
      proMobileActive: "✓ Pro",
      privacyBadge: "🔒 100% lokale Browser-Verarbeitung — Kein Server-Upload",
      footerNote: "Lokal im Browser verarbeitet • JapiKit"
    }
  };

  let currentLang = "en";
  let uploadedFiles = []; // Array of { name, size, type, dataUrl, arrayBuffer, img, pageCount }
  let activeOutputBlob = null;
  let activeOutputName = "japikit-output";
  let activePreviewUrl = "";

  // ==================== UTILITIES ====================
  function tDict() {
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.resolveDict === "function") {
      return window.SC_I18N_14.resolveDict(PI_I18N, currentLang, "pdfImage");
    }
    return PI_I18N[currentLang] || PI_I18N.en;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function valOf(id, fb = "") { const e = document.getElementById(id); return e ? e.value : fb; }
  function num(v, fb = 0) { const n = parseFloat(v); return Number.isFinite(n) ? n : fb; }
  function checkedOf(id) { const e = document.getElementById(id); return !!(e && e.checked); }

  function fmtBytes(bytes) {
    const b = Math.max(0, Number(bytes) || 0);
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function showToast(msg) {
    const el = document.getElementById("toolToast");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ""; }, 3200);
  }
  window.showToast = showToast;

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function dataUrlToUint8Array(dataUrl) {
    const bin = atob(dataUrl.split(",")[1]);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function loadImageFromDataUrl(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = dataUrl;
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsArrayBuffer(file);
    });
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) return resolve(blob);
        const du = canvas.toDataURL(mime, quality);
        resolve(new Blob([dataUrlToUint8Array(du)], { type: mime }));
      }, mime, quality);
    });
  }

  // Inject genuine 300 DPI JFIF APP0 density metadata into JPEG blobs
  async function patchJpegDpi(blob, dpi = 300) {
    try {
      const buf = new Uint8Array(await blob.arrayBuffer());
      // Find JFIF APP0 header (FF E0 .. 4A 46 49 46 00)
      if (buf.length > 20 && buf[0] === 0xff && buf[1] === 0xd8) {
        if (buf[2] === 0xff && buf[3] === 0xe0 && buf[6] === 0x4a && buf[7] === 0x46 && buf[8] === 0x49 && buf[9] === 0x46) {
          buf[13] = 1; // units: dots per inch
          buf[14] = (dpi >> 8) & 0xff;
          buf[15] = dpi & 0xff;
          buf[16] = (dpi >> 8) & 0xff;
          buf[17] = dpi & 0xff;
          return new Blob([buf], { type: "image/jpeg" });
        }
        // Insert JFIF APP0 segment right after SOI
        const app0 = new Uint8Array([
          0xff, 0xe0, 0x00, 0x10,
          0x4a, 0x46, 0x49, 0x46, 0x00,
          0x01, 0x01, 0x01,
          (dpi >> 8) & 0xff, dpi & 0xff,
          (dpi >> 8) & 0xff, dpi & 0xff,
          0x00, 0x00
        ]);
        const out = new Uint8Array(buf.length + app0.length);
        out.set(buf.slice(0, 2), 0);
        out.set(app0, 2);
        out.set(buf.slice(2), 2 + app0.length);
        return new Blob([out], { type: "image/jpeg" });
      }
    } catch {}
    return blob;
  }

  // Iterative binary-search quality + gentle downscale to hit exact Target KB
  async function compressCanvasToTargetKB(srcCanvas, mime, targetKB) {
    const targetBytes = Math.max(8, targetKB) * 1024;
    const outMime = mime === "image/webp" ? "image/webp" : "image/jpeg";
    let workCanvas = srcCanvas;
    let bestBlob = await canvasToBlob(workCanvas, outMime, 0.85);
    if (bestBlob.size <= targetBytes) return { blob: bestBlob, quality: 0.85, width: workCanvas.width, height: workCanvas.height };

    for (let scaleAttempt = 0; scaleAttempt < 5; scaleAttempt++) {
      let lo = 0.08, hi = 0.92;
      let candidate = null;
      let candidateQ = 0.5;
      for (let step = 0; step < 7; step++) {
        const mid = (lo + hi) / 2;
        const b = await canvasToBlob(workCanvas, outMime, mid);
        if (b.size <= targetBytes) {
          candidate = b;
          candidateQ = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }
      if (candidate) {
        return { blob: candidate, quality: candidateQ, width: workCanvas.width, height: workCanvas.height };
      }
      // Still slightly larger than targetBytes even at q=0.08 — gently scale dimensions by 0.78×
      const nextW = Math.max(120, Math.round(workCanvas.width * 0.78));
      const nextH = Math.max(120, Math.round(workCanvas.height * 0.78));
      const sc = document.createElement("canvas");
      sc.width = nextW;
      sc.height = nextH;
      const sctx = sc.getContext("2d");
      sctx.fillStyle = "#ffffff";
      sctx.fillRect(0, 0, nextW, nextH);
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(workCanvas, 0, 0, nextW, nextH);
      workCanvas = sc;
      bestBlob = await canvasToBlob(workCanvas, outMime, 0.35);
      if (bestBlob.size <= targetBytes) {
        return { blob: bestBlob, quality: 0.35, width: nextW, height: nextH };
      }
    }
    return { blob: bestBlob, quality: 0.15, width: workCanvas.width, height: workCanvas.height };
  }

  // ==================== PURE-JS FALLBACK JPEG-TO-PDF BUILDER ====================
  // Guarantees working PDF binary even if external CDN is offline
  function buildSimpleJpegPdfFallback(jpegItems, orientation, marginPt) {
    const enc = new TextEncoder();
    const parts = [];
    const offsets = [];
    let byteLen = 0;
    function pushBytes(u8) { parts.push(u8); byteLen += u8.length; }
    function pushStr(str) { pushBytes(enc.encode(str)); }

    pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    const n = jpegItems.length;
    // Object 1: Catalog, Object 2: Pages
    // Per page i (0..n-1): Page = 3 + i*3, XObj = 4 + i*3, Content = 5 + i*3
    const kids = [];
    for (let i = 0; i < n; i++) kids.push(`${3 + i * 3} 0 R`);

    offsets.push(byteLen);
    pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    offsets.push(byteLen);
    pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${n} >>\nendobj\n`);

    for (let i = 0; i < n; i++) {
      const it = jpegItems[i];
      const pageW = orientation === "landscape" ? 842 : 595;
      const pageH = orientation === "landscape" ? 595 : 842;
      const availW = Math.max(40, pageW - marginPt * 2);
      const availH = Math.max(40, pageH - marginPt * 2);
      const scale = Math.min(availW / it.w, availH / it.h);
      const drawW = it.w * scale;
      const drawH = it.h * scale;
      const x = (pageW - drawW) / 2;
      const y = (pageH - drawH) / 2;

      const pageObj = 3 + i * 3;
      const imgObj = 4 + i * 3;
      const cntObj = 5 + i * 3;

      offsets.push(byteLen);
      pushStr(`${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${cntObj} 0 R >>\nendobj\n`);

      offsets.push(byteLen);
      pushStr(`${imgObj} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${it.w} /Height ${it.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${it.bytes.length} >>\nstream\n`);
      pushBytes(it.bytes);
      pushStr("\nendstream\nendobj\n");

      const streamStr = `q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
      offsets.push(byteLen);
      pushStr(`${cntObj} 0 obj\n<< /Length ${streamStr.length} >>\nstream\n${streamStr}\nendstream\nendobj\n`);
    }

    const xrefPos = byteLen;
    pushStr(`xref\n0 ${offsets.length + 1}\n0000000000 65535 f \n`);
    for (const off of offsets) {
      pushStr(String(off).padStart(10, "0") + " 00000 n \n");
    }
    pushStr(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  }

  // ==================== SAMPLE FILE GENERATORS (FOR INSTANT TRYOUT) ====================
  async function createSampleImageFile(label = "JapiKit Sample", bg1 = "#0284c7", bg2 = "#1e3a8a", transparent = false) {
    const c = document.createElement("canvas");
    c.width = 720;
    c.height = 540;
    const ctx = c.getContext("2d");
    if (!transparent) {
      const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
      grad.addColorStop(0, bg1);
      grad.addColorStop(1, bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);
    } else {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = bg1;
      ctx.beginPath();
      ctx.roundRect(70, 60, 580, 420, 40);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.beginPath();
    ctx.arc(360, 210, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(360, 192, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(360, 266, 56, 36, 0, Math.PI, 0, true);
    ctx.fill();
    ctx.font = "bold 32px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, 360, 355);
    ctx.font = "600 18px Inter, sans-serif";
    ctx.fillStyle = "#bae6fd";
    ctx.fillText("720 × 540 • 100% Browser Sample", 360, 392);

    const mime = transparent ? "image/png" : "image/jpeg";
    const ext = transparent ? "png" : "jpg";
    const blob = await canvasToBlob(c, mime, 0.92);
    return new File([blob], `${label.toLowerCase().replace(/\s+/g, "-")}.${ext}`, { type: mime });
  }

  async function ensurePdfLib() {
    if (window.PDFLib && window.PDFLib.PDFDocument) return window.PDFLib;
    const cdns = [
      "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js",
      "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js"
    ];
    for (const src of cdns) {
      try {
        await new Promise((resolve, reject) => {
          const existing = document.querySelector(`script[src="${src}"]`);
          if (existing) {
            if (window.PDFLib && window.PDFLib.PDFDocument) return resolve();
            existing.addEventListener("load", resolve);
            existing.addEventListener("error", reject);
            return;
          }
          const s = document.createElement("script");
          s.src = src;
          s.async = true;
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
        if (window.PDFLib && window.PDFLib.PDFDocument) return window.PDFLib;
      } catch {}
    }
    return null;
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
        await new Promise((resolve, reject) => {
          const existing = document.querySelector(`script[src="${c.lib}"]`);
          if (existing) {
            if (window.pdfjsLib) return resolve();
            existing.addEventListener("load", resolve);
            existing.addEventListener("error", reject);
            return;
          }
          const s = document.createElement("script");
          s.src = c.lib;
          s.async = true;
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = c.worker;
          return window.pdfjsLib;
        }
      } catch {}
    }
    return null;
  }

  async function buildCompressedPdfFromJpegPages(pageJpegs) {
    if (window.PDFLib && window.PDFLib.PDFDocument) {
      const outDoc = await window.PDFLib.PDFDocument.create();
      outDoc.setTitle("");
      outDoc.setAuthor("");
      outDoc.setSubject("");
      outDoc.setKeywords([]);
      outDoc.setProducer("");
      outDoc.setCreator("");
      for (const pj of pageJpegs) {
        const page = outDoc.addPage([pj.ptW, pj.ptH]);
        const embedded = await outDoc.embedJpg(pj.jpgBytes);
        page.drawImage(embedded, { x: 0, y: 0, width: pj.ptW, height: pj.ptH });
      }
      return await outDoc.save({ useObjectStreams: true, addDefaultPage: false, objectsPerTick: 200 });
    }
    const items = pageJpegs.map((pj) => ({ w: pj.pxW, h: pj.pxH, bytes: pj.jpgBytes }));
    const blob = buildSimpleJpegPdfFallback(items, "portrait", 0);
    return new Uint8Array(await blob.arrayBuffer());
  }

  // Render PDF pages via pdf.js, re-encode as JPEG at readable quality/scale, rebuild via pdf-lib
  async function compressPdfRasterizedToTargetKB(arrayBuffer, targetKB, seqCheck, onStatus) {
    const pdfjsLib = await ensurePdfJs();
    if (!pdfjsLib) throw new Error("pdf.js unavailable");
    await ensurePdfLib();

    let pdf;
    try {
      pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer.slice(0)) }).promise;
    } catch {
      pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer.slice(0)), disableWorker: true }).promise;
    }

    const numPages = pdf.numPages || 1;
    const targetBytes = Math.max(10, targetKB) * 1024;
    const containerOverhead = 1400 + numPages * 450;
    const imgBudgetBytes = Math.max(4096, targetBytes - containerOverhead);

    // Readable bounds: long-edge pixel steps & minimum readable JPEG quality (0.28)
    const longEdgeSteps = [1180, 940, 740];
    const minQuality = 0.28;
    const maxQuality = 0.85;
    let bestAttempt = null;

    async function encodeCanvasesAtQuality(renderedPages, q) {
      const encoded = [];
      let totalJpgBytes = 0;
      for (const rp of renderedPages) {
        const blob = await canvasToBlob(rp.canvas, "image/jpeg", q);
        const jpgBytes = new Uint8Array(await blob.arrayBuffer());
        totalJpgBytes += jpgBytes.length;
        encoded.push({ ptW: rp.ptW, ptH: rp.ptH, pxW: rp.canvas.width, pxH: rp.canvas.height, jpgBytes });
      }
      return { encoded, totalJpgBytes };
    }

    for (let sIdx = 0; sIdx < longEdgeSteps.length; sIdx++) {
      if (seqCheck && !seqCheck()) return null;
      const targetLongEdge = longEdgeSteps[sIdx];
      if (onStatus) onStatus(`Rendering ${numPages} page${numPages > 1 ? "s" : ""} (~${targetLongEdge}px)...`);

      const renderedPages = [];
      for (let p = 1; p <= numPages; p++) {
        if (seqCheck && !seqCheck()) return null;
        const page = await pdf.getPage(p);
        const vp1 = page.getViewport({ scale: 1 });
        const ptW = Math.max(1, vp1.width);
        const ptH = Math.max(1, vp1.height);
        const maxPtSide = Math.max(ptW, ptH);
        const scale = Math.min(2.0, targetLongEdge / maxPtSide);
        const vp = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(vp.width));
        canvas.height = Math.max(1, Math.round(vp.height));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        renderedPages.push({ canvas, ptW, ptH });
      }

      const minEnc = await encodeCanvasesAtQuality(renderedPages, minQuality);
      if (minEnc.totalJpgBytes > imgBudgetBytes && sIdx < longEdgeSteps.length - 1) {
        continue;
      }

      let chosenEnc = minEnc;
      let chosenQ = minQuality;
      if (minEnc.totalJpgBytes <= imgBudgetBytes) {
        let lo = minQuality;
        let hi = maxQuality;
        for (let step = 0; step < 5; step++) {
          if (seqCheck && !seqCheck()) return null;
          const mid = (lo + hi) / 2;
          const trial = await encodeCanvasesAtQuality(renderedPages, mid);
          if (trial.totalJpgBytes <= imgBudgetBytes) {
            chosenEnc = trial;
            chosenQ = mid;
            lo = mid;
          } else {
            hi = mid;
          }
        }
      }

      if (seqCheck && !seqCheck()) return null;
      if (onStatus) onStatus(`Rebuilding compressed PDF...`);
      let pdfBytes = await buildCompressedPdfFromJpegPages(chosenEnc.encoded);

      if (pdfBytes.length > targetBytes && chosenQ > minQuality) {
        const lowerQ = Math.max(minQuality, chosenQ - 0.1);
        const lowerEnc = await encodeCanvasesAtQuality(renderedPages, lowerQ);
        const retryBytes = await buildCompressedPdfFromJpegPages(lowerEnc.encoded);
        if (retryBytes.length < pdfBytes.length) pdfBytes = retryBytes;
      }

      if (!bestAttempt || pdfBytes.length < bestAttempt.bytes.length) {
        bestAttempt = { bytes: pdfBytes, reachedTarget: pdfBytes.length <= targetBytes };
      }

      if (pdfBytes.length <= targetBytes) {
        return { bytes: pdfBytes, rasterized: true, reachedTarget: true };
      }
    }

    return {
      bytes: bestAttempt ? bestAttempt.bytes : new Uint8Array(arrayBuffer),
      rasterized: true,
      reachedTarget: bestAttempt ? bestAttempt.bytes.length <= targetBytes : false
    };
  }

  async function createSamplePdfFile(name, pageTexts) {
    await ensurePdfLib();
    if (window.PDFLib && window.PDFLib.PDFDocument) {
      const pdfDoc = await window.PDFLib.PDFDocument.create();
      pdfDoc.setTitle("JapiKit Sample Document " + " ".repeat(120));
      pdfDoc.setAuthor("JapiKit Local Browser Tool");
      pdfDoc.setSubject("Sample PDF generated locally for testing");
      const font = await pdfDoc.embedFont(window.PDFLib.StandardFonts.HelveticaBold);
      pageTexts.forEach((txt, idx) => {
        const page = pdfDoc.addPage([595, 842]);
        page.drawText(`JapiKit — ${txt}`, { x: 56, y: 740, size: 22, font });
        page.drawText(`Page ${idx + 1} of ${pageTexts.length} • Generated 100% in your browser`, { x: 56, y: 702, size: 13, font });
      });
      const bytes = await pdfDoc.save({ useObjectStreams: false });
      return new File([bytes], name, { type: "application/pdf" });
    }
    // Pure-JS fallback PDF
    const c = document.createElement("canvas");
    c.width = 400; c.height = 520;
    const ctx = c.getContext("2d");
    const items = [];
    for (let i = 0; i < pageTexts.length; i++) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 400, 520);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(0, 0, 400, 70);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText(pageTexts[i], 24, 44);
      const du = c.toDataURL("image/jpeg", 0.85);
      items.push({ w: 400, h: 520, bytes: dataUrlToUint8Array(du) });
    }
    const blob = buildSimpleJpegPdfFallback(items, "portrait", 24);
    return new File([blob], name, { type: "application/pdf" });
  }

  // ==================== PRO STATE & MODAL ====================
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
    showToast("✓ JapiKit Pro unlocked!");
  }

  // ==================== FILE QUEUE & INGESTION ====================
  const IS_PDF_INPUT = ["pdf-merger", "pdf-compressor", "pdf-splitter"].includes(TOOL_ID);
  const IS_MULTI = IS_BATCH_TOOL;
  let lastPdfErrorMsg = "";

  function hasPdfMagicHeader(arrayBuffer) {
    if (!arrayBuffer || arrayBuffer.byteLength < 8) return false;
    const head = new TextDecoder("latin1").decode(new Uint8Array(arrayBuffer.slice(0, 1024)));
    return head.includes("%PDF-");
  }

  async function ingestFiles(fileList) {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    if (!IS_MULTI) uploadedFiles = [];
    lastPdfErrorMsg = "";

    const maxAllowed = AGENCY_BATCH_LIMIT;
    let skipped = 0;
    let rejectedCount = 0;

    for (const file of arr) {
      if (IS_MULTI && uploadedFiles.length >= maxAllowed) {
        skipped++;
        continue;
      }
      if (IS_PDF_INPUT) {
        const ab = await readFileAsArrayBuffer(file);
        if (!hasPdfMagicHeader(ab)) {
          rejectedCount++;
          lastPdfErrorMsg = `Invalid PDF file: "${file.name}" is not a valid PDF document (missing %PDF- header).`;
          continue;
        }
        let pageCount = 0;
        let loadOk = false;
        await ensurePdfLib();
        if (window.PDFLib && window.PDFLib.PDFDocument) {
          try {
            const doc = await window.PDFLib.PDFDocument.load(ab, { ignoreEncryption: true });
            pageCount = doc.getPageCount();
            loadOk = pageCount > 0;
          } catch {
            loadOk = false;
          }
        } else {
          const str = new TextDecoder("latin1").decode(new Uint8Array(ab));
          const m = str.match(/\/Type\s*\/Page\b/g);
          pageCount = m ? m.length : 0;
          loadOk = pageCount > 0;
        }
        if (!loadOk) {
          rejectedCount++;
          lastPdfErrorMsg = `Corrupted or unreadable PDF: "${file.name}" could not be parsed. Please choose a valid .pdf file.`;
          continue;
        }
        uploadedFiles.push({ name: file.name, size: file.size, type: "application/pdf", arrayBuffer: ab, pageCount });
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        const img = await loadImageFromDataUrl(dataUrl);
        uploadedFiles.push({
          name: file.name,
          size: file.size,
          type: file.type || "image/png",
          rawFile: file,
          dataUrl,
          img,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height
        });
      }
    }

    if (rejectedCount > 0) {
      showToast(lastPdfErrorMsg || `Skipped ${rejectedCount} invalid/corrupted PDF file(s).`);
    } else if (skipped > 0) {
      showToast(`Agency batch cap is ${AGENCY_BATCH_LIMIT} files (${skipped} extra skipped).`);
    } else if (IS_MULTI) {
      if (isAgencyUnlocked()) {
        if (uploadedFiles.length > 1) showToast(`✓ Agency Batch: ${uploadedFiles.length} / ${AGENCY_BATCH_LIMIT} files queued.`);
      } else if (isProUnlocked() && uploadedFiles.length > PRO_BATCH_LIMIT) {
        showToast(`Solo Pro exports up to ${PRO_BATCH_LIMIT} files (${uploadedFiles.length} queued — upgrade to Agency for 50-file batch).`);
      } else if (!isProUnlocked() && uploadedFiles.length > FREE_BATCH_LIMIT) {
        showToast(`Free tier exports ${FREE_BATCH_LIMIT} files (${uploadedFiles.length} queued — Solo Pro: ${PRO_BATCH_LIMIT}, Agency: ${AGENCY_BATCH_LIMIT}).`);
      }
    }

    // Sync Image Resizer initial width/height when first image loads
    if (TOOL_ID === "image-resizer" && uploadedFiles[0]) {
      const wEl = document.getElementById("resizeW");
      const hEl = document.getElementById("resizeH");
      if (wEl) wEl.value = uploadedFiles[0].width;
      if (hEl) hEl.value = uploadedFiles[0].height;
    }

    renderFileQueue();
    await processAndRender();
  }

  function renderFileQueue() {
    const q = document.getElementById("fileQueueList");
    if (!q) return;
    if (!uploadedFiles.length) {
      q.innerHTML = "";
      return;
    }
    const pro = isProUnlocked();
    const agency = isAgencyUnlocked();
    const batchNotice = IS_MULTI && uploadedFiles.length > 1
      ? `<div class="pro-batch-banner">
           <span>📦 Batch Queue: <strong>${uploadedFiles.length} / ${AGENCY_BATCH_LIMIT}</strong> files</span>
           <span>${agency
             ? `✦ Agency Extended Batch (up to ${AGENCY_BATCH_LIMIT} files)`
             : (pro
               ? (uploadedFiles.length > PRO_BATCH_LIMIT
                 ? `<span class="pro-pill-badge" data-pro-pill="agency">AGENCY</span> Solo exports ${PRO_BATCH_LIMIT} • Agency exports all ${uploadedFiles.length}`
                 : `✓ Solo Pro Batch (up to ${PRO_BATCH_LIMIT} files • ${AGENCY_BATCH_LIMIT} in Agency)`)
               : (uploadedFiles.length > FREE_BATCH_LIMIT
                 ? `<span class="pro-pill-badge" data-pro-pill>PRO</span> Free exports ${FREE_BATCH_LIMIT} • Solo ${PRO_BATCH_LIMIT} • Agency ${AGENCY_BATCH_LIMIT}`
                 : `Free small batch (up to ${FREE_BATCH_LIMIT} files)`))}</span>
         </div>`
      : "";

    q.innerHTML = batchNotice + uploadedFiles.map((f, idx) => `
      <div class="sc-file-item">
        ${f.dataUrl
          ? `<img src="${f.dataUrl}" alt="${esc(f.name)}" class="sc-file-thumb" />`
          : `<div class="sc-file-thumb" aria-hidden="true">📄</div>`
        }
        <div class="sc-file-meta">
          <div class="sc-file-name">${esc(f.name)}</div>
          <div class="sc-file-size">${fmtBytes(f.size)}${f.pageCount ? ` • ${f.pageCount} page${f.pageCount > 1 ? "s" : ""}` : (f.width ? ` • ${f.width}×${f.height}px` : "")}</div>
        </div>
        <div class="sc-file-actions">
          ${IS_MULTI && idx > 0 ? `<button type="button" class="sc-file-btn" data-move-up="${idx}" title="Move Up" aria-label="Move Up">↑</button>` : ""}
          ${IS_MULTI && idx < uploadedFiles.length - 1 ? `<button type="button" class="sc-file-btn" data-move-dn="${idx}" title="Move Down" aria-label="Move Down">↓</button>` : ""}
          <button type="button" class="sc-file-btn del" data-remove="${idx}" title="Remove" aria-label="Remove">&times;</button>
        </div>
      </div>
    `).join("");

    q.querySelectorAll("[data-move-up]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.moveUp);
        if (i > 0) {
          [uploadedFiles[i - 1], uploadedFiles[i]] = [uploadedFiles[i], uploadedFiles[i - 1]];
          renderFileQueue();
          processAndRender();
        }
      });
    });
    q.querySelectorAll("[data-move-dn]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.dataset.moveDn);
        if (i < uploadedFiles.length - 1) {
          [uploadedFiles[i + 1], uploadedFiles[i]] = [uploadedFiles[i], uploadedFiles[i + 1]];
          renderFileQueue();
          processAndRender();
        }
      });
    });
    q.querySelectorAll("[data-remove]").forEach((b) => {
      b.addEventListener("click", () => {
        uploadedFiles.splice(Number(b.dataset.remove), 1);
        renderFileQueue();
        processAndRender();
      });
    });
  }

  function mountPdfImageProControls() {
    const form = document.getElementById("toolEditorForm");
    if (!form || document.getElementById("scPdfProPanel")) return;

    // Enable multi-file selection on all extended batch tools
    const fi = document.getElementById("scFileInput");
    if (fi && IS_MULTI) fi.setAttribute("multiple", "multiple");

    if (!HAS_TARGET_PRESETS && TOOL_ID !== "passport-photo-maker" && !IS_MULTI) return;

    const panel = document.createElement("div");
    panel.id = "scPdfProPanel";
    panel.className = "pro-panel-box";

    const passportControls = TOOL_ID === "passport-photo-maker"
      ? `
        <div class="t-row">
          <div class="t-field">
            <label for="ppSheetPaper" data-i18n="proPdfSheetTitle">Multi-Copy Print Sheet (A4 / 4×6)</label>
            <select id="ppSheetPaper">
              <option value="4x6" selected>4 × 6 in Photo Paper (300 DPI)</option>
              <option value="a4">A4 Full Print Sheet (300 DPI)</option>
            </select>
          </div>
          <div class="t-field">
            <label for="ppSheetCopies">Copies on Sheet (Pro)</label>
            <select id="ppSheetCopies">
              <option value="4">4 Copies (with Cut Guides)</option>
              <option value="6">6 Copies (with Cut Guides)</option>
              <option value="8" selected>8 Copies (with Cut Guides)</option>
              <option value="12">12 Copies (with Cut Guides)</option>
            </select>
          </div>
        </div>
      `
      : "";

    const targetPresetsHtml = HAS_TARGET_PRESETS
      ? `
        <div class="t-field">
          <label>Exam / Portal Target Presets ${TOOL_ID === "pdf-compressor" ? "(≤ 100 KB & ≤ 200 KB Free)" : "(≤ 50 KB Free)"}</label>
          <div class="pro-preset-pills" id="scTargetPresetPills">
            <button type="button" class="pro-preset-pill${activeTargetPreset === "off" ? " active" : ""}" data-target-preset="off">Manual (Free)</button>
            <button type="button" class="pro-preset-pill${activeTargetPreset === "20" ? " active" : ""}" data-target-preset="20">≤ 20 KB (Pro)</button>
            <button type="button" class="pro-preset-pill${activeTargetPreset === "50" ? " active" : ""}" data-target-preset="50">≤ 50 KB ${TOOL_ID === "pdf-compressor" ? "(Pro)" : "(Free)"}</button>
            <button type="button" class="pro-preset-pill${activeTargetPreset === "100" ? " active" : ""}" data-target-preset="100">≤ 100 KB ${TOOL_ID === "pdf-compressor" ? "(Free)" : "(Pro)"}</button>
            <button type="button" class="pro-preset-pill${activeTargetPreset === "200" ? " active" : ""}" data-target-preset="200">≤ 200 KB ${TOOL_ID === "pdf-compressor" ? "(Free)" : "(Pro)"}</button>
            ${TOOL_ID !== "pdf-compressor" ? `<button type="button" class="pro-preset-pill${activeTargetPreset === "300dpi" ? " active" : ""}" data-target-preset="300dpi">300 DPI (Pro)</button>` : ""}
          </div>
        </div>
      `
      : "";

    const batchInfoHtml = IS_MULTI
      ? `<div style="font-size:11.8px; color:#334155;">📦 <strong>Extended Batch Queue:</strong> Free processes up to ${FREE_BATCH_LIMIT} files; Pro unlocks up to <strong>${PRO_BATCH_LIMIT} files</strong> with 1-click bulk download.</div>`
      : "";

    panel.innerHTML = `
      <div class="pro-panel-head">
        <span class="pro-panel-title">
          <span class="pro-pill-badge" data-pro-pill>PRO</span>
          <span>Target Size Presets &amp; Pro Options</span>
        </span>
        <span class="pro-panel-hint">${TOOL_ID === "pdf-compressor" ? "≤ 100/200 KB presets are free • Pro unlocks ≤ 20/50 KB &amp; extra features ($7 / ₹499)" : "≤ 50 KB preset is free • Pro unlocks ≤ 20/100/200 KB, 300 DPI &amp; batch ($7 / ₹499)"}</span>
      </div>
      ${passportControls}
      ${targetPresetsHtml}
      ${batchInfoHtml}
    `;

    form.appendChild(panel);

    panel.querySelectorAll("[data-target-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTargetPreset = btn.dataset.targetPreset || "off";
        panel.querySelectorAll("[data-target-preset]").forEach((b) => b.classList.toggle("active", b === btn));
        processAndRender();
      });
    });

    ["ppSheetPaper", "ppSheetCopies"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", () => {
        // Automatically switch passport layout to sheet when user picks paper/copies!
        const lay = document.getElementById("ppLayout");
        if (lay && lay.value !== "sheet") {
          lay.value = "sheet";
          document.querySelectorAll(".calc-seg-btn[data-target='ppLayout']").forEach((b) => {
            const act = b.dataset.val === "sheet";
            b.classList.toggle("active", act);
            b.setAttribute("aria-pressed", act ? "true" : "false");
          });
        }
        processAndRender();
      });
    });
  }

  function parsePageRanges(rangeStr, maxPages) {
    const set = new Set();
    const parts = String(rangeStr || "").split(",").map((s) => s.trim()).filter(Boolean);
    for (const p of parts) {
      if (p.includes("-")) {
        const [aRaw, bRaw] = p.split("-").map((x) => parseInt(x.trim(), 10));
        if (Number.isFinite(aRaw) && Number.isFinite(bRaw)) {
          const lo = Math.max(1, Math.min(aRaw, bRaw));
          const hi = Math.min(maxPages, Math.max(aRaw, bRaw));
          for (let k = lo; k <= hi; k++) set.add(k);
        }
      } else {
        const single = parseInt(p, 10);
        if (Number.isFinite(single) && single >= 1 && single <= maxPages) set.add(single);
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  // ==================== MAIN PROCESSING ENGINE (9 TOOLS) ====================
  async function processAndRender() {
    const mySeq = ++renderSeq;
    const card = document.getElementById("toolPreviewCard");
    const dlBtn = document.getElementById("toolDownloadBtn");
    if (!card) return;
    card.classList.add("media-panel-mode");
    const d = tDict();
    const wmHtml = ` <span class="doc-wm-text">• Processed with JapiKit • japikit.com</span>`;

    if (activePreviewUrl) {
      try { URL.revokeObjectURL(activePreviewUrl); } catch {}
      activePreviewUrl = "";
    }
    activeOutputBlob = null;

    if (!uploadedFiles.length) {
      if (dlBtn) dlBtn.disabled = true;
      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">${lastPdfErrorMsg ? "FILE VALIDATION ERROR" : "LIVE PREVIEW STAGE"}</div>
            <div class="doc-brand-name">${lastPdfErrorMsg ? "Invalid or Corrupt PDF" : "Ready for Your Files"}</div>
            <div class="doc-brand-sub">${lastPdfErrorMsg ? esc(lastPdfErrorMsg) : 'Drag &amp; drop on the left or click "Try Sample" for an instant demo.'}</div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-canvas-stage">
            <div style="font-size:38px;">${lastPdfErrorMsg ? "⚠️" : "📂"}</div>
            <div class="sc-empty-stage-title">${lastPdfErrorMsg ? esc(lastPdfErrorMsg) : "No file loaded yet"}</div>
            <div class="sc-empty-stage-sub">Your files stay 100% private inside your browser memory—nothing is ever uploaded to a server.</div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    if (dlBtn) dlBtn.disabled = true;
    try {
    if (["jpg-to-pdf-converter", "pdf-merger", "pdf-compressor", "pdf-splitter"].includes(TOOL_ID)) {
      await ensurePdfLib();
    }

    // ---- 1. JPG TO PDF CONVERTER ----
    if (TOOL_ID === "jpg-to-pdf-converter") {
      const orientation = valOf("pdfOrientation", "portrait");
      const marginPx = num(valOf("pdfMargin", "24"), 24);
      const jpegItems = [];

      for (const f of uploadedFiles) {
        const c = document.createElement("canvas");
        c.width = f.width;
        c.height = f.height;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(f.img, 0, 0);
        const du = c.toDataURL("image/jpeg", 0.92);
        jpegItems.push({ w: c.width, h: c.height, bytes: dataUrlToUint8Array(du), name: f.name, dataUrl: du });
      }

      if (window.PDFLib && window.PDFLib.PDFDocument) {
        const pdfDoc = await window.PDFLib.PDFDocument.create();
        for (const it of jpegItems) {
          const jpg = await pdfDoc.embedJpg(it.bytes);
          const pageW = orientation === "landscape" ? 842 : 595;
          const pageH = orientation === "landscape" ? 595 : 842;
          const page = pdfDoc.addPage([pageW, pageH]);
          const availW = Math.max(40, pageW - marginPx * 2);
          const availH = Math.max(40, pageH - marginPx * 2);
          const scale = Math.min(availW / it.w, availH / it.h);
          const drawW = it.w * scale;
          const drawH = it.h * scale;
          page.drawImage(jpg, { x: (pageW - drawW) / 2, y: (pageH - drawH) / 2, width: drawW, height: drawH });
        }
        const pdfBytes = await pdfDoc.save();
        activeOutputBlob = new Blob([pdfBytes], { type: "application/pdf" });
      } else {
        activeOutputBlob = buildSimpleJpegPdfFallback(jpegItems, orientation, marginPx);
      }
      activeOutputName = "japikit-images-to-pdf.pdf";

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">PDF READY TO DOWNLOAD</div>
            <div class="doc-brand-name">${uploadedFiles.length} Page${uploadedFiles.length > 1 ? "s" : ""} Compiled</div>
            <div class="doc-brand-sub">${orientation === "landscape" ? "Landscape A4" : "Portrait A4"} • Margin ${marginPx}pt</div>
          </div>
          <div class="doc-meta-box">
            <div>PDF Size: <strong>${fmtBytes(activeOutputBlob.size)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Images Queued</div><div class="doc-kpi-val">${uploadedFiles.length}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Orientation</div><div class="doc-kpi-val" style="font-size:0.95rem; text-transform:capitalize;">${esc(orientation)}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Output PDF Size</div><div class="doc-kpi-val">${fmtBytes(activeOutputBlob.size)}</div></div>
          </div>
          <div class="sc-canvas-stage" style="flex-direction:row; flex-wrap:wrap; gap:12px;">
            ${jpegItems.slice(0, 6).map((it, idx) => `
              <div style="background:#fff; padding:${Math.min(10, Math.round(marginPx / 4))}px; border:1px solid #cbd5e1; border-radius:8px; width:126px;">
                <img src="${it.dataUrl}" alt="Page ${idx + 1}" style="width:100%; height:96px; object-fit:contain; box-shadow:none; border-radius:4px;" />
                <div style="font-size:11px; font-weight:700; color:#475569; margin-top:4px;">Page ${idx + 1}</div>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 2. PDF MERGER ----
    if (TOOL_ID === "pdf-merger") {
      const totalOrigBytes = uploadedFiles.reduce((s, f) => s + f.size, 0);
      let totalPages = uploadedFiles.reduce((s, f) => s + (f.pageCount || 1), 0);

      if (window.PDFLib && window.PDFLib.PDFDocument) {
        const merged = await window.PDFLib.PDFDocument.create();
        for (const f of uploadedFiles) {
          const src = await window.PDFLib.PDFDocument.load(f.arrayBuffer, { ignoreEncryption: true });
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        totalPages = merged.getPageCount();
        const bytes = await merged.save();
        activeOutputBlob = new Blob([bytes], { type: "application/pdf" });
      } else {
        activeOutputBlob = new Blob([uploadedFiles[0].arrayBuffer], { type: "application/pdf" });
      }
      activeOutputName = "japikit-merged.pdf";

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">MERGED PDF READY</div>
            <div class="doc-brand-name">${totalPages} Total Page${totalPages > 1 ? "s" : ""}</div>
            <div class="doc-brand-sub">${uploadedFiles.length} PDF file${uploadedFiles.length > 1 ? "s" : ""} combined in exact queue order</div>
          </div>
          <div class="doc-meta-box">
            <div>Merged Size: <strong>${fmtBytes(activeOutputBlob.size)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Input Files</div><div class="doc-kpi-val">${uploadedFiles.length}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Total Pages</div><div class="doc-kpi-val">${totalPages}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Merged Size</div><div class="doc-kpi-val">${fmtBytes(activeOutputBlob.size)}</div></div>
          </div>
          <table class="doc-table">
            <thead><tr><th>Order</th><th>PDF File</th><th class="num">Pages</th><th class="num">Size</th></tr></thead>
            <tbody>
              ${uploadedFiles.map((f, i) => `
                <tr><td><strong>#${i + 1}</strong></td><td>${esc(f.name)}</td><td class="num">${f.pageCount}</td><td class="num">${fmtBytes(f.size)}</td></tr>
              `).join("")}
            </tbody>
          </table>
          <div style="font-size:12px; color:#64748b;">Combined input size: ${fmtBytes(totalOrigBytes)} → Output: ${fmtBytes(activeOutputBlob.size)}</div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 3. PDF COMPRESSOR ----
    if (TOOL_ID === "pdf-compressor") {
      const f = uploadedFiles[0];
      const origSize = f.size;
      const targetKBNum = ["20", "50", "100", "200"].includes(activeTargetPreset) ? Number(activeTargetPreset) : 0;
      const targetBytes = targetKBNum ? targetKBNum * 1024 : 0;
      const level = targetKBNum ? "high" : valOf("compressLevel", "medium"); // low | medium | high

      let structuralBytes = new Uint8Array(f.arrayBuffer);
      await ensurePdfLib();
      if (window.PDFLib && window.PDFLib.PDFDocument) {
        try {
          const src = await window.PDFLib.PDFDocument.load(f.arrayBuffer, { ignoreEncryption: true });
          const cleanDoc = await window.PDFLib.PDFDocument.create();
          const copied = await cleanDoc.copyPages(src, src.getPageIndices());
          copied.forEach((p) => cleanDoc.addPage(p));
          if (level === "high" || level === "medium") {
            cleanDoc.setTitle("");
            cleanDoc.setAuthor("");
            cleanDoc.setSubject("");
            cleanDoc.setKeywords([]);
            cleanDoc.setProducer("");
            cleanDoc.setCreator("");
          }
          const savedBytes = await cleanDoc.save({
            useObjectStreams: true,
            addDefaultPage: false,
            objectsPerTick: level === "high" ? 200 : 50
          });
          if (savedBytes.length < structuralBytes.length) {
            structuralBytes = savedBytes;
          }
        } catch {}
      }

      let finalBytes = structuralBytes;
      let wasRasterized = false;
      let rasterNotice = "";

      if (targetKBNum && structuralBytes.length > targetBytes) {
        card.innerHTML = `<div style="padding:28px; text-align:center; color:#475569; font-weight:600;">⏳ Optimizing PDF pages for ≤ ${targetKBNum} KB in your browser...</div>`;
        try {
          const rasterRes = await compressPdfRasterizedToTargetKB(
            f.arrayBuffer,
            targetKBNum,
            () => renderSeq === mySeq,
            (msg) => {
              if (renderSeq === mySeq) {
                card.innerHTML = `<div style="padding:28px; text-align:center; color:#475569; font-weight:600;">⏳ ${esc(msg)}</div>`;
              }
            }
          );
          if (renderSeq !== mySeq || !rasterRes) return;
          if (rasterRes.bytes.length < finalBytes.length) {
            finalBytes = rasterRes.bytes;
            wasRasterized = true;
          } else {
            rasterNotice = "Rasterized output was not smaller than your lossless copy, so the smaller file was kept.";
          }
        } catch {
          rasterNotice = "Browser page rasterization failed in this session; lossless structural compression applied instead.";
        }
      }

      if (renderSeq !== mySeq) return;
      let keptOriginal = false;
      if (finalBytes.length >= origSize) {
        finalBytes = new Uint8Array(f.arrayBuffer);
        wasRasterized = false;
        keptOriginal = true;
      }

      activeOutputBlob = new Blob([finalBytes], { type: "application/pdf" });
      activeOutputName = f.name.replace(/\.pdf$/i, "") + (targetKBNum ? `-under-${targetKBNum}kb.pdf` : "-compressed.pdf");
      lastFreeFallbackBlob = new Blob([structuralBytes.length < origSize ? structuralBytes : new Uint8Array(f.arrayBuffer)], { type: "application/pdf" });
      lastFreeFallbackName = f.name.replace(/\.pdf$/i, "") + "-compressed.pdf";

      const newSize = activeOutputBlob.size;
      const savedBytes = Math.max(0, origSize - newSize);
      const savedPct = origSize > 0 ? Math.round((savedBytes / origSize) * 1000) / 10 : 0;
      const metTarget = targetKBNum ? newSize <= targetBytes : false;
      const targetBadge = targetKBNum
        ? (metTarget
          ? (wasRasterized
            ? `✓ Compressed to ${fmtBytes(newSize)} (≤ ${targetKBNum} KB) • Pages re-encoded as JPEG`
            : `✓ Meets ≤ ${targetKBNum} KB without rasterizing (text stays selectable)`)
          : `Target ≤ ${targetKBNum} KB not reached within readable bounds — real output size: ${fmtBytes(newSize)}`)
        : (keptOriginal
          ? `Already compact (${fmtBytes(origSize)}) — original kept so output is never larger`
          : `✓ Re-packed with PDF Object Streams & clean metadata (${level} profile)`);

      const extraNotices = [];
      if (wasRasterized) {
        extraNotices.push(`<div class="sc-pdf-warn-box" style="margin-top:10px;padding:10px 12px;border-radius:10px;border:1px solid #f59e0b;background:#fffbeb;color:#92400e;font-size:12.5px;line-height:1.5;"><strong>Note — Text is non-selectable:</strong> Pages were rendered and re-encoded as JPEG images to reduce file size. Check readability before submitting to a portal.</div>`);
      }
      if (targetKBNum && !metTarget) {
        extraNotices.push(`<div class="sc-pdf-warn-box" style="margin-top:10px;padding:10px 12px;border-radius:10px;border:1px solid #94a3b8;background:#f8fafc;color:#334155;font-size:12.5px;line-height:1.5;"><strong>Could not reach ≤ ${targetKBNum} KB while keeping pages readable:</strong> This ${f.pageCount}-page PDF compressed to <strong>${fmtBytes(newSize)}</strong>. For multi-page scans, extract only needed pages with <a href="/pdf-splitter/" style="color:#0369a1;font-weight:700;">PDF Splitter</a> or try the 200 KB preset.</div>`);
      } else if (rasterNotice) {
        extraNotices.push(`<div class="sc-pdf-warn-box" style="margin-top:10px;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font-size:12.5px;line-height:1.5;">${esc(rasterNotice)}</div>`);
      }

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">PDF COMPRESSION SUMMARY</div>
            <div class="doc-brand-name">${fmtBytes(newSize)}</div>
            <div class="doc-brand-sub">${esc(f.name)} • ${f.pageCount} page${f.pageCount > 1 ? "s" : ""} • ${targetKBNum ? `Target ≤ ${targetKBNum} KB` : `Level: ${level.toUpperCase()}`}</div>
          </div>
          <div class="doc-meta-box">
            <div>Saved: <strong>${savedPct}% (${fmtBytes(savedBytes)})</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Original Size</div><div class="doc-kpi-val">${fmtBytes(origSize)}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Compressed Size</div><div class="doc-kpi-val">${fmtBytes(newSize)}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Reduction</div><div class="doc-kpi-val">${savedPct}%</div></div>
          </div>
          <div class="calc-banner-save">
            <span>${esc(targetBadge)}</span>
            <span>${fmtBytes(origSize)} → ${fmtBytes(newSize)}</span>
          </div>
          ${extraNotices.join("")}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 4. PDF SPLITTER ----
    if (TOOL_ID === "pdf-splitter") {
      const f = uploadedFiles[0];
      const maxP = f.pageCount || 1;
      const rangeStr = valOf("splitRange", `1-${Math.min(2, maxP)}`).trim();
      const selectedPages = parsePageRanges(rangeStr, maxP);

      if (!selectedPages.length) {
        activeOutputBlob = null;
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">SPLIT PDF PREVIEW</div>
              <div class="doc-brand-name">Invalid Page Range</div>
              <div class="doc-brand-sub">${esc(f.name)} has ${maxP} page${maxP > 1 ? "s" : ""}.</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div class="sc-pdf-warn-box" style="padding:12px 14px;border-radius:10px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;font-size:13px;font-weight:600;">
              Please enter a valid page range between 1 and ${maxP} (for example: <code>1-${Math.min(2, maxP)}</code> or <code>1, ${maxP}</code>).
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        return;
      }

      const validPages = selectedPages;

      if (window.PDFLib && window.PDFLib.PDFDocument) {
        const src = await window.PDFLib.PDFDocument.load(f.arrayBuffer, { ignoreEncryption: true });
        const splitDoc = await window.PDFLib.PDFDocument.create();
        const indices = validPages.map((p) => p - 1).filter((idx) => idx >= 0 && idx < src.getPageCount());
        if (!indices.length) {
          throw new Error(`No matching pages found in "${f.name}" (1–${src.getPageCount()}).`);
        }
        const copied = await splitDoc.copyPages(src, indices);
        copied.forEach((p) => splitDoc.addPage(p));
        const bytes = await splitDoc.save();
        activeOutputBlob = new Blob([bytes], { type: "application/pdf" });
      } else {
        throw new Error("PDF engine not available to split pages.");
      }
      activeOutputName = f.name.replace(/\.pdf$/i, "") + `-pages-${validPages.join("-")}.pdf`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">SPLIT PDF PREVIEW</div>
            <div class="doc-brand-name">${validPages.length} of ${maxP} Pages Selected</div>
            <div class="doc-brand-sub">${esc(f.name)}</div>
          </div>
          <div class="doc-meta-box">
            <div>Split Size: <strong>${fmtBytes(activeOutputBlob.size)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Source Pages</div><div class="doc-kpi-val">${maxP}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Extracted Pages</div><div class="doc-kpi-val">${validPages.length}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Output Size</div><div class="doc-kpi-val">${fmtBytes(activeOutputBlob.size)}</div></div>
          </div>
          <div style="font-size:12.5px; font-weight:700; color:#334155;">Selected Pages to Extract:</div>
          <div class="sc-page-chips">
            ${validPages.map((p) => `<span class="sc-page-chip">Page ${p}</span>`).join("")}
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 5. IMAGE COMPRESSOR ----
    if (TOOL_ID === "image-compressor") {
      const f = uploadedFiles[0];
      const qual = Math.min(1, Math.max(0.1, num(valOf("imgQuality", "75"), 75) / 100));
      const fmt = valOf("imgFormat", "image/jpeg");
      const targetKBNum = ["20", "50", "100", "200"].includes(activeTargetPreset) ? Number(activeTargetPreset) : 0;
      const is300Dpi = activeTargetPreset === "300dpi";

      const c = document.createElement("canvas");
      c.width = f.width;
      c.height = f.height;
      const ctx = c.getContext("2d");
      if (fmt === "image/jpeg" || targetKBNum || is300Dpi) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(f.img, 0, 0);

      const standardBlob = await canvasToBlob(c, fmt, qual);
      lastFreeFallbackBlob = standardBlob;
      const ext = (targetKBNum && fmt !== "image/webp") || is300Dpi ? "jpg" : (fmt === "image/webp" ? "webp" : "jpg");
      lastFreeFallbackName = f.name.replace(/\.[^.]+$/, "") + `-compressed.${ext}`;

      let outW = f.width, outH = f.height, effQual = qual;
      if (targetKBNum) {
        const res = await compressCanvasToTargetKB(c, fmt, targetKBNum);
        activeOutputBlob = res.blob;
        outW = res.width;
        outH = res.height;
        effQual = res.quality;
        activeOutputName = f.name.replace(/\.[^.]+$/, "") + `-${targetKBNum}kb.${ext}`;
        if (f.rawFile && f.type === (fmt === "image/webp" ? "image/webp" : "image/jpeg") && activeOutputBlob.size > f.size && f.size <= targetKBNum * 1024) {
          activeOutputBlob = f.rawFile;
          outW = f.width;
          outH = f.height;
        }
      } else if (is300Dpi) {
        activeOutputBlob = await patchJpegDpi(await canvasToBlob(c, "image/jpeg", qual), 300);
        activeOutputName = f.name.replace(/\.[^.]+$/, "") + `-300dpi.jpg`;
      } else {
        activeOutputBlob = standardBlob;
        if (f.rawFile && f.type === fmt && activeOutputBlob.size > f.size) {
          activeOutputBlob = f.rawFile;
        }
        activeOutputName = lastFreeFallbackName;
      }
      activePreviewUrl = URL.createObjectURL(activeOutputBlob);

      const savedBytes = f.size - activeOutputBlob.size;
      const savedPct = f.size > 0 ? Math.round((savedBytes / f.size) * 1000) / 10 : 0;
      const presetSub = targetKBNum ? `Target ≤ ${targetKBNum} KB (Achieved ${fmtBytes(activeOutputBlob.size)})` : (is300Dpi ? "300 DPI Print Metadata" : `Quality ${Math.round(effQual * 100)}%`);

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">COMPRESSED IMAGE PREVIEW${uploadedFiles.length > 1 ? ` • BATCH (${uploadedFiles.length} FILES)` : ""}</div>
            <div class="doc-brand-name">${fmtBytes(activeOutputBlob.size)}</div>
            <div class="doc-brand-sub">${outW}×${outH}px • ${esc(presetSub)} • ${ext.toUpperCase()}</div>
          </div>
          <div class="doc-meta-box">
            <div>Original: <strong>${fmtBytes(f.size)}</strong></div>
            <div>Change: <strong>${savedPct >= 0 ? `−${savedPct}%` : `+${Math.abs(savedPct)}%`}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Original Size</div><div class="doc-kpi-val">${fmtBytes(f.size)}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Compressed Size</div><div class="doc-kpi-val">${fmtBytes(activeOutputBlob.size)}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">${uploadedFiles.length > 1 ? "Files Queued" : "Space Saved"}</div><div class="doc-kpi-val">${uploadedFiles.length > 1 ? uploadedFiles.length : (savedPct >= 0 ? `${savedPct}%` : "0%")}</div></div>
          </div>
          <div class="sc-before-after-grid">
            <div class="sc-ba-pane">
              <div class="sc-ba-head"><span>${esc(d.lblBefore)}</span><span>${fmtBytes(f.size)}</span></div>
              <img src="${f.dataUrl}" alt="Original Image" />
              <div class="sc-ba-meta">${f.width} × ${f.height} px</div>
            </div>
            <div class="sc-ba-pane after">
              <div class="sc-ba-head"><span>${esc(d.lblAfter)}</span><span>${fmtBytes(activeOutputBlob.size)}</span></div>
              <img src="${activePreviewUrl}" alt="Compressed Preview" />
              <div class="sc-ba-meta">${outW} × ${outH} px • ${ext.toUpperCase()}</div>
            </div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 6. IMAGE RESIZER ----
    if (TOOL_ID === "image-resizer") {
      const f = uploadedFiles[0];
      const mode = valOf("resizeMode", "px"); // px | pct
      const targetKBNum = ["20", "50", "100", "200"].includes(activeTargetPreset) ? Number(activeTargetPreset) : 0;
      const is300Dpi = activeTargetPreset === "300dpi";
      let outW = f.width, outH = f.height;
      let dimError = "";
      if (mode === "pct") {
        const pctRaw = valOf("resizePct", "50").trim();
        const pctNum = num(pctRaw, NaN);
        if (pctRaw === "" || !Number.isFinite(pctNum) || pctNum <= 0) {
          dimError = "Enter a scale percentage greater than 0% (5% – 400%).";
        } else {
          const scale = Math.min(400, Math.max(5, pctNum)) / 100;
          outW = Math.max(1, Math.round(f.width * scale));
          outH = Math.max(1, Math.round(f.height * scale));
        }
      } else {
        const wRaw = valOf("resizeW", String(f.width)).trim();
        const hRaw = valOf("resizeH", String(f.height)).trim();
        const wNum = num(wRaw, NaN);
        const hNum = num(hRaw, NaN);
        if (wRaw === "" || hRaw === "" || !Number.isFinite(wNum) || !Number.isFinite(hNum) || Math.round(wNum) < 1 || Math.round(hNum) < 1) {
          dimError = "Enter positive Width and Height values (≥ 1 px) to resize.";
        } else {
          outW = Math.min(6000, Math.round(wNum));
          outH = Math.min(6000, Math.round(hNum));
        }
      }
      if (dimError) {
        activeOutputBlob = null;
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">RESIZED IMAGE PREVIEW</div>
              <div class="doc-brand-name">—</div>
              <div class="doc-brand-sub">Original: ${f.width} × ${f.height} px</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div class="sc-pdf-warn-box" style="padding:12px 14px;border-radius:10px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;font-size:13px;font-weight:600;margin-bottom:12px;">
              ${esc(dimError)}
            </div>
            <div class="doc-summary-highlight">
              <div class="doc-kpi-box"><div class="doc-kpi-label">Original</div><div class="doc-kpi-val" style="font-size:0.95rem;">${f.width}×${f.height}</div></div>
              <div class="doc-kpi-box net"><div class="doc-kpi-label">New Size</div><div class="doc-kpi-val" style="font-size:0.95rem;">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">File Weight</div><div class="doc-kpi-val">N/A</div></div>
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        return;
      }
      const fmt = valOf("resizeFormat", "image/png");
      const c = document.createElement("canvas");
      c.width = outW;
      c.height = outH;
      const ctx = c.getContext("2d");
      if (fmt === "image/jpeg" || targetKBNum || is300Dpi) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, outW, outH);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(f.img, 0, 0, outW, outH);

      const standardBlob = await canvasToBlob(c, fmt, 0.92);
      const ext = (targetKBNum || is300Dpi) ? "jpg" : (fmt === "image/jpeg" ? "jpg" : (fmt === "image/webp" ? "webp" : "png"));
      lastFreeFallbackBlob = standardBlob;
      lastFreeFallbackName = f.name.replace(/\.[^.]+$/, "") + `-${outW}x${outH}.${fmt === "image/jpeg" ? "jpg" : (fmt === "image/webp" ? "webp" : "png")}`;

      if (targetKBNum) {
        const res = await compressCanvasToTargetKB(c, "image/jpeg", targetKBNum);
        activeOutputBlob = res.blob;
        outW = res.width;
        outH = res.height;
        activeOutputName = f.name.replace(/\.[^.]+$/, "") + `-${outW}x${outH}-${targetKBNum}kb.jpg`;
      } else if (is300Dpi) {
        activeOutputBlob = await patchJpegDpi(await canvasToBlob(c, "image/jpeg", 0.94), 300);
        activeOutputName = f.name.replace(/\.[^.]+$/, "") + `-${outW}x${outH}-300dpi.jpg`;
      } else {
        activeOutputBlob = standardBlob;
        activeOutputName = lastFreeFallbackName;
      }
      activePreviewUrl = URL.createObjectURL(activeOutputBlob);

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">RESIZED IMAGE PREVIEW${uploadedFiles.length > 1 ? ` • BATCH (${uploadedFiles.length} FILES)` : ""}</div>
            <div class="doc-brand-name">${outW} × ${outH} px</div>
            <div class="doc-brand-sub">Original: ${f.width} × ${f.height} px • Format: ${ext.toUpperCase()}${targetKBNum ? ` • Target ≤ ${targetKBNum} KB` : (is300Dpi ? " • 300 DPI" : "")}</div>
          </div>
          <div class="doc-meta-box">
            <div>Output Size: <strong>${fmtBytes(activeOutputBlob.size)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Original</div><div class="doc-kpi-val" style="font-size:0.95rem;">${f.width}×${f.height}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">New Size</div><div class="doc-kpi-val" style="font-size:0.95rem;">${outW}×${outH}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">File Weight</div><div class="doc-kpi-val">${fmtBytes(activeOutputBlob.size)}</div></div>
          </div>
          <div class="sc-before-after-grid">
            <div class="sc-ba-pane">
              <div class="sc-ba-head"><span>${esc(d.lblBefore)}</span><span>${fmtBytes(f.size)}</span></div>
              <img src="${f.dataUrl}" alt="Original Image" />
              <div class="sc-ba-meta">${f.width} × ${f.height} px</div>
            </div>
            <div class="sc-ba-pane after">
              <div class="sc-ba-head"><span>${esc(d.lblAfter)}</span><span>${fmtBytes(activeOutputBlob.size)}</span></div>
              <img src="${activePreviewUrl}" alt="Resized Preview" />
              <div class="sc-ba-meta">${outW} × ${outH} px • ${ext.toUpperCase()}</div>
            </div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 7. PASSPORT PHOTO MAKER ----
    if (TOOL_ID === "passport-photo-maker") {
      const f = uploadedFiles[0];
      const preset = valOf("ppPreset", "35x45"); // 35x45 | 2x2 | 35x35
      const layout = valOf("ppLayout", "single"); // single | sheet
      const sheetPaper = valOf("ppSheetPaper", "4x6"); // 4x6 | a4
      const copyCount = Math.min(12, Math.max(4, Math.round(num(valOf("ppSheetCopies", "8"), 8))));
      const targetKBNum = ["20", "50", "100", "200"].includes(activeTargetPreset) ? Number(activeTargetPreset) : 0;
      const zoom = Math.max(1, num(valOf("ppZoom", "110"), 110) / 100);
      const offX = num(valOf("ppOffX", "0"), 0);
      const offY = num(valOf("ppOffY", "0"), 0);
      const bg = valOf("ppBgColor", "#ffffff");
      const showBorder = checkedOf("ppBorder");

      const dims = preset === "2x2" ? { w: 600, h: 600, label: "2 × 2 in (US Visa)" }
        : (preset === "35x35" ? { w: 413, h: 413, label: "35 × 35 mm (OCI)" } : { w: 413, h: 531, label: "35 × 45 mm (India / EU)" });

      // Draw single photo onto offscreen canvas
      const single = document.createElement("canvas");
      single.width = dims.w;
      single.height = dims.h;
      const sctx = single.getContext("2d");
      sctx.fillStyle = bg;
      sctx.fillRect(0, 0, dims.w, dims.h);
      const coverScale = Math.max(dims.w / f.width, dims.h / f.height) * zoom;
      const dw = f.width * coverScale;
      const dh = f.height * coverScale;
      const dx = (dims.w - dw) / 2 + (offX / 100) * dims.w * 0.5;
      const dy = (dims.h - dh) / 2 + (offY / 100) * dims.h * 0.5;
      sctx.drawImage(f.img, dx, dy, dw, dh);
      if (showBorder) {
        sctx.strokeStyle = "#94a3b8";
        sctx.lineWidth = 4;
        sctx.strokeRect(2, 2, dims.w - 4, dims.h - 4);
      }

      // Prepare single free fallback blob
      lastFreeFallbackBlob = await patchJpegDpi(await canvasToBlob(single, "image/jpeg", 0.94), 300);
      lastFreeFallbackName = `japikit-passport-${preset}-single.jpg`;

      let outCanvas = single;
      let sheetDesc = dims.label;
      if (layout === "sheet") {
        // 4×6 in (1800×1200 @ 300dpi) or A4 (2480×3508 @ 300dpi) with 4, 6, 8, or 12 copies + cut guides
        const isA4 = sheetPaper === "a4";
        const sheet = document.createElement("canvas");
        sheet.width = isA4 ? 2480 : 1800;
        sheet.height = isA4 ? 3508 : 1200;
        const ctx = sheet.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, sheet.width, sheet.height);

        const cols = isA4 ? (copyCount === 4 ? 2 : (copyCount === 6 ? 3 : 4)) : (copyCount === 4 ? 2 : (copyCount === 6 ? 3 : 4));
        const rows = Math.ceil(copyCount / cols);
        const gap = isA4 ? 46 : 28;
        const margin = isA4 ? 90 : 34;
        const maxCellW = Math.floor((sheet.width - margin * 2 - (cols - 1) * gap) / cols);
        const maxCellH = Math.floor((sheet.height - margin * 2 - (rows - 1) * gap) / rows);
        const aspect = dims.w / dims.h;
        let cellW = Math.min(dims.w, maxCellW);
        let cellH = Math.round(cellW / aspect);
        if (cellH > maxCellH) {
          cellH = maxCellH;
          cellW = Math.round(cellH * aspect);
        }
        const totalGridW = cols * cellW + (cols - 1) * gap;
        const totalGridH = rows * cellH + (rows - 1) * gap;
        const startX = Math.round((sheet.width - totalGridW) / 2);
        const startY = isA4 ? margin + 40 : Math.round((sheet.height - totalGridH) / 2);

        let drawn = 0;
        for (let r = 0; r < rows && drawn < copyCount; r++) {
          for (let col = 0; col < cols && drawn < copyCount; col++) {
            const px = startX + col * (cellW + gap);
            const py = startY + r * (cellH + gap);
            ctx.drawImage(single, px, py, cellW, cellH);
            // Crisp dashed cutting guide around each photo
            ctx.save();
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = isA4 ? 3 : 2;
            ctx.setLineDash([8, 6]);
            ctx.strokeRect(px - 2, py - 2, cellW + 4, cellH + 4);
            ctx.restore();
            drawn++;
          }
        }
        outCanvas = sheet;
        sheetDesc = `${isA4 ? "A4" : "4×6"} Print Sheet • ${copyCount} Copies`;
      }

      if (targetKBNum) {
        const res = await compressCanvasToTargetKB(outCanvas, "image/jpeg", targetKBNum);
        if (mySeq !== renderSeq) return;
        activeOutputBlob = await patchJpegDpi(res.blob, 300);
        if (mySeq !== renderSeq) return;
        activeOutputName = `japikit-passport-${preset}-${layout}-${targetKBNum}kb.jpg`;
      } else {
        activeOutputBlob = await patchJpegDpi(await canvasToBlob(outCanvas, "image/jpeg", 0.95), 300);
        if (mySeq !== renderSeq) return;
        activeOutputName = layout === "sheet"
          ? `japikit-passport-${preset}-${sheetPaper}-${copyCount}copies-300dpi.jpg`
          : `japikit-passport-${preset}-single-300dpi.jpg`;
      }
      if (mySeq !== renderSeq) return;
      activePreviewUrl = URL.createObjectURL(activeOutputBlob);

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">PASSPORT PHOTO PREVIEW</div>
            <div class="doc-brand-name">${esc(sheetDesc)}</div>
            <div class="doc-brand-sub">${outCanvas.width} × ${outCanvas.height} px • 300 DPI Print Ready${targetKBNum ? ` • Target ≤ ${targetKBNum} KB` : ""}</div>
          </div>
          <div class="doc-meta-box">
            <div>File Size: <strong>${fmtBytes(activeOutputBlob.size)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="sc-canvas-stage">
            <img src="${activePreviewUrl}" alt="Passport Photo Preview" />
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 8 & 9. PNG TO JPG & IMAGE TO JPG/WEBP CONVERTERS ----
    if (TOOL_ID === "png-to-jpg-converter" || TOOL_ID === "image-to-jpg-converter") {
      const f = uploadedFiles[0];
      const outMime = window.SC_IMAGE_OUTPUT_FORMAT === "image/webp" ? "image/webp" : "image/jpeg";
      const outExt = outMime === "image/webp" ? "webp" : "jpg";
      const outLabel = outExt.toUpperCase();
      const fill = valOf("jpgFillColor", "#ffffff");
      const qual = Math.min(1, Math.max(0.2, num(valOf("jpgQuality", "90"), 90) / 100));

      const c = document.createElement("canvas");
      c.width = f.width;
      c.height = f.height;
      const ctx = c.getContext("2d");
      if (outMime === "image/jpeg" || fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(f.img, 0, 0);

      activeOutputBlob = await canvasToBlob(c, outMime, qual);
      activeOutputName = f.name.replace(/\.[^.]+$/, "") + `.${outExt}`;
      activePreviewUrl = URL.createObjectURL(activeOutputBlob);

      card.innerHTML = `
        <div class="doc-card-header">
          <div>
            <div class="doc-type-kicker">CONVERTED ${outLabel} PREVIEW</div>
            <div class="doc-brand-name">${esc(activeOutputName)}</div>
            <div class="doc-brand-sub">${f.width}×${f.height}px • ${outLabel} Quality ${Math.round(qual * 100)}% • Fill ${fill.toUpperCase()}</div>
          </div>
          <div class="doc-meta-box">
            <div>Original: <strong>${fmtBytes(f.size)}</strong></div>
            <div>${outLabel} Size: <strong>${fmtBytes(activeOutputBlob.size)}</strong></div>
          </div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Source Format</div><div class="doc-kpi-val" style="font-size:0.95rem;">${esc((f.type || "image").replace("image/", "").toUpperCase())}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Converted ${outLabel}</div><div class="doc-kpi-val">${fmtBytes(activeOutputBlob.size)}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Files Ready</div><div class="doc-kpi-val">${uploadedFiles.length}</div></div>
          </div>
          <div class="sc-before-after-grid">
            <div class="sc-ba-pane">
              <div class="sc-ba-head"><span>${esc(d.lblBefore)}</span><span>${fmtBytes(f.size)}</span></div>
              <img src="${f.dataUrl}" alt="Source Image" />
              <div class="sc-ba-meta">${esc((f.type || "image").replace("image/", "").toUpperCase())} • ${f.width}×${f.height}px</div>
            </div>
            <div class="sc-ba-pane after">
              <div class="sc-ba-head"><span>${esc(d.lblAfter)}</span><span>${fmtBytes(activeOutputBlob.size)}</span></div>
              <img src="${activePreviewUrl}" alt="Converted ${esc(outLabel)} Preview" />
              <div class="sc-ba-meta">${esc(outLabel)} • ${f.width}×${f.height}px</div>
            </div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }
    } catch (err) {
      activeOutputBlob = null;
      const errMsg = (err && err.message) ? err.message : "Could not process this file. Please check that it is valid and not corrupted.";
      if (renderSeq === mySeq) {
        card.innerHTML = `
          <div class="doc-card-header">
            <div>
              <div class="doc-type-kicker">FILE PROCESSING ERROR</div>
              <div class="doc-brand-name">Unable to Process File</div>
              <div class="doc-brand-sub">${esc(errMsg)}</div>
            </div>
          </div>
          <div class="doc-card-body">
            <div class="sc-pdf-warn-box" style="padding:12px 14px;border-radius:10px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;font-size:13px;font-weight:600;">
              ${esc(errMsg)}
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        showToast(errMsg);
      }
    } finally {
      if (dlBtn && renderSeq === mySeq) {
        dlBtn.disabled = !activeOutputBlob;
      }
    }
  }

  // ==================== LANGUAGE SYNC ====================
  function applyLang(lang) {
    const valid = window.SC_I18N_14 ? window.SC_I18N_14.LANG_CODES.includes(lang) : Boolean(PI_I18N[lang]);
    currentLang = valid ? lang : "en";
    if (typeof window.applyPlatformI18n === "function") window.applyPlatformI18n(currentLang);
    const d = tDict();
    const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setTxt("toolProcessBtn", d.btnProcess);
    setTxt("toolDownloadBtn", d.btnDownload);
    setTxt("toolResetBtn", d.btnReset);
    setTxt("secInstructionsTitle", d.secInstructions);
    setTxt("secFaqTitle", d.secFaq);
    setTxt("secRelatedTitle", d.secRelated);
    setTxt("privacyBadgeText", d.privacyBadge);
    const sel = document.getElementById("headerLangSelect");
    if (sel && sel.value !== currentLang) sel.value = currentLang;
    syncProUI();
    processAndRender();
  }

  // ==================== BOOTSTRAP ====================
  function bootPdfImageEngine() {
    const dropzone = document.getElementById("scDropzone");
    const fileInput = document.getElementById("scFileInput");

    if (dropzone && fileInput) {
      fileInput.addEventListener("change", (e) => {
        if (e.target.files?.length) ingestFiles(e.target.files);
      });
      ["dragenter", "dragover"].forEach((ev) => {
        dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.add("drag-over"); });
      });
      ["dragleave", "drop"].forEach((ev) => {
        dropzone.addEventListener(ev, (e) => { e.preventDefault(); dropzone.classList.remove("drag-over"); });
      });
      dropzone.addEventListener("drop", (e) => {
        if (e.dataTransfer?.files?.length) ingestFiles(e.dataTransfer.files);
      });
    }

    // Load Sample File helper
    document.getElementById("loadSampleBtn")?.addEventListener("click", async () => {
      if (TOOL_ID === "jpg-to-pdf-converter") {
        const f1 = await createSampleImageFile("Invoice Page 1", "#0284c7", "#1e3a8a");
        const f2 = await createSampleImageFile("Receipt Page 2", "#0ea5e9", "#0369a1");
        await ingestFiles([f1, f2]);
      } else if (TOOL_ID === "pdf-merger") {
        const p1 = await createSamplePdfFile("Proposal-Part1.pdf", ["Proposal Cover", "Scope & Pricing"]);
        const p2 = await createSamplePdfFile("Terms-Part2.pdf", ["Payment Schedule & Sign-Off"]);
        await ingestFiles([p1, p2]);
      } else if (TOOL_ID === "pdf-compressor" || TOOL_ID === "pdf-splitter") {
        const p = await createSamplePdfFile("JapiKit-4Page-Doc.pdf", ["Executive Summary", "Deliverables", "Pricing Table", "Terms & Signatures"]);
        await ingestFiles([p]);
      } else if (TOOL_ID === "png-to-jpg-converter") {
        const img = await createSampleImageFile("Transparent Logo", "#0284c7", "#2563eb", true);
        await ingestFiles([img]);
      } else {
        const img = await createSampleImageFile("JapiKit Photo", "#0284c7", "#1d4ed8", false);
        await ingestFiles([img]);
      }
      showToast(tDict().toastSample);
    });

    // Segmented controls
    document.querySelectorAll(".calc-seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hidden = document.getElementById(btn.dataset.target);
        if (hidden) hidden.value = btn.dataset.val;
        btn.parentElement?.querySelectorAll(".calc-seg-btn").forEach((b) => {
          const act = b === btn;
          b.classList.toggle("active", act);
          b.setAttribute("aria-pressed", act ? "true" : "false");
        });
        if (TOOL_ID === "image-resizer") {
          const isPx = valOf("resizeMode", "px") === "px";
          const pxWrap = document.getElementById("wrapResizePx");
          const pctWrap = document.getElementById("wrapResizePct");
          if (pxWrap) pxWrap.style.display = isPx ? "" : "none";
          if (pctWrap) pctWrap.style.display = isPx ? "none" : "";
        }
        processAndRender();
      });
    });

    // Range slider value badges
    document.querySelectorAll("input[type='range'][data-val-id]").forEach((rng) => {
      const sync = () => {
        const target = document.getElementById(rng.dataset.valId);
        if (target) target.textContent = rng.value + (rng.dataset.suffix || "%");
      };
      sync();
      rng.addEventListener("input", () => { sync(); processAndRender(); });
    });

    // Aspect ratio lock for Image Resizer
    if (TOOL_ID === "image-resizer") {
      const wEl = document.getElementById("resizeW");
      const hEl = document.getElementById("resizeH");
      wEl?.addEventListener("input", () => {
        const wNum = num(wEl.value, NaN);
        if (checkedOf("lockAspect") && uploadedFiles[0] && uploadedFiles[0].width > 0 && Number.isFinite(wNum) && Math.round(wNum) >= 1) {
          const ratio = uploadedFiles[0].height / uploadedFiles[0].width;
          if (hEl) hEl.value = Math.min(6000, Math.max(1, Math.round(Math.round(wNum) * ratio)));
        }
        processAndRender();
      });
      hEl?.addEventListener("input", () => {
        const hNum = num(hEl.value, NaN);
        if (checkedOf("lockAspect") && uploadedFiles[0] && uploadedFiles[0].height > 0 && Number.isFinite(hNum) && Math.round(hNum) >= 1) {
          const ratio = uploadedFiles[0].width / uploadedFiles[0].height;
          if (wEl) wEl.value = Math.min(6000, Math.max(1, Math.round(Math.round(hNum) * ratio)));
        }
        processAndRender();
      });
    }

    // PDF Splitter quick preset chips
    document.querySelectorAll("[data-split-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const maxP = uploadedFiles[0]?.pageCount || 4;
        const inp = document.getElementById("splitRange");
        if (!inp) return;
        const p = btn.dataset.splitPreset;
        if (p === "first") inp.value = `1-${Math.max(1, Math.ceil(maxP / 2))}`;
        else if (p === "odd") inp.value = Array.from({ length: maxP }, (_, i) => i + 1).filter((n) => n % 2 === 1).join(", ");
        else if (p === "even") inp.value = Array.from({ length: maxP }, (_, i) => i + 1).filter((n) => n % 2 === 0).join(", ") || "1";
        else inp.value = `1-${maxP}`;
        processAndRender();
      });
    });

    // Bind remaining form inputs
    const form = document.getElementById("toolEditorForm");
    const defaultSnapshot = {};
    if (form) {
      form.querySelectorAll("input, select, textarea").forEach((el) => {
        if (!el.id || el.type === "file") return;
        defaultSnapshot[el.id] = el.type === "checkbox" ? el.checked : el.value;
        if (el.id !== "resizeW" && el.id !== "resizeH" && el.type !== "range") {
          el.addEventListener("input", processAndRender);
          el.addEventListener("change", processAndRender);
        }
      });
    }

    document.getElementById("toolProcessBtn")?.addEventListener("click", async () => {
      await processAndRender();
      showToast(uploadedFiles.length ? "✓ Preview updated!" : "Upload a file or click Try Sample first.");
    });

    async function runPdfImageDownload(forceFreeFallback = false, maxOverride = null) {
      if (!activeOutputBlob) return;
      const limitCount = maxOverride != null && IS_MULTI
        ? Math.min(maxOverride, uploadedFiles.length)
        : (forceFreeFallback && IS_MULTI ? Math.min(FREE_BATCH_LIMIT, uploadedFiles.length) : uploadedFiles.length);
      const filesToExport = uploadedFiles.slice(0, limitCount);

      // Passport Photo free fallback -> Single photo
      if (forceFreeFallback && TOOL_ID === "passport-photo-maker" && lastFreeFallbackBlob) {
        triggerBlobDownload(lastFreeFallbackBlob, lastFreeFallbackName || "japikit-passport-single.jpg");
        showToast("✓ Downloaded free single passport photo!");
        return;
      }

      // Target KB/DPI free fallback -> Standard manual quality blob
      if (forceFreeFallback && !isPresetFree(activeTargetPreset) && lastFreeFallbackBlob && filesToExport.length <= 1) {
        triggerBlobDownload(lastFreeFallbackBlob, lastFreeFallbackName || activeOutputName);
        showToast("✓ Downloaded free standard-quality file!");
        return;
      }

      // Extended Batch Download for JPG-to-PDF when capped to Free 3 files
      if (forceFreeFallback && TOOL_ID === "jpg-to-pdf-converter" && uploadedFiles.length > FREE_BATCH_LIMIT) {
        const orientation = valOf("pdfOrientation", "portrait");
        const marginPx = num(valOf("pdfMargin", "24"), 24);
        const jpegItems = [];
        for (const f of filesToExport) {
          const c = document.createElement("canvas");
          c.width = f.width; c.height = f.height;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(f.img, 0, 0);
          const du = c.toDataURL("image/jpeg", 0.92);
          jpegItems.push({ w: c.width, h: c.height, bytes: dataUrlToUint8Array(du) });
        }
        const freePdfBlob = buildSimpleJpegPdfFallback(jpegItems, orientation, marginPx);
        triggerBlobDownload(freePdfBlob, "japikit-images-to-pdf-free-3pages.pdf");
        showToast(`✓ Downloaded free 3-page PDF (${FREE_BATCH_LIMIT} files)!`);
        return;
      }

      // Extended Batch Download for multi-image tools
      if (["png-to-jpg-converter", "image-to-jpg-converter"].includes(TOOL_ID) && filesToExport.length > 1) {
        const outMime = window.SC_IMAGE_OUTPUT_FORMAT === "image/webp" ? "image/webp" : "image/jpeg";
        const outExt = outMime === "image/webp" ? "webp" : "jpg";
        const fill = valOf("jpgFillColor", "#ffffff");
        const qual = Math.min(1, Math.max(0.2, num(valOf("jpgQuality", "90"), 90) / 100));
        for (const f of filesToExport) {
          const c = document.createElement("canvas");
          c.width = f.width; c.height = f.height;
          const ctx = c.getContext("2d");
          ctx.fillStyle = fill;
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(f.img, 0, 0);
          const b = await canvasToBlob(c, outMime, qual);
          triggerBlobDownload(b, f.name.replace(/\.[^.]+$/, "") + `.${outExt}`);
        }
        showToast(`✓ Downloaded ${filesToExport.length} ${outExt.toUpperCase()} files!`);
        return;
      }

      if (TOOL_ID === "image-compressor" && filesToExport.length > 1) {
        const qual = Math.min(1, Math.max(0.1, num(valOf("imgQuality", "75"), 75) / 100));
        const fmt = valOf("imgFormat", "image/jpeg");
        const targetKBNum = ((isPresetFree(activeTargetPreset) || !forceFreeFallback) && ["20", "50", "100", "200"].includes(activeTargetPreset)) ? Number(activeTargetPreset) : 0;
        const is300 = !forceFreeFallback && activeTargetPreset === "300dpi";
        const ext = (targetKBNum || is300) ? "jpg" : (fmt === "image/webp" ? "webp" : "jpg");
        for (const f of filesToExport) {
          const c = document.createElement("canvas");
          c.width = f.width; c.height = f.height;
          const ctx = c.getContext("2d");
          if (fmt === "image/jpeg" || targetKBNum || is300) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height); }
          ctx.drawImage(f.img, 0, 0);
          let b = targetKBNum ? (await compressCanvasToTargetKB(c, fmt, targetKBNum)).blob : await canvasToBlob(c, is300 ? "image/jpeg" : fmt, qual);
          if (is300) b = await patchJpegDpi(b, 300);
          triggerBlobDownload(b, f.name.replace(/\.[^.]+$/, "") + `-compressed.${ext}`);
        }
        showToast(`✓ Downloaded ${filesToExport.length} compressed images!`);
        return;
      }

      if (TOOL_ID === "image-resizer" && filesToExport.length > 1) {
        const mode = valOf("resizeMode", "px");
        const fmt = valOf("resizeFormat", "image/png");
        const targetKBNum = ((isPresetFree(activeTargetPreset) || !forceFreeFallback) && ["20", "50", "100", "200"].includes(activeTargetPreset)) ? Number(activeTargetPreset) : 0;
        const is300 = !forceFreeFallback && activeTargetPreset === "300dpi";
        const ext = (targetKBNum || is300) ? "jpg" : (fmt === "image/jpeg" ? "jpg" : (fmt === "image/webp" ? "webp" : "png"));
        for (const f of filesToExport) {
          let w = f.width, h = f.height;
          if (mode === "pct") {
            const pctNum = num(valOf("resizePct", "50").trim(), NaN);
            if (!Number.isFinite(pctNum) || pctNum <= 0) { showToast("Enter a scale percentage > 0%."); return; }
            const sc = Math.min(400, Math.max(5, pctNum)) / 100;
            w = Math.max(1, Math.round(f.width * sc));
            h = Math.max(1, Math.round(f.height * sc));
          } else {
            const wNum = num(valOf("resizeW", "").trim(), NaN);
            const hNum = num(valOf("resizeH", "").trim(), NaN);
            if (!Number.isFinite(wNum) || !Number.isFinite(hNum) || Math.round(wNum) < 1 || Math.round(hNum) < 1) {
              showToast("Enter positive Width and Height values (≥ 1 px).");
              return;
            }
            w = Math.min(6000, Math.round(wNum));
            h = Math.min(6000, Math.round(hNum));
          }
          const c = document.createElement("canvas");
          c.width = w; c.height = h;
          const ctx = c.getContext("2d");
          if (fmt === "image/jpeg" || targetKBNum || is300) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
          ctx.drawImage(f.img, 0, 0, w, h);
          let b = targetKBNum ? (await compressCanvasToTargetKB(c, "image/jpeg", targetKBNum)).blob : await canvasToBlob(c, is300 ? "image/jpeg" : fmt, 0.92);
          if (is300) b = await patchJpegDpi(b, 300);
          triggerBlobDownload(b, f.name.replace(/\.[^.]+$/, "") + `-${w}x${h}.${ext}`);
        }
        showToast(`✓ Downloaded ${filesToExport.length} resized images!`);
        return;
      }

      triggerBlobDownload(activeOutputBlob, activeOutputName);
      showToast(`✓ Downloaded ${activeOutputName}`);
    }

    document.getElementById("toolDownloadBtn")?.addEventListener("click", async () => {
      if (!activeOutputBlob) return;
      const pro = isProUnlocked();
      const agency = isAgencyUnlocked();

      // Agency 50-file extended batch gate (> 25 files)
      if (IS_MULTI && uploadedFiles.length > PRO_BATCH_LIMIT && !agency) {
        const fallbackCap = pro ? PRO_BATCH_LIMIT : FREE_BATCH_LIMIT;
        openProModal({
          targetTier: "agency",
          featureTitle: `50-File Agency Batch Queue (${uploadedFiles.length} Files Queued)`,
          featureDesc: pro
            ? `Solo Pro exports up to ${PRO_BATCH_LIMIT} files per batch. Upgrade to Agency / Team Pack ($12 / ₹800 diff) to bulk-export up to ${AGENCY_BATCH_LIMIT} files in one click.`
            : `Free tier exports ${FREE_BATCH_LIMIT} files (Solo Pro: ${PRO_BATCH_LIMIT}). Unlock Agency / Team Pack ($19 / ₹1,299 one-time) to bulk-export up to ${AGENCY_BATCH_LIMIT} files in one click.`,
          freeFallbackLabel: pro
            ? `Download Solo Batch (First ${PRO_BATCH_LIMIT} Files)`
            : `Download Free (First ${FREE_BATCH_LIMIT} Files)`,
          onFreeFallback: () => runPdfImageDownload(!pro, fallbackCap),
          onUnlocked: () => runPdfImageDownload(false, isAgencyUnlocked() ? AGENCY_BATCH_LIMIT : PRO_BATCH_LIMIT)
        });
        return;
      }

      if (!pro) {
        const isPassportSheet = TOOL_ID === "passport-photo-maker" && valOf("ppLayout", "single") === "sheet";
        const isProBatch = IS_MULTI && uploadedFiles.length > FREE_BATCH_LIMIT;
        const isProPreset = HAS_TARGET_PRESETS && !isPresetFree(activeTargetPreset);

        if (isPassportSheet) {
          openProModal({
            featureTitle: `Multi-Copy Print Sheet (${valOf("ppSheetPaper", "4x6").toUpperCase()} • ${valOf("ppSheetCopies", "8")} Copies)`,
            featureDesc: "Unlock Pro ($7 / ₹499 one-time) to download ready-to-print A4 and 4×6 multi-photo sheets with cutting guides, or download your free single photo.",
            freeFallbackLabel: "Download Free (Single Passport Photo)",
            onFreeFallback: () => runPdfImageDownload(true),
            onUnlocked: () => runPdfImageDownload(false)
          });
          return;
        }
        if (isProBatch) {
          openProModal({
            featureTitle: `Extended Batch Export (${uploadedFiles.length} Files Queued)`,
            featureDesc: `Free tier processes up to ${FREE_BATCH_LIMIT} files at once. Unlock Solo Pro ($7 / ₹499) for ${PRO_BATCH_LIMIT} files or Agency Pack ($19 / ₹1,299) for ${AGENCY_BATCH_LIMIT} files.`,
            freeFallbackLabel: `Download Free (First ${FREE_BATCH_LIMIT} Files)`,
            onFreeFallback: () => runPdfImageDownload(true, FREE_BATCH_LIMIT),
            onUnlocked: () => runPdfImageDownload(false, isAgencyUnlocked() ? AGENCY_BATCH_LIMIT : PRO_BATCH_LIMIT)
          });
          return;
        }
        if (isProPreset) {
          const label = activeTargetPreset === "300dpi" ? "300 DPI Print Metadata" : `Exact ≤ ${activeTargetPreset} KB Portal Target`;
          const desc = TOOL_ID === "pdf-compressor"
            ? "Unlock Pro ($7 / ₹499 one-time) for ≤ 20 KB and ≤ 50 KB PDF presets (100 KB and 200 KB PDF presets stay free), or download free at standard quality."
            : "Unlock Pro ($7 / ₹499 one-time) for ≤ 20 KB, 100 KB, 200 KB, and 300 DPI image presets (≤ 50 KB image preset stays free), or download free at standard quality.";
          openProModal({
            featureTitle: `Pro Portal Preset: ${label}`,
            featureDesc: desc,
            freeFallbackLabel: "Download Free (Standard Quality)",
            onFreeFallback: () => runPdfImageDownload(true),
            onUnlocked: () => runPdfImageDownload(false)
          });
          return;
        }
      }
      await runPdfImageDownload(false);
    });

    document.getElementById("toolResetBtn")?.addEventListener("click", () => {
      uploadedFiles = [];
      if (fileInput) fileInput.value = "";
      Object.entries(defaultSnapshot).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (el.type === "checkbox") el.checked = val;
        else el.value = val;
      });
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
      if (TOOL_ID === "image-resizer") {
        const pxWrap = document.getElementById("wrapResizePx");
        const pctWrap = document.getElementById("wrapResizePct");
        if (pxWrap) pxWrap.style.display = "";
        if (pctWrap) pctWrap.style.display = "none";
      }
      document.querySelectorAll("input[type='range'][data-val-id]").forEach((rng) => {
        const target = document.getElementById(rng.dataset.valId);
        if (target) target.textContent = rng.value + (rng.dataset.suffix || "%");
      });
      renderFileQueue();
      activeTargetPreset = String(window.SC_DEFAULT_TARGET_PRESET || "off");
      document.querySelectorAll("[data-target-preset]").forEach((b) => b.classList.toggle("active", b.dataset.targetPreset === activeTargetPreset));
      processAndRender();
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

    mountPdfImageProControls();

    window.addEventListener("japikit:prochange", () => {
      syncProUI();
      renderFileQueue();
      processAndRender();
    });

    // Keep PDF/Image action bar focused strictly on Download + Reset (no receipt/display clutter)
    const procBtn = document.getElementById("toolProcessBtn");
    if (procBtn) procBtn.remove();
    const actGrid = document.querySelector(".tool-actions-grid");
    if (actGrid) actGrid.classList.add("cols-2");

    syncProUI();
    const savedLang = typeof window.getSavedJapiKitLang === "function" ? window.getSavedJapiKitLang() : "en";
    applyLang(savedLang || "en");
  }

  bootPdfImageEngine();
})();
