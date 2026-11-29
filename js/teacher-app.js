/**
 * 句型工坊老师端看板逻辑（免口令直达 + 初一至初三年级专题筛选）
 */
(function () {
  const curriculum = window.CURRICULUM;
  const analyzer = window.GrammarAnalyzer;
  const sync = window.SyncClient;

  const TOTAL_FIXED_ITEMS = curriculum.items.length;

  const itemMap = new Map();
  curriculum.items.forEach((it) => itemMap.set(it.id, it));

  const hingeMap = new Map();
  (curriculum.hingeChecks || []).forEach((h) => hingeMap.set(h.id, h));

  const promptMap = new Map();
  (curriculum.writingPrompts || []).forEach((p) => promptMap.set(p.id, p));

  const state = {
    activeTab: "progress",
    gradeFilter: "ALL",
    topicFilter: "ALL",
    writingTopicFilter: "ALL",
    autoRefresh: false,
    data: { mode: "local", sessions: [], attempts: [], writings: [] },
  };

  let refreshTimer = null;
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDuration(sec) {
    const s = Number(sec) || 0;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}分${rem}秒` : `${rem}秒`;
  }

  function formatTimeAgo(iso) {
    if (!iso) return "-";
    const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diff < 60) return "刚刚";
    if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
    return `${Math.floor(diff / 3600)}小时前`;
  }

  function levelLabel(id) {
    const topic = curriculum.getTopic(id);
    if (!topic) return id;
    const grade = curriculum.getGrade(topic.gradeId);
    return `${grade.title} / ${topic.title}`;
  }

  function getScopedTopics() {
    if (state.topicFilter !== "ALL") {
      const t = curriculum.getTopic(state.topicFilter);
      return t ? [t] : [];
    }
    if (state.gradeFilter !== "ALL") {
      return curriculum.getGradeTopics(state.gradeFilter);
    }
    return curriculum.topics;
  }

  function resolveAttemptTopicId(a) {
    if (String(a.item_id || "").startsWith("hinge-")) {
      const h = hingeMap.get(a.item_id);
      if (h && h.afterLevel) return h.afterLevel;
    }
    const meta = itemMap.get(a.item_id);
    return (meta && meta.levelId) || a.level_id || "passive";
  }

  function resolveWritingTopicId(w) {
    const p = promptMap.get(w.prompt_id);
    return (p && p.topicId) || "boss";
  }

  function getFilteredData() {
    const scopedTopics = getScopedTopics();
    const { sessions, attempts, writings } = state.data;

    if (state.gradeFilter === "ALL" && state.topicFilter === "ALL") {
      return { sessions, attempts, writings, scopedTopics };
    }

    const scopedIds = new Set(scopedTopics.map((t) => t.id));
    const filteredAttempts = attempts.filter((a) => scopedIds.has(resolveAttemptTopicId(a)));
    const filteredWritings = writings.filter((w) => scopedIds.has(resolveWritingTopicId(w)));
    const activeSessionIds = new Set([
      ...filteredAttempts.map((a) => a.session_id),
      ...filteredWritings.map((w) => w.session_id),
    ]);

    const filteredSessions = sessions.filter((s) => {
      if (scopedIds.has(s.current_level)) return true;
      if (Array.isArray(s.completed_levels) && s.completed_levels.some((id) => scopedIds.has(id))) return true;
      return activeSessionIds.has(s.id);
    });

    return {
      sessions: filteredSessions,
      attempts: filteredAttempts,
      writings: filteredWritings,
      scopedTopics,
    };
  }

  function renderFilterBar() {
    const host = $("teacher-filters");
    if (!host) return;

    const gradeBtns = [
      { id: "ALL", title: "全部" },
      ...curriculum.grades.map((g) => ({ id: g.id, title: g.title })),
    ]
      .map(
        (g) =>
          `<button type="button" class="grade-pill ${state.gradeFilter === g.id ? "active" : ""}" data-fg="${g.id}">${escapeHtml(g.title)}</button>`
      )
      .join("");

    const topicPool =
      state.gradeFilter === "ALL" ? curriculum.topics : curriculum.getGradeTopics(state.gradeFilter);
    const topicOptions = [
      `<option value="ALL">全部专题（${topicPool.length}）</option>`,
      ...topicPool.map((t) => {
        const gTitle = state.gradeFilter === "ALL" ? `${curriculum.getGrade(t.gradeId).title} / ` : "";
        return `<option value="${escapeHtml(t.id)}" ${state.topicFilter === t.id ? "selected" : ""}>${escapeHtml(gTitle + t.title)}</option>`;
      }),
    ].join("");

    host.innerHTML = `${gradeBtns}<select id="topic-filter-select" class="filter-select" aria-label="按专题筛选">${topicOptions}</select>`;

    host.querySelectorAll("[data-fg]").forEach((btn) => {
      btn.onclick = () => {
        state.gradeFilter = btn.getAttribute("data-fg");
        state.topicFilter = "ALL";
        state.writingTopicFilter = "ALL";
        renderFilterBar();
        renderKpis();
        renderActiveTab();
      };
    });

    const selectEl = $("topic-filter-select");
    if (selectEl) {
      selectEl.onchange = () => {
        state.topicFilter = selectEl.value;
        state.writingTopicFilter = "ALL";
        renderKpis();
        renderActiveTab();
      };
    }
  }

  async function loadDashboard() {
    try {
      state.data = await sync.fetchDashboardData();
      if (state.data.mode === "cloud") {
        $("btn-auto-refresh")?.classList.remove("hidden");
        $("btn-refresh")?.classList.remove("hidden");
      }
      renderFilterBar();
      renderKpis();
      renderActiveTab();
    } catch (err) {
      $("dashboard-error").textContent = String(err.message || err);
      $("dashboard-error").classList.remove("hidden");
    }
  }

  function renderKpis() {
    const { sessions, attempts, writings, scopedTopics } = getFilteredData();
    const scopedIds = new Set(scopedTopics.map((t) => t.id));
    const count = sessions.length;
    const avg = count
      ? (
          sessions.reduce((acc, s) => {
            const done = (Array.isArray(s.completed_levels) ? s.completed_levels : []).filter((id) =>
              scopedIds.has(id)
            ).length;
            return acc + done;
          }, 0) / count
        ).toFixed(1)
      : "0.0";
    const firstTry = attempts.filter((a) => (a.mistakes || 0) === 0).length;
    const rate = attempts.length ? `${Math.round((firstTry / attempts.length) * 100)}%` : "-";

    $("kpi-students").textContent = String(count);
    $("kpi-avg-levels").textContent = `${avg} / ${scopedTopics.length}`;
    $("kpi-accuracy").textContent = rate;
    $("kpi-writings").textContent = String(writings.length);
  }

  function renderActiveTab() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === state.activeTab);
    });
    const panel = $("tab-panel");
    if (state.activeTab === "progress") renderProgressTab(panel);
    else if (state.activeTab === "mistakes") renderMistakesTab(panel);
    else renderWritingsTab(panel);
  }

  function renderProgressTab(panel) {
    const { sessions, scopedTopics } = getFilteredData();
    const scopedIds = new Set(scopedTopics.map((t) => t.id));
    if (!sessions.length) {
      panel.innerHTML = `<div style="padding:36px 12px;text-align:center;color:var(--ink-muted);">暂无数据</div>`;
      return;
    }

    const sorted = sessions.slice().sort((a, b) => {
      const ca = (a.completed_levels || []).filter((id) => scopedIds.has(id)).length;
      const cb = (b.completed_levels || []).filter((id) => scopedIds.has(id)).length;
      if (cb !== ca) return cb - ca;
      return (b.score || 0) - (a.score || 0);
    });

    const rowsHtml = sorted
      .map((s) => {
        const completed = Array.isArray(s.completed_levels) ? s.completed_levels : [];
        const doneCount = completed.filter((id) => scopedIds.has(id)).length;
        const acc = s.total_attempts > 0 ? `${Math.round((s.total_correct / s.total_attempts) * 100)}%` : "-";
        const dots =
          scopedTopics.length <= 6
            ? `<span class="dot-row">${scopedTopics
                .map((l) => `<span class="lvl-dot ${completed.includes(l.id) ? "done" : ""}" title="${escapeHtml(l.title)}"></span>`)
                .join("")}</span>`
            : `<span style="font-variant-numeric:tabular-nums;">${doneCount} / ${scopedTopics.length}</span>`;

        return `
          <tr>
            <td><b>${escapeHtml(s.student_name)}</b></td>
            <td>${escapeHtml(levelLabel(s.current_level))}</td>
            <td>${dots}</td>
            <td style="font-weight:700;color:var(--gold);font-variant-numeric:tabular-nums;">${(s.score || 0).toLocaleString()}</td>
            <td style="font-variant-numeric:tabular-nums;">${s.total_correct || 0} / ${TOTAL_FIXED_ITEMS}</td>
            <td style="font-variant-numeric:tabular-nums;">${acc}</td>
            <td style="font-variant-numeric:tabular-nums;">${s.max_combo || 0}</td>
            <td>${s.input_mode === "keyboard" ? "键盘" : "词块"}</td>
            <td>${formatDuration(s.elapsed_seconds)}</td>
            <td style="color:var(--ink-muted);">${formatTimeAgo(s.updated_at)}</td>
          </tr>`;
      })
      .join("");

    panel.innerHTML = `
      <div class="table-scroll">
        <table class="clean-table">
          <thead>
            <tr>
              <th>姓名</th>
              <th>当前专题</th>
              <th>通关进度</th>
              <th>积分</th>
              <th>累计通过</th>
              <th>准确率</th>
              <th>连击</th>
              <th>方式</th>
              <th>用时</th>
              <th>活跃</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  function inferErrorCodeFromWords(wrongWords, levelId) {
    const words = (wrongWords || []).map((w) => String(w || "").toLowerCase());
    if (words.some((w) => ["am", "is", "are", "was", "were", "be"].includes(w))) {
      return "missing_be";
    }
    if (words.some((w) => ["who", "which", "whose", "that"].includes(w))) {
      return "relative_pronoun";
    }
    if (words.some((w) => ["it", "he", "she", "they"].includes(w))) {
      return "redundant_pronoun";
    }
    if (levelId === "passive" || levelId === "boss" || levelId === "g8-perfect") {
      return "participle_form";
    }
    if (levelId === "g7-there-be") return "there_be";
    if (levelId === "g7-noun-art") return "article_pronoun";
    if (levelId === "g8-comparison") return "comparison_form";
    if (levelId === "g8-nonfinite") return "non_finite";
    if (String(levelId || "").startsWith("g9-")) return "clause_structure";
    return "agreement_or_order";
  }

  function renderMistakesTab(panel) {
    const { attempts } = getFilteredData();
    const taxonomy = curriculum.ERROR_TAXONOMY || {};
    const categoryCounts = {};
    const hingeStats = {};
    const map = new Map();

    attempts.forEach((a) => {
      if (String(a.item_id || "").startsWith("hinge-")) {
        if (!hingeStats[a.item_id]) {
          hingeStats[a.item_id] = { total: 0, pass: 0 };
        }
        hingeStats[a.item_id].total += 1;
        if (!a.mistakes) hingeStats[a.item_id].pass += 1;
        if (a.mistakes > 0 && a.error_code) {
          categoryCounts[a.error_code] = (categoryCounts[a.error_code] || 0) + a.mistakes;
        }
        return;
      }

      if (!a.mistakes || a.mistakes <= 0) return;
      const topicId = resolveAttemptTopicId(a);
      const code = a.error_code || inferErrorCodeFromWords(a.wrong_words, topicId);
      categoryCounts[code] = (categoryCounts[code] || 0) + a.mistakes;

      if (!map.has(a.item_id)) {
        const meta = itemMap.get(a.item_id) || {};
        map.set(a.item_id, {
          item_id: a.item_id,
          english: a.english || meta.english || "",
          chinese: meta.chinese || "",
          ccq: meta.ccq || meta.hint || "",
          level_id: topicId,
          totalMistakes: 0,
          students: new Set(),
          wrongWords: {},
        });
      }
      const entry = map.get(a.item_id);
      entry.totalMistakes += a.mistakes;
      entry.students.add(a.student_name);
      (a.wrong_words || []).forEach((w) => {
        entry.wrongWords[w] = (entry.wrongWords[w] || 0) + 1;
      });
    });

    const totalErrCount = Object.values(categoryCounts).reduce((sum, n) => sum + n, 0);
    const rankedCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
    const hingeEntries = Object.entries(hingeStats).filter(([, s]) => s.total > 0);

    let summaryHtml = "";
    if (totalErrCount > 0 || hingeEntries.length > 0) {
      const catPills = rankedCategories
        .map(([code, cnt]) => {
          const info = taxonomy[code] || { label: code };
          const pct = totalErrCount ? Math.round((cnt / totalErrCount) * 100) : 0;
          return `<span class="diag-pill">${escapeHtml(info.label)} ${pct}%</span>`;
        })
        .join("");

      const topAction =
        rankedCategories.length && taxonomy[rankedCategories[0][0]]
          ? `<div style="font-size:14px;font-weight:600;color:var(--ink);margin-top:8px;">${escapeHtml(taxonomy[rankedCategories[0][0]].action)}</div>`
          : "";

      const hingePills = hingeEntries
        .map(([hingeId, s]) => {
          const hMeta = hingeMap.get(hingeId);
          const topic = hMeta ? curriculum.getTopic(hMeta.afterLevel) : null;
          const label = topic ? topic.title : hingeId.replace(/^hinge-/, "");
          const passRate = Math.round((s.pass / s.total) * 100);
          return `<span class="diag-pill pass">${escapeHtml(label)}诊断 首答通过 ${passRate}%</span>`;
        })
        .join("");

      summaryHtml = `
        <div class="error-summary-strip">
          ${catPills || hingePills ? `<div class="badge-row" style="margin:0;">${catPills}${hingePills}</div>` : ""}
          ${topAction}
        </div>`;
    }

    const ranked = Array.from(map.values())
      .sort((a, b) => b.totalMistakes - a.totalMistakes)
      .slice(0, 10);

    if (!ranked.length && !summaryHtml) {
      panel.innerHTML = `<div style="padding:36px 12px;text-align:center;color:var(--ink-muted);">暂无错题</div>`;
      return;
    }

    panel.innerHTML = `
      ${summaryHtml}
      ${
        ranked.length
          ? `<div class="exhibit-list" style="margin-top:0;">
              ${ranked
                .map((m, idx) => {
                  const topWords = Object.entries(m.wrongWords)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5)
                    .map(([w, cnt]) => `<span class="diag-pill">${escapeHtml(w)} (${cnt})</span>`)
                    .join("");

                  return `
                    <div class="exhibit-item" style="background:#ffffff;">
                      <div class="badge-row" style="margin-bottom:8px;">
                        <span class="diag-pill" style="border-color:var(--coral);color:var(--coral);">第 ${idx + 1} 位（出错 ${m.totalMistakes} 次）</span>
                        <span class="diag-pill">${m.students.size} 名学生</span>
                        <span style="font-size:13px;color:var(--ink-muted);">${escapeHtml(levelLabel(m.level_id))}</span>
                      </div>
                      <div style="font-size:18px;font-weight:700;">${escapeHtml(m.english)}</div>
                      <div style="font-size:14px;color:var(--ink-muted);margin-top:2px;">${escapeHtml(m.chinese)}</div>
                      <div style="font-size:14px;color:var(--ink);margin-top:8px;">讲评要点：${escapeHtml(m.ccq)}</div>
                      ${topWords ? `<div class="badge-row" style="margin:10px 0 0;">${topWords}</div>` : ""}
                    </div>`;
                })
                .join("")}
            </div>`
          : ""
      }`;
  }

  function analyzeWritingChecks(w) {
    const topicId = resolveWritingTopicId(w);
    if (analyzer && typeof analyzer.analyze === "function") {
      return analyzer.analyze(w.sentence || "", topicId).topicChecks || [];
    }
    return [
      { label: "定语从句", pass: Boolean(w.has_attributive) },
      { label: "被动语态", pass: Boolean(w.has_passive) },
    ];
  }

  function renderWritingsTab(panel) {
    const { writings: scopedWritings } = getFilteredData();
    const presentPromptIds = Array.from(new Set(scopedWritings.map((w) => w.prompt_id).filter(Boolean)));
    const activeFilter =
      state.writingTopicFilter === "ALL" || presentPromptIds.includes(state.writingTopicFilter)
        ? state.writingTopicFilter
        : "ALL";
    state.writingTopicFilter = activeFilter;

    const writings = scopedWritings.filter((w) => activeFilter === "ALL" || w.prompt_id === activeFilter);

    const promptButtons = presentPromptIds
      .map((pid) => {
        const p = promptMap.get(pid);
        const title = p ? p.title : pid;
        return `<button type="button" class="tool-chip ${activeFilter === pid ? "active" : ""}" data-wf="${escapeHtml(pid)}">${escapeHtml(title)}</button>`;
      })
      .join("");

    const filterHtml =
      presentPromptIds.length > 1
        ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
            <button type="button" class="tool-chip ${activeFilter === "ALL" ? "active" : ""}" data-wf="ALL">全部 (${scopedWritings.length})</button>
            ${promptButtons}
          </div>`
        : "";

    if (!writings.length) {
      panel.innerHTML = filterHtml + `<div style="padding:36px 12px;text-align:center;color:var(--ink-muted);">暂无作品</div>`;
    } else {
      panel.innerHTML =
        filterHtml +
        `<div class="wall-grid">
          ${writings
            .map((w, idx) => {
              const checks = analyzeWritingChecks(w);
              const pills = checks
                .map((c) => `<span class="diag-pill ${c.pass ? "pass" : ""}">${escapeHtml(c.label)}</span>`)
                .join("");
              return `
              <div class="wall-item">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--ink-muted);margin-bottom:8px;">
                    <b style="color:var(--ink);font-size:14px;">${escapeHtml(w.student_name)}</b>
                    <span>${escapeHtml(w.prompt_title || "")} ${formatTimeAgo(w.created_at)}</span>
                  </div>
                  <div style="font-size:17px;font-weight:600;line-height:1.5;">${escapeHtml(w.sentence)}</div>
                </div>
                <div>
                  <div class="badge-row" style="margin-bottom:10px;">
                    ${pills}
                  </div>
                  <button type="button" class="btn btn-sm" style="width:100%;" data-proj="${idx}">大字投屏</button>
                </div>
              </div>`;
            })
            .join("")}
        </div>`;

      panel.querySelectorAll("[data-proj]").forEach((btn) => {
        btn.onclick = () => {
          const item = writings[Number(btn.getAttribute("data-proj"))];
          if (item) openProjector(item);
        };
      });
    }

    panel.querySelectorAll("[data-wf]").forEach((btn) => {
      btn.onclick = () => {
        state.writingTopicFilter = btn.getAttribute("data-wf");
        renderWritingsTab(panel);
      };
    });
  }

  function openProjector(w) {
    const modal = $("teacher-modal-root");
    const checks = analyzeWritingChecks(w);
    const pills = checks
      .map((c) => `<span class="diag-pill ${c.pass ? "pass" : ""}">${escapeHtml(c.label)}：${c.pass ? "达标" : "待完善"}</span>`)
      .join("");

    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:780px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <span style="font-size:15px;font-weight:600;">${escapeHtml(w.student_name)} / ${escapeHtml(w.prompt_title || "")}</span>
            <button type="button" class="btn btn-sm" id="btn-close-proj">关闭</button>
          </div>
          <div class="projector-text">${escapeHtml(w.sentence)}</div>
          <div class="badge-row" style="margin-bottom:0;">
            ${pills}
          </div>
        </div>
      </div>`;
    modal.classList.remove("hidden");
    $("btn-close-proj").onclick = () => modal.classList.add("hidden");
  }

  function exportCsv() {
    const { sessions, writings } = getFilteredData();
    const rows = [["类型", "姓名", "当前专题", "通关数", "积分", "累计通过", "总尝试", "连击", "造句内容"]];

    sessions.forEach((s) => {
      rows.push([
        "进度",
        s.student_name,
        levelLabel(s.current_level),
        (s.completed_levels || []).length,
        s.score || 0,
        s.total_correct || 0,
        s.total_attempts || 0,
        s.max_combo || 0,
        "",
      ]);
    });

    writings.forEach((w) => {
      rows.push([
        "展签写作",
        w.student_name,
        w.prompt_title,
        "",
        "",
        w.has_attributive ? "含定语从句" : "",
        w.has_passive ? "含被动语态" : "",
        "",
        w.sentence,
      ]);
    });

    const csv =
      "\uFEFF" +
      rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sentence-workshop-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  function openImportModal() {
    const modal = $("teacher-modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:600px;">
          <h2 style="margin:0 0 12px;">导入</h2>
          <textarea id="import-codes-input" class="writing-box" rows="6" placeholder="粘贴同步码"></textarea>
          <div id="import-status" class="hidden" style="margin-top:12px;"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" id="btn-clear-local-data">清空</button>
            <div style="display:flex;gap:10px;">
              <button type="button" class="btn" id="btn-close-import">关闭</button>
              <button type="button" class="btn btn-primary" id="btn-run-import">导入</button>
            </div>
          </div>
        </div>
      </div>`;
    modal.classList.remove("hidden");

    const statusEl = $("import-status");
    const inputEl = $("import-codes-input");

    $("btn-close-import").onclick = () => modal.classList.add("hidden");
    $("btn-clear-local-data").onclick = async () => {
      if (!confirm("确认清空数据？")) return;
      sync.clearLocalData();
      await loadDashboard();
      statusEl.className = "diag-pill";
      statusEl.textContent = "已清空";
      statusEl.classList.remove("hidden");
    };
    $("btn-run-import").onclick = async () => {
      const res = sync.importSyncCodes(inputEl.value);
      if (res.importedCount > 0) {
        await loadDashboard();
        inputEl.value = "";
        statusEl.className = "diag-pill pass";
        statusEl.textContent = `已导入 ${res.importedCount} 人：${res.studentNames.join("、")}`;
        statusEl.classList.remove("hidden");
      } else if (res.skippedCount > 0) {
        statusEl.className = "diag-pill";
        statusEl.textContent = "已是最新数据";
        statusEl.classList.remove("hidden");
      } else {
        statusEl.className = "l1-warning";
        statusEl.textContent = "未找到有效同步码";
        statusEl.classList.remove("hidden");
      }
    };
  }

  function enterDashboard() {
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.activeTab = btn.getAttribute("data-tab");
        renderActiveTab();
      };
    });

    $("btn-import-codes").onclick = openImportModal;
    if ($("btn-refresh")) $("btn-refresh").onclick = loadDashboard;
    if ($("btn-auto-refresh")) {
      $("btn-auto-refresh").onclick = () => {
        state.autoRefresh = !state.autoRefresh;
        $("btn-auto-refresh").classList.toggle("active", state.autoRefresh);
        $("btn-auto-refresh").textContent = state.autoRefresh ? "自动刷新：开" : "自动刷新：关";
        if (refreshTimer) clearInterval(refreshTimer);
        if (state.autoRefresh) refreshTimer = setInterval(loadDashboard, 10000);
      };
    }
    $("btn-export-csv").onclick = exportCsv;

    loadDashboard();
  }

  document.addEventListener("DOMContentLoaded", enterDashboard);
})();
