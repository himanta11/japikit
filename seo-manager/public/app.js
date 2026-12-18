"use strict";

(function () {
  let inventory = null;
  let selectedUrl = null;
  let lastPreview = null;

  const kpiGrid = document.getElementById("kpiGrid");
  const distBar = document.getElementById("distBar");
  const distLegend = document.getElementById("distLegend");
  const scanTimestamp = document.getElementById("scanTimestamp");
  const searchInput = document.getElementById("searchInput");
  const catFilter = document.getElementById("catFilter");
  const langFilter = document.getElementById("langFilter");
  const statusFilter = document.getElementById("statusFilter");
  const pagesTbody = document.getElementById("pagesTbody");
  const shownCount = document.getElementById("shownCount");
  const inspectorCard = document.getElementById("inspectorCard");
  const rescanBtn = document.getElementById("rescanBtn");

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      const tab = btn.dataset.tab;
      ["pages", "gsc", "advisor", "sitemap", "intl", "backups", "git"].forEach((t) => {
        const el = document.getElementById(`tab-${t}`);
        if (el) el.hidden = t !== tab;
      });
      if (tab === "gsc") loadGscTab();
      if (tab === "advisor") loadAdvisorTab();
      if (tab === "sitemap") loadSitemapRobots();
      if (tab === "intl") loadIntlAudit();
      if (tab === "backups") loadBackups();
      if (tab === "git") loadGitTab();
    });
  });

  function renderSummary(summary) {
    scanTimestamp.textContent = "Last scan: " + new Date(summary.generatedAt).toLocaleString();
    const kpis = [
      { label: "Total Pages", val: summary.totalScanned, sub: `${summary.indexableCount} indexable / ${summary.noindexCount} noindex` },
      { label: "Avg SEO Score", val: summary.avgScore + "/100", sub: "Internal completeness" },
      { label: "In Sitemap", val: summary.inSitemapCount, sub: "Canonical URLs" },
      { label: "Pages w/ Warnings", val: summary.issues.pagesWithWarningsOrFails, sub: "Title/desc length, etc." },
      { label: "Orphan Pages", val: summary.issues.orphanPages, sub: "0 inbound links" },
      { label: "Duplicate Meta", val: summary.issues.duplicateTitles + summary.issues.duplicateDescriptions, sub: "Titles + descriptions" },
      { label: "Broken Links", val: summary.issues.brokenLinks, sub: "Local href check" },
      { label: "Missing Alt", val: summary.issues.missingAltImages, sub: "Image alt attributes" }
    ];
    kpiGrid.innerHTML = kpis.map((k) => `<div class="kpi-card"><div class="kpi-label">${esc(k.label)}</div><div class="kpi-val">${esc(k.val)}</div><div class="kpi-sub">${esc(k.sub)}</div></div>`).join("");
    const totalIdx = Math.max(1, summary.indexableCount);
    const { good, ok, poor } = summary.distribution;
    distBar.innerHTML = `<div class="dist-seg-good" style="width:${(good / totalIdx) * 100}%"></div><div class="dist-seg-ok" style="width:${(ok / totalIdx) * 100}%"></div><div class="dist-seg-poor" style="width:${(poor / totalIdx) * 100}%"></div>`;
    distLegend.innerHTML = `<span>🟢 Good (85–100): <strong>${good}</strong></span><span>🟡 Needs Work (65–84): <strong>${ok}</strong></span><span>🔴 Critical (&lt;65): <strong>${poor}</strong></span>`;
  }

  function populateFilters(pages) {
    const cats = [...new Set(pages.map((p) => p.category))].sort();
    const langs = [...new Set(pages.map((p) => p.language))].sort();
    catFilter.innerHTML = '<option value="all">All Categories</option>' + cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    langFilter.innerHTML = '<option value="all">All Languages</option>' + langs.map((l) => `<option value="${esc(l)}">${esc(l.toUpperCase())}</option>`).join("");
  }

  function renderTable() {
    if (!inventory) return;
    const q = searchInput.value.trim().toLowerCase();
    const cat = catFilter.value;
    const lang = langFilter.value;
    const st = statusFilter.value;
    const filtered = inventory.pages.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (lang !== "all" && p.language !== lang) return false;
      if (st === "indexable" && p.isNoindex) return false;
      if (st === "noindex" && !p.isNoindex) return false;
      if (st === "issues" && (p.isNoindex || p.seo.issuesCount === 0)) return false;
      if (q && !p.urlPath.toLowerCase().includes(q) && !p.title.toLowerCase().includes(q) && !p.h1.toLowerCase().includes(q)) return false;
      return true;
    });
    shownCount.textContent = String(filtered.length);
    pagesTbody.innerHTML = filtered.map((p) => {
      const scoreClass = p.seo.grade === "noindex" ? "score-noindex" : `score-${p.seo.grade}`;
      const scoreTxt = p.seo.score === null ? "NOIDX" : p.seo.score;
      return `<tr data-url="${esc(p.urlPath)}" class="${selectedUrl === p.urlPath ? "selected" : ""}"><td><span class="score-pill ${scoreClass}">${scoreTxt}</span></td><td><code>${esc(p.urlPath)}</code></td><td>${esc(p.category)}</td><td>${esc(p.language.toUpperCase())}</td><td>T:${p.titleLen} / D:${p.descLen}</td><td>${p.inboundInternalCount} / ${p.outboundInternalCount}</td><td>${p.seo.issuesCount}</td></tr>`;
    }).join("");

    pagesTbody.querySelectorAll("tr").forEach((tr) => {
      tr.addEventListener("click", async () => {
        selectedUrl = tr.dataset.url;
        lastPreview = null;
        renderTable();
        const page = inventory.pages.find((x) => x.urlPath === selectedUrl);
        if (page) await renderInspector(page);
      });
    });
  }

  async function renderInspector(p) {
    const res = await fetch(`/api/page-seo?file=${encodeURIComponent(p.file)}`);
    const detail = await res.json();
    const seo = detail.seo || {};
    inspectorCard.innerHTML = `
      <div class="insp-title">${esc(p.urlPath)}</div>
      <div class="muted">${esc(p.file)} • ${esc(p.category)} • ${p.wordCount} words</div>
      <div class="editor-form">
        <div><label>Title (<span id="edTitleLen">${(seo.title || "").length}</span>)</label><input id="edTitle" value="${esc(seo.title)}" /></div>
        <div><label>Meta Description (<span id="edDescLen">${(seo.description || "").length}</span>)</label><textarea id="edDesc" rows="2">${esc(seo.description)}</textarea></div>
        <div><label>Canonical URL</label><input id="edCanon" value="${esc(seo.canonical)}" /></div>
        <div><label>Robots Directive</label><select id="edRobots"><option value="index, follow" ${/noindex/i.test(seo.robots) ? "" : "selected"}>index, follow</option><option value="noindex, follow" ${/noindex/i.test(seo.robots) ? "selected" : ""}>noindex, follow</option></select></div>
        <div><label>JSON-LD Schema</label><textarea id="edJsonLd" rows="5" style="font-family:monospace;">${esc(seo.jsonLdRaw)}</textarea></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="previewPatchBtn" class="btn-secondary">1. Preview Diff</button>
          <button type="button" id="savePatchBtn" class="btn-primary" disabled>2. Confirm &amp; Save (Backup)</button>
        </div>
        <div id="patchDiffOut"></div>
      </div>
      <h3 style="font-size:13.5px;margin:14px 0 8px;">Rule-by-Rule Breakdown (${p.seo.score === null ? "Noindex" : p.seo.score + "/100"})</h3>
      ${p.seo.checks.map((c) => `<div class="rule-row rule-${c.status}"><div><strong>${esc(c.rule)}</strong><div class="muted">${esc(c.detail)}</div></div><div style="white-space:nowrap;font-weight:700;">${c.max ? `${c.points}/${c.max}` : "—"}</div></div>`).join("")}
    `;

    const edTitle = document.getElementById("edTitle");
    const edDesc = document.getElementById("edDesc");
    const previewBtn = document.getElementById("previewPatchBtn");
    const saveBtn = document.getElementById("savePatchBtn");
    const diffOut = document.getElementById("patchDiffOut");

    edTitle.addEventListener("input", () => { document.getElementById("edTitleLen").textContent = edTitle.value.length; saveBtn.disabled = true; });
    edDesc.addEventListener("input", () => { document.getElementById("edDescLen").textContent = edDesc.value.length; saveBtn.disabled = true; });

    function collectUpdates() {
      const t = edTitle.value;
      const d = edDesc.value;
      return {
        title: t,
        description: d,
        ogTitle: t,
        ogDescription: d,
        twitterTitle: t,
        twitterDescription: d,
        canonical: document.getElementById("edCanon").value,
        ogUrl: document.getElementById("edCanon").value,
        robots: document.getElementById("edRobots").value,
        jsonLdRaw: document.getElementById("edJsonLd").value
      };
    }

    previewBtn.addEventListener("click", async () => {
      const r = await fetch("/api/preview-html", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file: p.file, updates: collectUpdates() }) });
      const data = await r.json();
      if (!r.ok) { diffOut.innerHTML = `<div class="diff-box" style="border-color:#ef4444;">Error: ${esc(data.error)}</div>`; saveBtn.disabled = true; return; }
      lastPreview = data;
      saveBtn.disabled = !data.hasChanges;
      diffOut.innerHTML = `<div class="diff-box"><strong>Preview (${data.changedFields.length} field(s) changed)</strong>${(data.warnings || []).map((w) => `<div style="color:#fbbf24;margin-top:4px;">⚠ ${esc(w)}</div>`).join("")}${data.changedFields.map((c) => `<div style="margin-top:6px;"><strong>${esc(c.field)}</strong><br><span class="muted">- ${esc(c.before)}</span><br><span style="color:#4ade80;">+ ${esc(c.after)}</span></div>`).join("") || '<div class="muted" style="margin-top:4px;">No differences detected.</div>'}</div>`;
    });

    saveBtn.addEventListener("click", async () => {
      if (!lastPreview || !lastPreview.hasChanges) return;
      if (!window.confirm(`Create a timestamped backup and save ${lastPreview.changedFields.length} SEO change(s) to ${p.file}?`)) return;
      const r = await fetch("/api/save-html", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ file: p.file, updates: collectUpdates(), confirmSave: true }) });
      const resData = await r.json();
      if (!r.ok) { alert("Save failed: " + resData.error); return; }
      alert(`Saved! Backup created: ${resData.backupId}`);
      await loadInventory();
    });
  }

  async function loadSitemapRobots() {
    const el = document.getElementById("tab-sitemap");
    const data = await fetch("/api/sitemap-robots").then((r) => r.json());
    el.innerHTML = `
      <h2 style="font-size:16px;margin-bottom:10px;">Sitemap &amp; Robots Manager</h2>
      <div class="insp-meta-box">
        <div><strong>sitemap.xml:</strong> ${data.sitemap.valid ? "✅ Valid XML" : "❌ Invalid"} • <strong>${data.sitemap.totalUrls}</strong> URLs • <strong>${data.sitemap.hreflangAnnotations}</strong> hreflang links • <strong>${data.sitemap.datesManifestCount}</strong> locked dates in <code>sitemap-dates.json</code></div>
      </div>
      <div class="editor-form">
        <div><label>robots.txt (${data.robots.valid ? "✅ Valid" : "❌ Error"})</label><textarea id="robotsEditor" rows="12" style="font-family:monospace;">${esc(data.robots.content)}</textarea></div>
        <div style="display:flex;gap:8px;"><button type="button" id="previewRobotsBtn" class="btn-secondary">1. Preview robots.txt</button><button type="button" id="saveRobotsBtn" class="btn-primary" disabled>2. Confirm &amp; Save</button></div>
        <div id="robotsDiffOut"></div>
      </div>
    `;
    const ed = document.getElementById("robotsEditor");
    const pBtn = document.getElementById("previewRobotsBtn");
    const sBtn = document.getElementById("saveRobotsBtn");
    const out = document.getElementById("robotsDiffOut");
    pBtn.addEventListener("click", async () => {
      const r = await fetch("/api/preview-robots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: ed.value }) }).then((x) => x.json());
      sBtn.disabled = !r.valid || !r.hasChanges;
      out.innerHTML = `<div class="diff-box">Valid: ${r.valid} • Changed: ${r.hasChanges} ${r.errors.map((e) => `<div style="color:#f87171;">${esc(e)}</div>`).join("")} ${r.warnings.map((w) => `<div style="color:#fbbf24;">${esc(w)}</div>`).join("")}</div>`;
    });
    sBtn.addEventListener("click", async () => {
      if (!window.confirm("Create backup and save robots.txt?")) return;
      const r = await fetch("/api/save-robots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: ed.value, confirmSave: true }) }).then((x) => x.json());
      alert("robots.txt: " + (r.status || r.error));
    });
  }

  async function loadIntlAudit() {
    const el = document.getElementById("tab-intl");
    const d = await fetch("/api/intl-audit").then((r) => r.json());
    el.innerHTML = `
      <h2 style="font-size:16px;margin-bottom:10px;">International SEO / Hreflang Audit</h2>
      <p class="muted" style="margin-bottom:12px;">Language Homepages: <strong>${d.homepagesValid}/${d.homepagesTotal}</strong> valid • Localized Subpages: <strong>${d.subpagesValid}/${d.subpagesTotal}</strong> valid</p>
      <table><thead><tr><th>Lang</th><th>Canonical</th><th>Hreflang Count</th><th>Status</th></tr></thead><tbody>
        ${d.homepages.map((h) => `<tr><td><strong>${esc(h.code.toUpperCase())}</strong></td><td><code>${esc(h.canonical)}</code></td><td>${h.hreflangCount}</td><td>${h.valid ? "✅ Valid" : "❌ " + esc(h.issues.join("; "))}</td></tr>`).join("")}
      </tbody></table>
    `;
  }

  async function loadBackups() {
    const el = document.getElementById("tab-backups");
    const d = await fetch("/api/backups").then((r) => r.json());
    el.innerHTML = `<h2 style="font-size:16px;margin-bottom:10px;">Timestamped Backups (${d.backups.length})</h2>` + (d.backups.length === 0
      ? '<p class="muted">No backups created yet.</p>'
      : `<table><thead><tr><th>Target File</th><th>Backup ID</th><th>Created</th><th>Action</th></tr></thead><tbody>${d.backups.map((b) => `<tr><td><code>${esc(b.targetFile)}</code></td><td><code>${esc(b.backupId)}</code></td><td>${esc(b.createdAt)}</td><td><button type="button" class="btn-secondary restore-btn" data-id="${esc(b.backupId)}">Restore</button></td></tr>`).join("")}</tbody></table>`);
    el.querySelectorAll(".restore-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!window.confirm(`Restore backup ${btn.dataset.id}?`)) return;
        const r = await fetch("/api/restore-backup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ backupId: btn.dataset.id, confirmRestore: true }) }).then((x) => x.json());
        alert(r.status || r.error);
        await loadInventory();
      });
    });
  }

  async function loadGscTab() {
    const el = document.getElementById("tab-gsc");
    const d = await fetch("/api/gsc").then((r) => r.json());
    el.innerHTML = `
      <h2 style="font-size:16px;margin-bottom:10px;">Google Search Console CSV Importer</h2>
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Imported Pages</div><div class="kpi-val">${d.totals.pagesCount}</div><div class="kpi-sub">${d.totals.mappedPagesCount} mapped to JapiKit</div></div>
        <div class="kpi-card"><div class="kpi-label">Imported Queries</div><div class="kpi-val">${d.totals.queriesCount}</div><div class="kpi-sub">${d.strikingKeywords.length} pos 5–30</div></div>
        <div class="kpi-card"><div class="kpi-label">Total Clicks</div><div class="kpi-val">${d.totals.totalClicks}</div><div class="kpi-sub">Avg CTR: ${d.totals.avgCtr}%</div></div>
        <div class="kpi-card"><div class="kpi-label">Total Impressions</div><div class="kpi-val">${d.totals.totalImpressions}</div><div class="kpi-sub">${d.lowCtrPages.length} low-CTR pages</div></div>
      </div>
      <div class="editor-form">
        <div><label>Reporting Period</label><input id="gscPeriod" value="Last 28 days" /></div>
        <div><label>Paste GSC CSV (Pages or Queries)</label><textarea id="gscCsvText" rows="5" placeholder="Top pages,Clicks,Impressions,CTR,Position&#10;https://japikit.com/compress-pdf-under-100kb/,1,5,20%,7.6"></textarea></div>
        <div><button type="button" id="gscImportBtn" class="btn-primary">Import GSC CSV</button> <span id="gscImportMsg" class="muted"></span></div>
      </div>
      ${d.topPages.length ? `<h3 style="font-size:14px;margin:16px 0 8px;">Top Pages (${d.topPages.length})</h3><table><thead><tr><th>URL Path</th><th>Mapped</th><th>Clicks</th><th>Impressions</th><th>CTR</th><th>Pos</th></tr></thead><tbody>${d.topPages.map((p) => `<tr><td><code>${esc(p.urlPath)}</code></td><td>${p.mapped ? "✅" : "—"}</td><td>${p.clicks}</td><td>${p.impressions}</td><td>${p.ctr}%</td><td>${p.position}</td></tr>`).join("")}</tbody></table>` : ""}
      ${d.strikingKeywords.length ? `<h3 style="font-size:14px;margin:16px 0 8px;">Striking-Distance Queries (Pos 5–30)</h3><table><thead><tr><th>Query</th><th>Clicks</th><th>Impressions</th><th>CTR</th><th>Pos</th></tr></thead><tbody>${d.strikingKeywords.map((q) => `<tr><td>${esc(q.key)}</td><td>${q.clicks}</td><td>${q.impressions}</td><td>${q.ctr}%</td><td>${q.position}</td></tr>`).join("")}</tbody></table>` : ""}
    `;
    document.getElementById("gscImportBtn").addEventListener("click", async () => {
      const csvText = document.getElementById("gscCsvText").value;
      const reportingPeriod = document.getElementById("gscPeriod").value;
      const r = await fetch("/api/gsc/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ csvText, reportingPeriod }) }).then((x) => x.json());
      document.getElementById("gscImportMsg").textContent = r.status + (r.message ? " — " + r.message : "");
      if (r.status === "IMPORTED") loadGscTab();
    });
  }

  async function loadAdvisorTab() {
    const el = document.getElementById("tab-advisor");
    const d = await fetch("/api/recommendations").then((r) => r.json());
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
        <div>
          <h2 style="font-size:16px;">AI SEO Recommendations (${d.totalRecommendations})</h2>
          <p class="muted">${esc(d.mode)} • ${esc(d.note)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="advPriorityFilter" style="background:#0d141b;color:#e6edf3;border:1px solid #273746;border-radius:8px;padding:7px 10px;">
            <option value="all">All Priorities</option>
            <option value="Critical">Critical Only</option>
            <option value="High">High Only</option>
            <option value="Medium">Medium Only</option>
            <option value="Low">Low Only</option>
          </select>
          <select id="advSourceFilter" style="background:#0d141b;color:#e6edf3;border:1px solid #273746;border-radius:8px;padding:7px 10px;">
            <option value="all">All Data Sources</option>
            <option value="GSC Actual Metrics">GSC Actual Metrics</option>
            <option value="GSC + On-Page Audit">GSC + On-Page Audit</option>
            <option value="Rule-Based On-Page Audit">Rule-Based On-Page Audit</option>
          </select>
        </div>
      </div>
      <div id="advList"></div>
    `;
    const listEl = document.getElementById("advList");
    const priSel = document.getElementById("advPriorityFilter");
    const srcSel = document.getElementById("advSourceFilter");

    const renderAdv = () => {
      const pri = priSel.value;
      const src = srcSel.value;
      const items = d.recommendations.filter((r) => {
        const priOk = pri === "all" || r.priority === pri;
        const ds = String(r.dataSource || r.source || "");
        const srcOk = src === "all" || ds === src;
        return priOk && srcOk;
      });
      if (items.length === 0) {
        listEl.innerHTML = '<p class="muted">No recommendations match the selected filters.</p>';
        return;
      }
      listEl.innerHTML = items.map((r) => {
        const ruleCls = (r.priority === "Critical" || r.priority === "High") ? "fail" : r.priority === "Medium" ? "warn" : "info";
        const ds = r.dataSource || r.source || "Rule-Based On-Page Audit";
        const approval = r.approvalStatus || "Read-Only — Pending Manual Approval";
        const conf = r.confidence || "Medium";
        const kind = r.kind || "SEO Opportunity";
        const detailsList = Array.isArray(r.affectedDetails) && r.affectedDetails.length > 1
          ? `<details style="margin-top:6px;"><summary style="cursor:pointer;color:#93c5fd;">Show all ${r.affectedDetails.length} affected URLs &amp; evidence</summary><ul style="margin:6px 0 0 18px;padding:0;">${r.affectedDetails.map((d) => `<li style="margin:3px 0;"><code>${esc(d.urlPath)}</code> — <span class="muted">${esc(d.detail)}</span></li>`).join("")}</ul></details>`
          : (Array.isArray(r.affectedUrls) && r.affectedUrls.length > 1
            ? `<details style="margin-top:6px;"><summary style="cursor:pointer;color:#93c5fd;">Show all ${r.affectedUrls.length} affected URLs</summary><div class="muted" style="margin-top:4px;">${r.affectedUrls.map((u) => `<code>${esc(u)}</code>`).join(", ")}</div></details>`
            : "");
        return `
          <div class="rule-row rule-${ruleCls}" style="display:block;">
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
              <strong>[${esc(r.priority)}] <code>${esc(r.urlPath)}</code> — ${esc(r.issue)}</strong>
              <span class="muted"><strong>Confidence:</strong> ${esc(conf)} • <strong>Type:</strong> ${esc(kind)} • <strong>Data Source:</strong> ${esc(ds)}</span>
            </div>
            <div class="muted" style="margin-top:4px;"><strong>Evidence:</strong> ${esc(r.evidence)}</div>
            ${detailsList}
            <div class="muted" style="margin-top:2px;"><strong>Why it matters:</strong> ${esc(r.reason)}</div>
            <div style="margin-top:4px;color:#cbd5e1;"><strong>Recommended action:</strong> ${esc(r.suggestedImprovement)}</div>
            <div class="muted" style="margin-top:4px;"><strong>Manual approval status:</strong> <span class="badge">${esc(approval)}</span></div>
          </div>
        `;
      }).join("");
    };
    renderAdv();
    priSel.addEventListener("change", renderAdv);
    srcSel.addEventListener("change", renderAdv);
  }

  function isRestrictedUiPath(filePath) {
    const segs = String(filePath || "").replace(/\\/g, "/").split("/").filter(Boolean).map((s) => s.toLowerCase());
    if (segs.length === 0) return true;
    if (segs.some((s) => s === ".git" || s === "node_modules")) return true;
    if (segs[0] === "seo-manager" && (segs[1] === "data" || segs[1] === "backups")) return true;
    const base = segs[segs.length - 1];
    if ((base === ".env" || base.startsWith(".env.")) && base !== ".env.example") return true;
    if (/credentials|token/i.test(base) && /\.(json|ya?ml|txt|env)$/i.test(base)) return true;
    if (/\.(pem|key|p12|pfx)$/i.test(base)) return true;
    return false;
  }

  async function loadGitTab(statusMessage) {
    const el = document.getElementById("tab-git");
    const d = await fetch("/api/git/status").then((r) => r.json());
    const headState = d.unborn
      ? '<span style="color:#fbbf24;">Unborn HEAD (no commits yet)</span>'
      : d.detached
        ? '<span style="color:#f87171;">Detached HEAD (create/switch to a seo-* branch before committing)</span>'
        : '<span style="color:#4ade80;">Attached Branch</span>';

    const allChanged = [
      ...(d.modifiedFiles || []).map((m) => ({ file: m.file, tag: m.code || "M" })),
      ...(d.untrackedFiles || []).map((f) => ({ file: f, tag: "??" }))
    ];
    const selectableFiles = allChanged.filter((item) => !isRestrictedUiPath(item.file));
    const excludedCount = allChanged.length - selectableFiles.length;

    const fileListHtml = selectableFiles.length === 0
      ? '<p class="muted" style="margin:8px 0;">No selectable modified or untracked files.</p>'
      : `<div style="max-height:220px;overflow:auto;border:1px solid #273746;border-radius:8px;padding:8px;background:#0d141b;margin:8px 0;">
          ${selectableFiles.map((item, idx) => `
            <label style="display:flex;align-items:center;gap:8px;padding:4px 2px;cursor:pointer;">
              <input type="checkbox" class="git-file-cb" value="${esc(item.file)}" id="gitFileCb_${idx}" />
              <span class="badge" style="min-width:28px;text-align:center;">${esc(item.tag)}</span>
              <code>${esc(item.file)}</code>
            </label>
          `).join("")}
        </div>`;

    el.innerHTML = `
      <h2 style="font-size:16px;margin-bottom:10px;">Safe Git Workflow Manager</h2>
      <div class="insp-meta-box">
        <div><strong>Branch:</strong> <code>${esc(d.branch)}</code> • <strong>HEAD State:</strong> ${headState} • <strong>Git CLI Available:</strong> ${d.gitAvailable}</div>
        <div class="muted"><strong>Diff Summary:</strong> ${esc(d.diffPreview)}</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
        <button type="button" id="runCheckBtn" class="btn-secondary">Run npm run check</button>
        <input id="newBranchName" placeholder="seo-title-improvements" style="background:#0d141b;color:#e6edf3;border:1px solid #273746;border-radius:8px;padding:7px 10px;" />
        <button type="button" id="createBranchBtn" class="btn-primary">Create SEO Branch (No Push)</button>
      </div>
      <div style="margin-top:14px;">
        <h3 style="font-size:14px;margin-bottom:4px;">Select Files to Commit Locally (${selectableFiles.length} selectable${excludedCount > 0 ? `, ${excludedCount} restricted excluded` : ""})</h3>
        ${fileListHtml}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <input id="commitMessage" placeholder="SEO: update page titles and descriptions" style="flex:1;min-width:240px;background:#0d141b;color:#e6edf3;border:1px solid #273746;border-radius:8px;padding:7px 10px;" />
          <button type="button" id="commitSelectedBtn" class="btn-primary">Commit Selected Files (Local Only)</button>
        </div>
      </div>
      <pre id="gitOut" class="diff-box" style="white-space:pre-wrap;margin-top:10px;">${esc(statusMessage || "Ready.")}</pre>
    `;
    const out = document.getElementById("gitOut");
    document.getElementById("runCheckBtn").addEventListener("click", async () => {
      out.textContent = "Running npm run check...";
      const r = await fetch("/api/git/check", { method: "POST" }).then((x) => x.json());
      out.textContent = r.output || r.error;
    });
    document.getElementById("createBranchBtn").addEventListener("click", async () => {
      const branchName = document.getElementById("newBranchName").value.trim();
      if (!branchName) {
        out.textContent = "Error: Enter a branch name starting with seo- (e.g. seo-title-improvements).";
        return;
      }
      if (!window.confirm(`Create local branch ${branchName}? (Does NOT push or touch main)`)) return;
      const res = await fetch("/api/git/branch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ branchName, confirmCreate: true })
      });
      const r = await res.json();
      if (!res.ok || r.error) {
        out.textContent = "Branch creation failed: " + (r.error || res.status);
        return;
      }
      await loadGitTab(JSON.stringify(r, null, 2));
    });
    document.getElementById("commitSelectedBtn").addEventListener("click", async () => {
      const selectedFiles = [...document.querySelectorAll(".git-file-cb:checked")].map((cb) => cb.value);
      const message = document.getElementById("commitMessage").value.trim();
      if (selectedFiles.length === 0) {
        out.textContent = "Validation error: Select at least one file to commit.";
        return;
      }
      if (!message) {
        out.textContent = "Validation error: Enter a non-empty commit message.";
        return;
      }
      if (!window.confirm(`Commit ${selectedFiles.length} selected file(s) locally on ${d.branch}?\n\n${selectedFiles.join("\n")}\n\n(Does NOT push)`)) return;
      const res = await fetch("/api/git/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, files: selectedFiles, confirmCommit: true })
      });
      const r = await res.json();
      if (!res.ok || r.error) {
        out.textContent = "Commit failed: " + (r.error || res.status);
        return;
      }
      await loadGitTab(JSON.stringify(r, null, 2));
    });
  }

  async function loadInventory() {
    inventory = await fetch("/api/inventory").then((r) => r.json());
    renderSummary(inventory.summary);
    populateFilters(inventory.pages);
    renderTable();
  }

  rescanBtn.addEventListener("click", async () => {
    rescanBtn.disabled = true;
    rescanBtn.textContent = "Scanning...";
    try {
      inventory = await fetch("/api/scan", { method: "POST" }).then((r) => r.json());
      renderSummary(inventory.summary);
      renderTable();
    } finally {
      rescanBtn.disabled = false;
      rescanBtn.textContent = "↻ Rescan Site";
    }
  });

  [searchInput, catFilter, langFilter, statusFilter].forEach((el) => {
    el.addEventListener("input", renderTable);
    el.addEventListener("change", renderTable);
  });

  loadInventory();
})();
