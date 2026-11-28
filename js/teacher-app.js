/**
 * 句型工坊老师端看板逻辑（极简白盒画廊版，免班级筛选）
 */
(function () {
  const cfg = window.APP_CONFIG || {};
  const curriculum = window.CURRICULUM;
  const sync = window.SyncClient;

  const PASS_KEY = "gq_teacher_unlocked_v2";
  const TOTAL_FIXED_ITEMS =
    curriculum.getLevelItems("passive").length +
    curriculum.getLevelItems("attributive").length +
    curriculum.getLevelItems("boss").length;

  const state = {
    activeTab: "progress",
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
    const found = curriculum.levels.find((l) => l.id === id);
    return found ? found.title : id;
  }

  async function loadDashboard() {
    try {
      state.data = await sync.fetchDashboardData();
      const badge = $("teacher-sync-badge");
      if (state.data.mode === "cloud") {
        badge.className = "diag-pill pass";
        badge.textContent = "云端实时同步";
      } else {
        badge.className = "diag-pill";
        badge.textContent = "同步码模式";
      }
      renderKpis();
      renderActiveTab();
    } catch (err) {
      $("dashboard-error").textContent = String(err.message || err);
      $("dashboard-error").classList.remove("hidden");
    }
  }

  function renderKpis() {
    const { sessions, attempts, writings } = state.data;
    const count = sessions.length;
    const avg = count
      ? (
          sessions.reduce((acc, s) => acc + (Array.isArray(s.completed_levels) ? s.completed_levels.length : 0), 0) /
          count
        ).toFixed(1)
      : "0.0";
    const firstTry = attempts.filter((a) => (a.mistakes || 0) === 0).length;
    const rate = attempts.length ? `${Math.round((firstTry / attempts.length) * 100)}%` : "-";

    $("kpi-students").textContent = String(count);
    $("kpi-avg-levels").textContent = `${avg} / 4`;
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
    const { sessions } = state.data;
    if (!sessions.length) {
      panel.innerHTML = `<div style="padding:36px 12px;text-align:center;color:var(--ink-muted);">暂无学生作答数据，点击右上角「导入同步码」汇总线上学生进度，或点击「生成模拟数据」预览。</div>`;
      return;
    }

    const sorted = sessions.slice().sort((a, b) => {
      const ca = (a.completed_levels || []).length;
      const cb = (b.completed_levels || []).length;
      if (cb !== ca) return cb - ca;
      return (b.score || 0) - (a.score || 0);
    });

    const rowsHtml = sorted
      .map((s) => {
        const completed = Array.isArray(s.completed_levels) ? s.completed_levels : [];
        const acc = s.total_attempts > 0 ? `${Math.round((s.total_correct / s.total_attempts) * 100)}%` : "-";
        const dots = curriculum.levels
          .map((l) => `<span class="lvl-dot ${completed.includes(l.id) ? "done" : ""}" title="${escapeHtml(l.title)}"></span>`)
          .join("");

        return `
          <tr>
            <td><b>${escapeHtml(s.student_name)}</b></td>
            <td>${escapeHtml(levelLabel(s.current_level))}</td>
            <td><span class="dot-row">${dots}</span></td>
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
              <th>当前关卡</th>
              <th>通关进度</th>
              <th>积分</th>
              <th>通过题数</th>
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

  function renderMistakesTab(panel) {
    const { attempts } = state.data;
    const map = new Map();

    attempts.forEach((a) => {
      if (!a.mistakes || a.mistakes <= 0) return;
      if (!map.has(a.item_id)) {
        const meta = curriculum.items.find((it) => it.id === a.item_id) || {};
        map.set(a.item_id, {
          item_id: a.item_id,
          english: a.english,
          chinese: meta.chinese || "",
          ccq: meta.ccq || meta.hint || "",
          level_id: a.level_id,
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

    const ranked = Array.from(map.values())
      .sort((a, b) => b.totalMistakes - a.totalMistakes)
      .slice(0, 10);

    if (!ranked.length) {
      panel.innerHTML = `<div style="padding:36px 12px;text-align:center;color:var(--ink-muted);">暂无错题记录。</div>`;
      return;
    }

    panel.innerHTML = `
      <div class="exhibit-list" style="margin-top:0;">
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
      </div>`;
  }

  function renderWritingsTab(panel) {
    const writings = state.data.writings.filter(
      (w) => state.writingTopicFilter === "ALL" || w.prompt_id === state.writingTopicFilter
    );

    const filterHtml = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
        <button type="button" class="tool-chip ${state.writingTopicFilter === "ALL" ? "active" : ""}" data-wf="ALL">全部 (${state.data.writings.length})</button>
        <button type="button" class="tool-chip ${state.writingTopicFilter === "w-culture" ? "active" : ""}" data-wf="w-culture">中国传统文化</button>
        <button type="button" class="tool-chip ${state.writingTopicFilter === "w-tech" ? "active" : ""}" data-wf="w-tech">科技发明</button>
      </div>`;

    if (!writings.length) {
      panel.innerHTML = filterHtml + `<div style="padding:36px 12px;text-align:center;color:var(--ink-muted);">暂无第 4 关造句提交。</div>`;
    } else {
      panel.innerHTML =
        filterHtml +
        `<div class="wall-grid">
          ${writings
            .map(
              (w, idx) => `
              <div class="wall-item">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--ink-muted);margin-bottom:8px;">
                    <b style="color:var(--ink);font-size:14px;">${escapeHtml(w.student_name)}</b>
                    <span>${formatTimeAgo(w.created_at)}</span>
                  </div>
                  <div style="font-size:17px;font-weight:600;line-height:1.5;">${escapeHtml(w.sentence)}</div>
                </div>
                <div>
                  <div class="badge-row" style="margin-bottom:10px;">
                    <span class="diag-pill ${w.has_attributive ? "pass" : ""}">${w.has_attributive ? `定语从句 (${escapeHtml((w.matched_relative || []).join(", "))})` : "无定语从句"}</span>
                    <span class="diag-pill ${w.has_passive ? "pass" : ""}">${w.has_passive ? `被动语态 (${escapeHtml((w.matched_passive || []).join(", "))})` : "无被动语态"}</span>
                  </div>
                  <button type="button" class="btn btn-sm" style="width:100%;" data-proj="${idx}">大字投屏</button>
                </div>
              </div>`
            )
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
    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:780px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <span style="font-size:15px;font-weight:600;">${escapeHtml(w.student_name)}</span>
            <button type="button" class="btn btn-sm" id="btn-close-proj">关闭</button>
          </div>
          <div class="projector-text">${escapeHtml(w.sentence)}</div>
          <div class="badge-row" style="margin-bottom:0;">
            <span class="diag-pill ${w.has_attributive ? "pass" : ""}">${w.has_attributive ? `定语从句：${escapeHtml((w.matched_relative || []).join(", "))}` : "未检出定语从句"}</span>
            <span class="diag-pill ${w.has_passive ? "pass" : ""}">${w.has_passive ? `被动语态：${escapeHtml((w.matched_passive || []).join(", "))}` : "未检出被动语态"}</span>
          </div>
        </div>
      </div>`;
    modal.classList.remove("hidden");
    $("btn-close-proj").onclick = () => modal.classList.add("hidden");
  }

  function exportCsv() {
    const { sessions, writings } = state.data;
    const rows = [["类型", "姓名", "当前关卡", "通关数", "积分", "正确题数", "总尝试", "连击", "造句内容"]];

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
        w.has_attributive ? "含定语从句" : "无定语从句",
        w.has_passive ? "含被动语态" : "无被动语态",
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
        <div class="modal-box" style="max-width:640px;">
          <h2 style="margin:0 0 6px;">导入线上学生同步码</h2>
          <p style="margin:0 0 12px;font-size:14px;color:var(--ink-muted);">直接粘贴课堂聊天记录或同步码，自动批量识别所有 GQ1 同步码</p>
          <textarea id="import-codes-input" class="writing-box" rows="6" placeholder="将 Zoom、ClassIn 或微信群中的学生同步码整段粘贴至此"></textarea>
          <div id="import-status" class="hidden" style="margin-top:12px;"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:14px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" id="btn-clear-local-data">清空本地数据</button>
            <div style="display:flex;gap:10px;">
              <button type="button" class="btn" id="btn-close-import">关闭</button>
              <button type="button" class="btn btn-primary" id="btn-run-import">识别并导入</button>
            </div>
          </div>
        </div>
      </div>`;
    modal.classList.remove("hidden");

    const statusEl = $("import-status");
    const inputEl = $("import-codes-input");

    $("btn-close-import").onclick = () => modal.classList.add("hidden");
    $("btn-clear-local-data").onclick = async () => {
      if (!confirm("确认清空当前看板中的本地数据？")) return;
      sync.clearLocalData();
      await loadDashboard();
      statusEl.className = "diag-pill";
      statusEl.textContent = "已清空本地数据";
      statusEl.classList.remove("hidden");
    };
    $("btn-run-import").onclick = async () => {
      const res = sync.importSyncCodes(inputEl.value);
      if (res.importedCount > 0) {
        await loadDashboard();
        inputEl.value = "";
        statusEl.className = "diag-pill pass";
        statusEl.textContent = `已导入 ${res.importedCount} 名学生：${res.studentNames.join("、")}`;
        statusEl.classList.remove("hidden");
      } else {
        statusEl.className = "l1-warning";
        statusEl.textContent = "未识别到有效的 GQ1 同步码，请确认已复制完整内容";
        statusEl.classList.remove("hidden");
      }
    };
  }

  function enterDashboard() {
    $("gate-view").classList.add("hidden");
    $("dashboard-view").classList.remove("hidden");

    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        state.activeTab = btn.getAttribute("data-tab");
        renderActiveTab();
      };
    });

    $("btn-import-codes").onclick = openImportModal;
    $("btn-refresh").onclick = loadDashboard;
    $("btn-auto-refresh").onclick = () => {
      state.autoRefresh = !state.autoRefresh;
      $("btn-auto-refresh").classList.toggle("active", state.autoRefresh);
      $("btn-auto-refresh").textContent = state.autoRefresh ? "自动刷新：开" : "自动刷新：关";
      if (refreshTimer) clearInterval(refreshTimer);
      if (state.autoRefresh) refreshTimer = setInterval(loadDashboard, 10000);
    };
    $("btn-seed-demo").onclick = () => {
      sync.seedDemoData();
      loadDashboard();
    };
    $("btn-export-csv").onclick = exportCsv;

    loadDashboard();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const expected = String(cfg.teacherPasscode || "2026");
    if (sessionStorage.getItem(PASS_KEY) === expected) {
      enterDashboard();
      return;
    }

    $("gate-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if ($("gate-passcode").value.trim() === expected) {
        sessionStorage.setItem(PASS_KEY, expected);
        enterDashboard();
      } else {
        $("gate-error").classList.remove("hidden");
      }
    });
  });
})();
