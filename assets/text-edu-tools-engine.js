/* ==========================================================================
   JapiKit — 8 Text Tools & 4 Education Tools Engine (100% Client-Side)
   Edge-case hardened against empty inputs, zero/negative values, NaN & Infinity
   5-Language i18n (EN/HI/ES/FR/DE) + localStorage sync + Pro Unlock
   ========================================================================== */
(function () {
  "use strict";

  const TOOL_ID = window.SC_TOOL_ID || "";
  if (!TOOL_ID) return;

  const PRO_KEY_STORAGE = "japikit_pro_unlocked";
  const VALID_PRO_KEYS = ["SCOPEPRO2026", "SCOPE-PRO-2026", "JAPIKITPRO", "JAPIKITPRO2026", "JAPIKIT-PRO-2026"];

  const TE_I18N = {
    en: { btnCalc: "⚡ Calculate", btnGen: "⚡ Generate", btnCopy: "📋 Copy Result", btnCopied: "✓ Copied!", btnReset: "↺ Reset", toastUpdated: "✓ Result updated!", toastCopied: "✓ Result copied to clipboard!", toastReset: "↺ Reset to defaults", secInstructions: "How to Use This Tool", secFaq: "Frequently Asked Questions", secRelated: "Related Tools", proUnlock: "✦ Activate Pro", proActive: "✓ Pro Active", proMobile: "✦ Pro", proMobileActive: "✓ Pro", footerNote: "Processed Locally in Browser • JapiKit" },
    hi: { btnCalc: "⚡ गणना करें", btnGen: "⚡ जनरेट करें", btnCopy: "📋 परिणाम कॉपी करें", btnCopied: "✓ कॉपी हो गया!", btnReset: "↺ रीसेट", toastUpdated: "✓ परिणाम अपडेट हो गया!", toastCopied: "✓ परिणाम कॉपी हो गया!", toastReset: "↺ डिफ़ॉल्ट पर रीसेट हो गया", secInstructions: "इस टूल का उपयोग कैसे करें", secFaq: "अक्सर पूछे जाने वाले प्रश्न", secRelated: "संबंधित टूल्स", proUnlock: "✦ Pro अनलॉक करें", proActive: "✓ Pro सक्रिय", proMobile: "✦ Pro", proMobileActive: "✓ Pro", footerNote: "ब्राउज़र में स्थानीय प्रोसेसिंग • JapiKit" },
    es: { btnCalc: "⚡ Calcular", btnGen: "⚡ Generar", btnCopy: "📋 Copiar Resultado", btnCopied: "✓ ¡Copiado!", btnReset: "↺ Reiniciar", toastUpdated: "✓ ¡Resultado actualizado!", toastCopied: "✓ ¡Copiado al portapapeles!", toastReset: "↺ Restablecido", secInstructions: "Cómo usar esta herramienta", secFaq: "Preguntas Frecuentes", secRelated: "Herramientas Relacionadas", proUnlock: "✦ Activar Pro", proActive: "✓ Pro Activo", proMobile: "✦ Pro", proMobileActive: "✓ Pro", footerNote: "Procesado localmente en el navegador • JapiKit" },
    fr: { btnCalc: "⚡ Calculer", btnGen: "⚡ Générer", btnCopy: "📋 Copier le Résultat", btnCopied: "✓ Copié !", btnReset: "↺ Réinitialiser", toastUpdated: "✓ Résultat mis à jour !", toastCopied: "✓ Copié dans le presse-papiers !", toastReset: "↺ Réinitialisé", secInstructions: "Comment utiliser cet outil", secFaq: "Questions Fréquentes", secRelated: "Outils Associés", proUnlock: "✦ Activer Pro", proActive: "✓ Pro Actif", proMobile: "✦ Pro", proMobileActive: "✓ Pro", footerNote: "Traité localement dans le navigateur • JapiKit" },
    de: { btnCalc: "⚡ Berechnen", btnGen: "⚡ Generieren", btnCopy: "📋 Ergebnis kopieren", btnCopied: "✓ Kopiert!", btnReset: "↺ Zurücksetzen", toastUpdated: "✓ Ergebnis aktualisiert!", toastCopied: "✓ In Zwischenablage kopiert!", toastReset: "↺ Zurückgesetzt", secInstructions: "Anleitung für dieses Tool", secFaq: "Häufig gestellte Fragen", secRelated: "Verwandte Tools", proUnlock: "✦ Pro aktivieren", proActive: "✓ Pro Aktiv", proMobile: "✦ Pro", proMobileActive: "✓ Pro", footerNote: "Lokal im Browser verarbeitet • JapiKit" }
  };
  const IS_EDU_TOOL = ["cgpa-calculator", "gpa-calculator", "marks-calculator", "study-time-calculator"].includes(TOOL_ID);

  let currentLang = "en";
  let lastCopyText = "";
  let eduRows = [];

  function tDict() {
    if (window.SC_I18N_14 && typeof window.SC_I18N_14.resolveDict === "function") {
      return window.SC_I18N_14.resolveDict(TE_I18N, currentLang, "textEdu");
    }
    return TE_I18N[currentLang] || TE_I18N.en;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function valOf(id, fb = "") { const e = document.getElementById(id); return e ? e.value : fb; }
  function num(v, fb = 0) { const n = parseFloat(v); return Number.isFinite(n) ? n : fb; }
  function nonNeg(v) { return Math.max(0, num(v, 0)); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, num(v, lo))); }
  function checkedOf(id) { const e = document.getElementById(id); return !!(e && e.checked); }

  function showToast(msg) {
    const el = document.getElementById("toolToast");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ""; }, 3000);
  }
  window.showToast = showToast;

  function isProUnlocked() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.isPro === "function") return window.SC_PRO_MGR.isPro();
    try { return localStorage.getItem(PRO_KEY_STORAGE) === "true"; } catch { return false; }
  }
  function syncProUI() {
    if (window.SC_PRO_MGR && typeof window.SC_PRO_MGR.syncUI === "function") {
      window.SC_PRO_MGR.syncUI();
      return;
    }
    const u = isProUnlocked();
    document.body.classList.toggle("pro-unlocked", u);
    const d = tDict();
    const btn = document.getElementById("proUnlockBtn");
    const desk = document.getElementById("proUnlockDesktopText");
    const mob = document.getElementById("proUnlockMobileText");
    if (btn) btn.classList.toggle("is-pro-active", u);
    if (desk) desk.textContent = u ? d.proActive : d.proUnlock;
    if (mob) mob.textContent = u ? d.proMobileActive : d.proMobile;
    if (window.SC_SEO && typeof window.SC_SEO.initAdSlots === "function") window.SC_SEO.initAdSlots();
  }
  function openProModal() { document.getElementById("proModal")?.classList.add("open"); }
  function closeProModal() { document.getElementById("proModal")?.classList.remove("open"); }
  function unlockProNow() {
    try { localStorage.setItem(PRO_KEY_STORAGE, "true"); } catch {}
    syncProUI();
    closeProModal();
    renderTool();
    showToast("✓ JapiKit Pro unlocked!");
  }

  // ==================== UNICODE FANCY TEXT CONVERTER ====================
  function mapUnicode(str, upperStart, lowerStart, digitStart) {
    return Array.from(str).map((ch) => {
      const code = ch.charCodeAt(0);
      if (upperStart && code >= 65 && code <= 90) return String.fromCodePoint(upperStart + (code - 65));
      if (lowerStart && code >= 97 && code <= 122) return String.fromCodePoint(lowerStart + (code - 97));
      if (digitStart && code >= 48 && code <= 57) return String.fromCodePoint(digitStart + (code - 48));
      return ch;
    }).join("");
  }

  function toSmallCaps(str) {
    const map = { a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ꜰ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"s",t:"ᴛ",u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ" };
    return Array.from(str).map((c) => map[c.toLowerCase()] || c).join("");
  }

  // ==================== LOREM IPSUM CORPUS ====================
  const LOREM_SENTENCES = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
    "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.",
    "Totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
    "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos.",
    "Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit."
  ];

  // ==================== EDUCATION DYNAMIC ROWS ====================
  function getDefaultEduRows() {
    if (TOOL_ID === "cgpa-calculator") {
      return [
        { name: "Semester 1", grade: 8.6, credits: 20 },
        { name: "Semester 2", grade: 8.9, credits: 22 },
        { name: "Semester 3", grade: 9.1, credits: 21 },
        { name: "Semester 4", grade: 8.8, credits: 22 }
      ];
    }
    if (TOOL_ID === "gpa-calculator") {
      return [
        { name: "Mathematics", grade: 4.0, credits: 4 },
        { name: "Computer Science", grade: 3.7, credits: 4 },
        { name: "Physics", grade: 3.3, credits: 3 },
        { name: "English Writing", grade: 3.7, credits: 3 }
      ];
    }
    if (TOOL_ID === "marks-calculator") {
      return [
        { name: "Mathematics", obtained: 92, max: 100 },
        { name: "Science", obtained: 88, max: 100 },
        { name: "English", obtained: 85, max: 100 },
        { name: "Social Studies", obtained: 90, max: 100 },
        { name: "Computer Applications", obtained: 95, max: 100 }
      ];
    }
    return [];
  }

  function renderEduRowsEditor() {
    const wrap = document.getElementById("eduRowsContainer");
    if (!wrap) return;
    wrap.innerHTML = "";
    eduRows.forEach((r, idx) => {
      const row = document.createElement("div");
      row.className = "line-item-row cols-3";
      if (TOOL_ID === "cgpa-calculator") {
        row.innerHTML = `
          <input type="text" data-idx="${idx}" data-field="name" value="${esc(r.name)}" placeholder="Semester" />
          <input type="number" data-idx="${idx}" data-field="grade" value="${esc(r.grade)}" min="0" max="10" step="0.01" placeholder="SGPA" />
          <input type="number" data-idx="${idx}" data-field="credits" value="${esc(r.credits)}" min="0" step="any" placeholder="Credits" />
          <button type="button" class="line-item-del" data-del="${idx}" aria-label="Remove">&times;</button>
        `;
      } else if (TOOL_ID === "gpa-calculator") {
        const opts = [
          [4.0,"A (4.0)"],[3.7,"A- (3.7)"],[3.3,"B+ (3.3)"],[3.0,"B (3.0)"],
          [2.7,"B- (2.7)"],[2.3,"C+ (2.3)"],[2.0,"C (2.0)"],[1.0,"D (1.0)"],[0.0,"F (0.0)"]
        ];
        row.innerHTML = `
          <input type="text" data-idx="${idx}" data-field="name" value="${esc(r.name)}" placeholder="Course" />
          <select data-idx="${idx}" data-field="grade">${opts.map(([v, lbl]) => `<option value="${v}" ${Math.abs(num(r.grade) - v) < 0.05 ? "selected" : ""}>${lbl}</option>`).join("")}</select>
          <input type="number" data-idx="${idx}" data-field="credits" value="${esc(r.credits)}" min="0" step="any" placeholder="Credits" />
          <button type="button" class="line-item-del" data-del="${idx}" aria-label="Remove">&times;</button>
        `;
      } else if (TOOL_ID === "marks-calculator") {
        row.innerHTML = `
          <input type="text" data-idx="${idx}" data-field="name" value="${esc(r.name)}" placeholder="Subject" />
          <input type="number" data-idx="${idx}" data-field="obtained" value="${esc(r.obtained)}" min="0" step="any" placeholder="Obtained" />
          <input type="number" data-idx="${idx}" data-field="max" value="${esc(r.max)}" min="1" step="any" placeholder="Max" />
          <button type="button" class="line-item-del" data-del="${idx}" aria-label="Remove">&times;</button>
        `;
      }
      wrap.appendChild(row);
    });

    wrap.querySelectorAll("input, select").forEach((el) => {
      const handler = () => {
        const i = Number(el.dataset.idx);
        const f = el.dataset.field;
        if (eduRows[i]) {
          eduRows[i][f] = el.type === "text" ? el.value : nonNeg(el.value);
          renderTool();
        }
      };
      el.addEventListener("input", handler);
      el.addEventListener("change", handler);
    });

    wrap.querySelectorAll(".line-item-del").forEach((b) => {
      b.addEventListener("click", () => {
        if (eduRows.length <= 1) return;
        eduRows.splice(Number(b.dataset.del), 1);
        renderEduRowsEditor();
        renderTool();
      });
    });
  }

  // ==================== MAIN RENDERER (12 TOOLS) ====================
  function renderTool() {
    const card = document.getElementById("toolPreviewCard");
    if (!card) return;
    card.classList.add("result-panel-mode");
    const d = tDict();
    const wmHtml = ""; // 100% Free Text & Education Tool — zero watermarks, zero paywalls

    // ---- 1. WORD COUNTER ----
    if (TOOL_ID === "word-counter") {
      const txt = valOf("textInput", "");
      const trimmed = txt.trim();
      const words = trimmed ? trimmed.split(/\s+/).length : 0;
      const chars = txt.length;
      const charsNoSpace = txt.replace(/\s/g, "").length;
      const sentences = trimmed ? (trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).filter((s) => s.trim()).length : 0;
      const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
      const readMin = words === 0 ? "0 sec" : (words < 200 ? `${Math.max(1, Math.round((words / 200) * 60))} sec` : `${(words / 200).toFixed(1)} min`);
      const speakMin = words === 0 ? "0 sec" : (words < 130 ? `${Math.max(1, Math.round((words / 130) * 60))} sec` : `${(words / 130).toFixed(1)} min`);
      lastCopyText = `Words: ${words}\nCharacters: ${chars} (No Spaces: ${charsNoSpace})\nSentences: ${sentences}\nParagraphs: ${paragraphs}\nReading Time: ${readMin}`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div><div class="doc-type-kicker">LIVE WORD COUNT ANALYSIS</div><div class="doc-brand-name">${words.toLocaleString("en-IN")} Words</div><div class="doc-brand-sub">${chars.toLocaleString("en-IN")} characters • Reading time ~${readMin}</div></div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Words</div><div class="doc-kpi-val">${words}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Characters</div><div class="doc-kpi-val">${chars}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">No Spaces</div><div class="doc-kpi-val">${charsNoSpace}</div></div>
          </div>
          <table class="doc-table">
            <tbody>
              <tr><td>Sentences</td><td class="num"><strong>${sentences}</strong></td></tr>
              <tr><td>Paragraphs</td><td class="num"><strong>${paragraphs}</strong></td></tr>
              <tr><td>Avg. Reading Time (200 wpm)</td><td class="num"><strong>${readMin}</strong></td></tr>
              <tr><td>Avg. Speaking Time (130 wpm)</td><td class="num"><strong>${speakMin}</strong></td></tr>
            </tbody>
          </table>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 2. CHARACTER COUNTER ----
    if (TOOL_ID === "character-counter") {
      const txt = valOf("textInput", "");
      const chars = txt.length;
      const noSpace = txt.replace(/\s/g, "").length;
      const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
      const lines = txt ? txt.split(/\r?\n/).length : 0;
      const limits = [
        ["Google SEO Title", 60],
        ["Meta Description", 160],
        ["X / Twitter Post", 280],
        ["LinkedIn Post", 3000]
      ];
      lastCopyText = `Characters: ${chars} | Without Spaces: ${noSpace} | Words: ${words} | Lines: ${lines}`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div><div class="doc-type-kicker">CHARACTER &amp; LIMIT TRACKER</div><div class="doc-brand-name">${chars.toLocaleString("en-IN")} Characters</div><div class="doc-brand-sub">${noSpace} without spaces • ${words} words • ${lines} lines</div></div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Characters</div><div class="doc-kpi-val">${chars}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">No Spaces</div><div class="doc-kpi-val">${noSpace}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Lines</div><div class="doc-kpi-val">${lines}</div></div>
          </div>
          <table class="doc-table">
            <thead><tr><th>Platform Limit</th><th class="num">Used / Max</th><th class="num">Status</th></tr></thead>
            <tbody>
              ${limits.map(([lbl, max]) => `
                <tr>
                  <td>${lbl}</td>
                  <td class="num">${chars} / ${max}</td>
                  <td class="num"><strong style="color:${chars <= max ? "#059669" : "#dc2626"};">${chars <= max ? `${max - chars} left` : `Over by ${chars - max}`}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 3. CASE CONVERTER ----
    if (TOOL_ID === "case-converter") {
      const raw = valOf("textInput", "");
      const mode = valOf("caseMode", "title");
      let out = raw;
      if (mode === "upper") out = raw.toUpperCase();
      else if (mode === "lower") out = raw.toLowerCase();
      else if (mode === "title") out = raw.toLowerCase().replace(/(^|\s|[-/])(\S)/g, (_, sp, ch) => sp + ch.toUpperCase());
      else if (mode === "sentence") out = raw.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (m) => m.toUpperCase());
      else if (mode === "camel") {
        const w = raw.trim().toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
        out = w.map((x, i) => (i === 0 ? x : x[0].toUpperCase() + x.slice(1))).join("");
      } else if (mode === "snake") {
        out = raw.trim().toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join("_");
      } else if (mode === "kebab") {
        out = raw.trim().toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join("-");
      }
      lastCopyText = out;
      card.innerHTML = `
        <div class="doc-card-header"><div><div class="doc-type-kicker">CONVERTED TEXT OUTPUT</div><div class="doc-brand-name" style="text-transform:capitalize;">${esc(mode)} Case</div><div class="doc-brand-sub">${out.length} characters ready to copy</div></div></div>
        <div class="doc-card-body"><div class="sc-output-box" id="generatedOutputText" style="white-space:pre-wrap; font-size:14px;">${esc(out || "(Enter text on the left)")}</div></div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 4. TEXT REPEATER ----
    if (TOOL_ID === "text-repeater") {
      const raw = valOf("textInput", "JapiKit");
      const count = Math.round(clamp(valOf("repeatCount", "5"), 1, 500));
      const sepType = valOf("repeatSep", "newline");
      const sep = sepType === "newline" ? "\n" : (sepType === "space" ? " " : (sepType === "comma" ? ", " : ""));
      const out = raw ? Array.from({ length: count }, () => raw).join(sep) : "";
      lastCopyText = out;
      card.innerHTML = `
        <div class="doc-card-header"><div><div class="doc-type-kicker">REPEATED TEXT OUTPUT</div><div class="doc-brand-name">Repeated ${count}×</div><div class="doc-brand-sub">${out.length.toLocaleString("en-IN")} total characters</div></div></div>
        <div class="doc-card-body"><div class="sc-output-box" id="generatedOutputText" style="white-space:pre-wrap; font-size:13.5px;">${esc(out || "(Enter text to repeat)")}</div></div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 5. DUPLICATE LINE REMOVER ----
    if (TOOL_ID === "duplicate-line-remover") {
      const raw = valOf("textInput", "");
      const caseSens = checkedOf("dedupeCase");
      const trimWs = checkedOf("dedupeTrim");
      const dropEmpty = checkedOf("dedupeEmpty");
      const lines = raw ? raw.split(/\r?\n/) : [];
      const seen = new Set();
      const kept = [];
      for (const line of lines) {
        const clean = trimWs ? line.trim() : line;
        if (dropEmpty && !clean) continue;
        const key = caseSens ? clean : clean.toLowerCase();
        if (!seen.has(key)) { seen.add(key); kept.push(clean); }
      }
      const removed = Math.max(0, lines.length - kept.length);
      const out = kept.join("\n");
      lastCopyText = out;
      card.innerHTML = `
        <div class="doc-card-header"><div><div class="doc-type-kicker">DEDUPLICATED LINES</div><div class="doc-brand-name">${kept.length} Unique Lines</div><div class="doc-brand-sub">${removed} duplicate/blank lines removed from ${lines.length} input lines</div></div></div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box"><div class="doc-kpi-label">Input Lines</div><div class="doc-kpi-val">${lines.length}</div></div>
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Unique Kept</div><div class="doc-kpi-val">${kept.length}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Removed</div><div class="doc-kpi-val">${removed}</div></div>
          </div>
          <div class="sc-output-box" id="generatedOutputText" style="white-space:pre-wrap; font-size:13.5px;">${esc(out || "(Paste lines on the left)")}</div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 6. FANCY TEXT GENERATOR ----
    if (TOOL_ID === "fancy-text-generator") {
      const raw = valOf("textInput", "JapiKit Tools").trim() || "JapiKit Tools";
      const styles = [
        ["Bold Serif", mapUnicode(raw, 0x1d400, 0x1d41a, 0x1d7ce)],
        ["Bold Sans", mapUnicode(raw, 0x1d5d4, 0x1d5ee, 0x1d7ec)],
        ["Italic Sans", mapUnicode(raw, 0x1d608, 0x1d622, null)],
        ["Monospace", mapUnicode(raw, 0x1d670, 0x1d68a, 0x1d7f6)],
        ["Double-Struck", mapUnicode(raw, 0x1d538, 0x1d552, 0x1d7d8)],
        ["Small Caps", toSmallCaps(raw)]
      ];
      lastCopyText = styles[0][1];
      card.innerHTML = `
        <div class="doc-card-header"><div><div class="doc-type-kicker">STYLIZED UNICODE FONTS</div><div class="doc-brand-name">${styles.length} Ready Styles</div><div class="doc-brand-sub">Works on Instagram, WhatsApp, LinkedIn &amp; X bios</div></div></div>
        <div class="doc-card-body">
          <div style="display:grid; gap:10px;">
            ${styles.map(([lbl, val], idx) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:11px; padding:10px 12px;">
                <div style="min-width:0;">
                  <div style="font-size:11px; font-weight:800; color:#64748b; text-transform:uppercase;">${lbl}</div>
                  <div style="font-size:16px; color:#0f172a; margin-top:2px; word-break:break-word;">${esc(val)}</div>
                </div>
                <button type="button" class="t-mini-btn" data-copy-fancy="${idx}">Copy</button>
              </div>
            `).join("")}
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      card.querySelectorAll("[data-copy-fancy]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const txt = styles[Number(btn.dataset.copyFancy)][1];
          lastCopyText = txt;
          navigator.clipboard?.writeText(txt).catch(() => {});
          showToast("✓ Fancy style copied!");
        });
      });
      return;
    }

    // ---- 7. LOREM IPSUM GENERATOR ----
    if (TOOL_ID === "lorem-ipsum-generator") {
      const unit = valOf("loremUnit", "paragraphs");
      const count = Math.round(clamp(valOf("loremCount", "3"), 1, 50));
      let out = "";
      if (unit === "paragraphs") {
        const paras = [];
        for (let i = 0; i < count; i++) {
          paras.push([LOREM_SENTENCES[i % LOREM_SENTENCES.length], LOREM_SENTENCES[(i + 1) % LOREM_SENTENCES.length], LOREM_SENTENCES[(i + 2) % LOREM_SENTENCES.length]].join(" "));
        }
        out = paras.join("\n\n");
      } else if (unit === "sentences") {
        out = Array.from({ length: count }, (_, i) => LOREM_SENTENCES[i % LOREM_SENTENCES.length]).join(" ");
      } else {
        const pool = LOREM_SENTENCES.join(" ").split(/\s+/);
        out = Array.from({ length: count }, (_, i) => pool[i % pool.length]).join(" ");
      }
      lastCopyText = out;
      const wCount = out.trim() ? out.trim().split(/\s+/).length : 0;
      card.innerHTML = `
        <div class="doc-card-header"><div><div class="doc-type-kicker">LOREM IPSUM PLACEHOLDER</div><div class="doc-brand-name">${count} ${unit}</div><div class="doc-brand-sub">${wCount} words • ${out.length} characters</div></div></div>
        <div class="doc-card-body"><div class="sc-output-box" id="generatedOutputText" style="white-space:pre-wrap; font-size:13.5px; font-weight:500;">${esc(out)}</div></div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 8. TEXT SORTER ----
    if (TOOL_ID === "text-sorter") {
      const raw = valOf("textInput", "");
      const mode = valOf("sortMode", "az");
      const dropBlank = checkedOf("sortDropBlank");
      let lines = raw ? raw.split(/\r?\n/) : [];
      if (dropBlank) lines = lines.filter((l) => l.trim().length > 0);
      if (mode === "az") lines.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }));
      else if (mode === "za") lines.sort((a, b) => b.localeCompare(a, undefined, { sensitivity: "base", numeric: true }));
      else if (mode === "short") lines.sort((a, b) => a.length - b.length);
      else if (mode === "long") lines.sort((a, b) => b.length - a.length);
      else if (mode === "reverse") lines.reverse();
      const out = lines.join("\n");
      lastCopyText = out;
      card.innerHTML = `
        <div class="doc-card-header"><div><div class="doc-type-kicker">SORTED LINES OUTPUT</div><div class="doc-brand-name">${lines.length} Lines Sorted</div><div class="doc-brand-sub">Order: ${esc(mode.toUpperCase())}</div></div></div>
        <div class="doc-card-body"><div class="sc-output-box" id="generatedOutputText" style="white-space:pre-wrap; font-size:13.5px;">${esc(out || "(Paste lines to sort)")}</div></div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 9. CGPA CALCULATOR ----
    if (TOOL_ID === "cgpa-calculator") {
      const scale = num(valOf("cgpaScale", "10"), 10);
      let totCred = 0, weighted = 0;
      eduRows.forEach((r) => {
        const g = clamp(r.grade, 0, scale);
        const c = nonNeg(r.credits);
        totCred += c;
        weighted += g * c;
      });
      const hasCredits = totCred > 0;
      const cgpa = hasCredits ? weighted / totCred : null;
      const pct = cgpa === null ? null : (scale === 10 ? Math.min(100, cgpa * 9.5) : Math.min(100, (cgpa / 4) * 100));
      lastCopyText = hasCredits
        ? `CGPA: ${cgpa.toFixed(2)} / ${scale.toFixed(1)}\nEquivalent Percentage: ${pct.toFixed(2)}%\nTotal Credits: ${totCred}`
        : `CGPA: N/A (Enter credits > 0)`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div><div class="doc-type-kicker">WEIGHTED CGPA SUMMARY</div><div class="doc-brand-name">${hasCredits ? `${cgpa.toFixed(2)} / ${scale.toFixed(1)}` : "—"}</div><div class="doc-brand-sub">${hasCredits ? `Equivalent Percentage: ${pct.toFixed(2)}% • ${totCred} Total Credits` : "Enter at least one semester/course with Credits &gt; 0"}</div></div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Final CGPA</div><div class="doc-kpi-val">${hasCredits ? cgpa.toFixed(2) : "N/A"}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Equivalent %</div><div class="doc-kpi-val">${hasCredits ? `${pct.toFixed(2)}%` : "N/A"}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Total Credits</div><div class="doc-kpi-val">${totCred}</div></div>
          </div>
          <div class="calc-formula-box">
            <div class="calc-formula-title">Formula Breakdown</div>
            <ol class="calc-formula-steps">
              ${hasCredits
                ? `<li>Weighted Sum = <code>${weighted.toFixed(2)}</code> ÷ Total Credits <code>${totCred}</code> = <code>${cgpa.toFixed(2)}</code></li>
                   <li>Percentage Conversion: <code>${scale === 10 ? `${cgpa.toFixed(2)} × 9.5 = ${pct.toFixed(2)}%` : `(${cgpa.toFixed(2)} ÷ 4.0) × 100 = ${pct.toFixed(2)}%`}</code></li>`
                : `<li>Division by zero guarded: total credits must be greater than 0.</li>`}
            </ol>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 10. GPA CALCULATOR ----
    if (TOOL_ID === "gpa-calculator") {
      let totCred = 0, qualPts = 0;
      eduRows.forEach((r) => {
        const g = clamp(r.grade, 0, 4);
        const c = nonNeg(r.credits);
        totCred += c;
        qualPts += g * c;
      });
      const hasCredits = totCred > 0;
      const gpa = hasCredits ? qualPts / totCred : null;
      const standing = !hasCredits ? "Enter credits > 0" : (gpa >= 3.7 ? "Dean's List / Magna Cum Laude" : (gpa >= 3.0 ? "Good Academic Standing" : (gpa >= 2.0 ? "Satisfactory" : "Academic Warning")));
      lastCopyText = hasCredits
        ? `Weighted GPA: ${gpa.toFixed(2)} / 4.0\nTotal Credits: ${totCred}\nQuality Points: ${qualPts.toFixed(2)}\nStanding: ${standing}`
        : `Weighted GPA: N/A (Enter credits > 0)`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div><div class="doc-type-kicker">WEIGHTED 4.0 GPA SUMMARY</div><div class="doc-brand-name">${hasCredits ? `${gpa.toFixed(2)} / 4.00` : "—"}</div><div class="doc-brand-sub">${hasCredits ? `${standing} • ${totCred} Credit Hours` : "Add at least one course with Credit Hours &gt; 0"}</div></div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Weighted GPA</div><div class="doc-kpi-val">${hasCredits ? gpa.toFixed(2) : "N/A"}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Total Credits</div><div class="doc-kpi-val">${totCred}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Quality Points</div><div class="doc-kpi-val">${qualPts.toFixed(1)}</div></div>
          </div>
          <div class="calc-formula-box">
            <div class="calc-formula-title">Formula Breakdown</div>
            <ol class="calc-formula-steps">
              <li>Quality Points = <code>Σ (Grade Point × Course Credits) = ${qualPts.toFixed(2)}</code></li>
              <li>GPA = <code>${hasCredits ? `${qualPts.toFixed(2)} ÷ ${totCred} = ${gpa.toFixed(2)}` : "N/A (total credits = 0)"}</code></li>
            </ol>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 11. MARKS CALCULATOR ----
    if (TOOL_ID === "marks-calculator") {
      let totObt = 0, totMax = 0;
      eduRows.forEach((r) => {
        const mx = Math.max(0, num(r.max, 0));
        const ob = Math.min(mx, Math.max(0, num(r.obtained, 0)));
        totObt += ob;
        totMax += mx;
      });
      const hasMax = totMax > 0;
      const pct = hasMax ? (totObt / totMax) * 100 : null;
      const div = !hasMax ? "" : (pct >= 75 ? "Distinction (A+)" : (pct >= 60 ? "First Division (A)" : (pct >= 50 ? "Second Division (B)" : (pct >= 35 ? "Pass (C)" : "Needs Improvement"))));
      lastCopyText = hasMax
        ? `Total Marks: ${totObt} / ${totMax}\nPercentage: ${pct.toFixed(2)}%\nDivision: ${div}`
        : `Percentage: N/A (Enter max marks > 0)`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div><div class="doc-type-kicker">EXAM MARKS &amp; DIVISION</div><div class="doc-brand-name">${hasMax ? `${pct.toFixed(2)}%` : "—"}</div><div class="doc-brand-sub">${hasMax ? `${totObt} / ${totMax} Marks • ${div}` : "Enter at least one subject with Maximum Marks &gt; 0"}</div></div>
        </div>
        <div class="doc-card-body">
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Percentage</div><div class="doc-kpi-val">${hasMax ? `${pct.toFixed(2)}%` : "N/A"}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Obtained</div><div class="doc-kpi-val">${totObt}</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Maximum</div><div class="doc-kpi-val">${totMax}</div></div>
          </div>
          ${hasMax
            ? `<div class="calc-banner-save"><span>🎓 Overall Result: <strong>${div}</strong></span><span>${eduRows.length} Subjects</span></div>`
            : `<div class="calc-banner-save" style="background:#fffbeb; border-color:#fde68a; color:#92400e;"><span>⚠️ Maximum marks cannot be 0</span><span>Enter Max Marks &gt; 0</span></div>`}
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }

    // ---- 12. STUDY TIME CALCULATOR ----
    if (TOOL_ID === "study-time-calculator") {
      const topicsRaw = String(valOf("studyTopics", "24")).trim();
      const hrsRaw = String(valOf("studyHrsPerTopic", "2.5")).trim();
      const daysRaw = String(valOf("studyDays", "15")).trim();
      const capRaw = String(valOf("studyDailyCap", "5")).trim();

      const topicsNum = num(topicsRaw, NaN);
      const hrsNum = num(hrsRaw, NaN);
      const daysNum = num(daysRaw, NaN);
      const capNum = num(capRaw, NaN);

      const topics = Number.isFinite(topicsNum) ? Math.round(topicsNum) : 0;
      const daysLeft = Number.isFinite(daysNum) ? Math.round(daysNum) : 0;

      if (topicsRaw === "" || topics < 1 || daysRaw === "" || daysLeft < 1 || hrsRaw === "" || !Number.isFinite(hrsNum) || hrsNum <= 0) {
        lastCopyText = "Study Schedule: Enter positive topics, hours per topic, and days until exam.";
        card.innerHTML = `
          <div class="doc-card-header">
            <div><div class="doc-type-kicker">STUDY SCHEDULE PLAN</div><div class="doc-brand-name">—</div><div class="doc-brand-sub">Enter positive topics (&ge; 1), hours per topic (&gt; 0), and days (&ge; 1)</div></div>
          </div>
          <div class="doc-card-body">
            <div class="calc-banner-save" style="background:#fffbeb; border-color:#fde68a; color:#92400e;">
              <span>⚠️ ${topics < 1 || topicsRaw === "" ? "Topics / chapters must be at least 1." : (daysLeft < 1 || daysRaw === "" ? "Days until exam must be at least 1." : "Hours per topic must be greater than 0.")}</span>
              <span>Valid inputs required</span>
            </div>
            <div class="doc-summary-highlight">
              <div class="doc-kpi-box net"><div class="doc-kpi-label">Daily Target</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">Total Hours</div><div class="doc-kpi-val">—</div></div>
              <div class="doc-kpi-box"><div class="doc-kpi-label">Total Sessions</div><div class="doc-kpi-val">—</div></div>
            </div>
          </div>
          <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
        `;
        return;
      }

      const hrsPerTopic = hrsNum;
      const dailyCap = capRaw !== "" && Number.isFinite(capNum) && capNum > 0 ? capNum : 5;
      const blockMin = Math.max(15, num(valOf("studyBlock", "50"), 50));

      const totalHrs = topics * hrsPerTopic;
      const reqPerDay = totalHrs / daysLeft;
      const totalBlocks = Math.ceil((totalHrs * 60) / blockMin);
      const blocksPerDay = Math.ceil((reqPerDay * 60) / blockMin);
      const feasible = reqPerDay <= dailyCap;

      lastCopyText = `Total Study Needed: ${totalHrs.toFixed(1)} hrs (${topics} topics × ${hrsPerTopic}h)\nRequired Daily Pace: ${reqPerDay.toFixed(2)} hrs/day over ${daysLeft} days\nFocus Sessions (${blockMin} min): ${blocksPerDay}/day (${totalBlocks} total)\nStatus: ${feasible ? "On Track" : "Exceeds daily limit"}`;

      card.innerHTML = `
        <div class="doc-card-header">
          <div><div class="doc-type-kicker">STUDY SCHEDULE PLAN</div><div class="doc-brand-name">${reqPerDay.toFixed(2)} hrs / day</div><div class="doc-brand-sub">${totalHrs.toFixed(1)} total hours across ${daysLeft} days</div></div>
        </div>
        <div class="doc-card-body">
          <div class="calc-banner-save" style="${feasible ? "" : "background:#fef2f2; border-color:#fecaca; color:#991b1b;"}">
            <span>${feasible ? "✅ Plan Feasible within your daily capacity" : "⚠️ Requires more than your daily limit — add days or trim scope"}</span>
            <span>${blocksPerDay} × ${blockMin}m blocks/day</span>
          </div>
          <div class="doc-summary-highlight">
            <div class="doc-kpi-box net"><div class="doc-kpi-label">Daily Target</div><div class="doc-kpi-val">${reqPerDay.toFixed(1)}h</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Total Hours</div><div class="doc-kpi-val">${totalHrs.toFixed(1)}h</div></div>
            <div class="doc-kpi-box"><div class="doc-kpi-label">Total Sessions</div><div class="doc-kpi-val">${totalBlocks}</div></div>
          </div>
        </div>
        <div class="doc-card-footer"><span>${esc(d.footerNote)}</span>${wmHtml}</div>
      `;
      return;
    }
  }

  function applyLang(lang) {
    const valid = window.SC_I18N_14 ? window.SC_I18N_14.LANG_CODES.includes(lang) : Boolean(TE_I18N[lang]);
    currentLang = valid ? lang : "en";
    if (typeof window.applyPlatformI18n === "function") window.applyPlatformI18n(currentLang);
    const d = tDict();
    const setTxt = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setTxt("toolGenerateBtn", IS_EDU_TOOL ? d.btnCalc : d.btnGen);
    setTxt("toolCopyTextBtn", d.btnCopy);
    setTxt("toolResetBtn", d.btnReset);
    setTxt("secInstructionsTitle", d.secInstructions);
    setTxt("secFaqTitle", d.secFaq);
    setTxt("secRelatedTitle", d.secRelated);
    const sel = document.getElementById("headerLangSelect");
    if (sel && sel.value !== currentLang) sel.value = currentLang;
    syncProUI();
    renderTool();
  }

  function bootTextEduEngine() {
    eduRows = getDefaultEduRows();
    renderEduRowsEditor();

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

    document.getElementById("addEduRowBtn")?.addEventListener("click", () => {
      if (TOOL_ID === "cgpa-calculator") eduRows.push({ name: `Semester ${eduRows.length + 1}`, grade: 8.5, credits: 20 });
      else if (TOOL_ID === "gpa-calculator") eduRows.push({ name: `Course ${eduRows.length + 1}`, grade: 3.7, credits: 3 });
      else if (TOOL_ID === "marks-calculator") eduRows.push({ name: `Subject ${eduRows.length + 1}`, obtained: 85, max: 100 });
      renderEduRowsEditor();
      renderTool();
    });

    document.querySelectorAll(".calc-seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hidden = document.getElementById(btn.dataset.target);
        if (hidden) hidden.value = btn.dataset.val;
        btn.parentElement?.querySelectorAll(".calc-seg-btn").forEach((b) => {
          const act = b === btn;
          b.classList.toggle("active", act);
          b.setAttribute("aria-pressed", act ? "true" : "false");
        });
        renderTool();
      });
    });

    document.getElementById("toolGenerateBtn")?.addEventListener("click", () => { renderTool(); showToast(tDict().toastUpdated); });
    document.getElementById("toolCopyTextBtn")?.addEventListener("click", () => {
      const done = () => {
        const b = document.getElementById("toolCopyTextBtn");
        if (b) { b.textContent = tDict().btnCopied; setTimeout(() => { b.textContent = tDict().btnCopy; }, 1600); }
        showToast(tDict().toastCopied);
      };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(lastCopyText).then(done).catch(() => done());
      else done();
    });

    document.getElementById("toolResetBtn")?.addEventListener("click", () => {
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
      eduRows = getDefaultEduRows();
      renderEduRowsEditor();
      renderTool();
      showToast(tDict().toastReset);
    });

    const langSel = document.getElementById("headerLangSelect");
    langSel?.addEventListener("change", () => applyLang(langSel.value));

    const mobToggle = document.getElementById("mobileNavToggle");
    const mobDrawer = document.getElementById("mobileNavDrawer");
    mobToggle?.addEventListener("click", () => {
      const o = !mobDrawer?.classList.contains("open");
      mobDrawer?.classList.toggle("open", o);
      mobToggle.setAttribute("aria-expanded", o ? "true" : "false");
      mobDrawer?.setAttribute("aria-hidden", o ? "false" : "true");
    });

    if (!window.SC_PRO_MGR) {
      document.querySelectorAll("[data-pro-trigger='true']").forEach((btn) => btn.addEventListener("click", openProModal));
      document.getElementById("closeProModalBtn")?.addEventListener("click", closeProModal);
      document.getElementById("proModal")?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeProModal(); });
      document.getElementById("confirmUnlockProBtn")?.addEventListener("click", unlockProNow);
      document.getElementById("verifyProKeyBtn")?.addEventListener("click", () => {
        const k = (document.getElementById("proKeyInput")?.value || "").trim().toUpperCase();
        if (VALID_PRO_KEYS.includes(k)) unlockProNow();
        else { const st = document.getElementById("proKeyStatus"); if (st) { st.style.color = "#dc2626"; st.textContent = "Invalid key."; } }
      });
    }

    // Subtle non-blocking bottom link to JapiKit Business & Pro tools
    const mainEl = document.querySelector("main.tool-page-main");
    if (mainEl && !document.getElementById("scFreePromoCard")) {
      const promo = document.createElement("aside");
      promo.id = "scFreePromoCard";
      promo.className = "pro-free-promo-card";
      promo.innerHTML = `
        <div>
          <h3 data-i18n="proFreePromoTitle">100% Free Forever — Zero Paywalls or Watermarks</h3>
          <p data-i18n="proFreePromoDesc">Need branded invoices, custom UPI QR standees, or A4 passport photo sheets? Explore JapiKit Business &amp; Pro tools.</p>
        </div>
        <div class="pro-free-promo-links">
          <a href="/invoice-generator" class="pro-free-promo-link">🧾 Invoice Generator</a>
          <a href="/upi-qr-generator" class="pro-free-promo-link">🇮🇳 UPI QR Standee</a>
          <a href="/passport-photo-maker" class="pro-free-promo-link">🪪 Passport Photo Sheet</a>
        </div>
      `;
      mainEl.appendChild(promo);
    }

    window.addEventListener("japikit:prochange", () => syncProUI());

    syncProUI();
    const saved = typeof window.getSavedJapiKitLang === "function" ? window.getSavedJapiKitLang() : "en";
    applyLang(saved || "en");
  }

  bootTextEduEngine();
})();
