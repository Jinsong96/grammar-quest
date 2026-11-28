/**
 * 句型工坊学生端主逻辑
 * - 极简纯白舞台 + 滚动积分 + 弹簧鼓励词 + 句法拆解卡片
 * - 支持 iPad 词块触控与键盘跟打双模式
 * - 温和 Canvas 粒子庆祝（仅里程碑与通关触发）
 */
(function () {
  const curriculum = window.CURRICULUM;
  const analyzer = window.GrammarAnalyzer;
  const sound = window.SoundEngine;
  const sync = window.SyncClient;

  const SVG_SPEAKER =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const SVG_MUTE =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  const state = {
    sessionId: "",
    studentName: "",
    currentLevel: "passive",
    levelIndices: { passive: 0, attributive: 0, boss: 0 },
    completedLevels: [],
    totalCorrect: 0,
    totalAttempts: 0,
    combo: 0,
    maxCombo: 0,
    score: 0,
    displayedScore: 0,
    elapsedSeconds: 0,
    inputMode: "tiles",
    speechRate: 0.95,
    muted: false,

    itemStartAt: Date.now(),
    itemMistakes: 0,
    itemWrongWords: [],
    usedHint: false,
    solvedCurrent: false,
    lastCheckFailed: false,
    bankTiles: [],
    placedTiles: [],
    typingValues: [],
    typingStatuses: [],
    levelMistakeLog: [],

    activePromptId: "w-culture",
    writingText: "",
    writings: [],
  };

  let timerHandle = null;
  let scoreAnimRaf = null;
  let particleRaf = null;
  const particles = [];

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeWord(w) {
    return String(w || "")
      .trim()
      .toLowerCase()
      .replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, "");
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (
      copy.length > 1 &&
      copy.every((t, idx) => normalizeWord(t.word) === normalizeWord(arr[idx].word))
    ) {
      [copy[0], copy[copy.length - 1]] = [copy[copy.length - 1], copy[0]];
    }
    return copy;
  }

  /* 轻柔粒子动效（遵循 MotionSites 节制原则：仅里程碑或通关触发，不常驻） */
  function burstParticles(count) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = $("fx-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ["#2e8b57", "#6f42c1", "#d97706", "#3b82f6", "#e05a36"];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.34;
    for (let i = 0; i < (count || 28); i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 3 + Math.random() * 5.5;
      particles.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: 4 + Math.random() * 4,
        color: palette[i % palette.length],
        alpha: 1,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
      });
    }

    if (particleRaf) return;
    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        p.rot += p.vrot;
        p.alpha -= 0.016;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      if (particles.length) {
        particleRaf = requestAnimationFrame(tick);
      } else {
        particleRaf = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
    particleRaf = requestAnimationFrame(tick);
  }

  /* 金色积分滚动动画 */
  function animateScoreTo(target, delta) {
    const scoreEl = $("score-value");
    const wrap = $("score-wrap");
    if (!scoreEl) return;

    if (delta > 0 && wrap) {
      const tag = document.createElement("span");
      tag.className = "score-delta";
      tag.textContent = `+${delta.toLocaleString()}`;
      wrap.appendChild(tag);
      setTimeout(() => tag.remove(), 950);
    }

    const startVal = state.displayedScore;
    if (startVal === target) {
      scoreEl.textContent = target.toLocaleString();
      return;
    }
    const startTs = performance.now();
    const duration = 520;
    if (scoreAnimRaf) cancelAnimationFrame(scoreAnimRaf);
    const step = (now) => {
      const p = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      state.displayedScore = Math.round(startVal + (target - startVal) * eased);
      scoreEl.textContent = state.displayedScore.toLocaleString();
      if (p < 1) {
        scoreAnimRaf = requestAnimationFrame(step);
      } else {
        state.displayedScore = target;
        scoreAnimRaf = null;
      }
    };
    scoreAnimRaf = requestAnimationFrame(step);
  }

  function saveProgress() {
    sync.saveStudentLocalState({
      sessionId: state.sessionId,
      studentName: state.studentName,
      currentLevel: state.currentLevel,
      levelIndices: state.levelIndices,
      completedLevels: state.completedLevels,
      totalCorrect: state.totalCorrect,
      totalAttempts: state.totalAttempts,
      maxCombo: state.maxCombo,
      score: state.score,
      elapsedSeconds: state.elapsedSeconds,
      inputMode: state.inputMode,
      writings: state.writings,
    });
  }

  function pushSession() {
    if (!state.sessionId) return;
    sync.upsertSession({
      id: state.sessionId,
      student_name: state.studentName,
      current_level: state.currentLevel,
      completed_levels: state.completedLevels,
      total_correct: state.totalCorrect,
      total_attempts: state.totalAttempts,
      max_combo: state.maxCombo,
      score: state.score,
      elapsed_seconds: state.elapsedSeconds,
      input_mode: state.inputMode,
    });
  }

  function startTimer() {
    if (timerHandle) clearInterval(timerHandle);
    timerHandle = setInterval(() => {
      state.elapsedSeconds += 1;
      if (state.elapsedSeconds % 15 === 0) {
        saveProgress();
        pushSession();
      }
    }, 1000);
  }

  function getCurrentItems() {
    return curriculum.getLevelItems(state.currentLevel);
  }

  function getCurrentItem() {
    const list = getCurrentItems();
    const idx = state.levelIndices[state.currentLevel] || 0;
    return list[Math.min(idx, Math.max(0, list.length - 1))];
  }

  function setupCurrentItem() {
    state.itemStartAt = Date.now();
    state.itemMistakes = 0;
    state.itemWrongWords = [];
    state.usedHint = false;
    state.solvedCurrent = false;
    state.lastCheckFailed = false;

    if (state.currentLevel === "writing") {
      renderAll();
      return;
    }

    const item = getCurrentItem();
    if (!item) return;

    const rawTokens = item.english.split(/\s+/).filter(Boolean);
    const orderedTiles = rawTokens.map((word, idx) => ({
      tileId: `${item.id}-t-${idx}`,
      word,
      used: false,
    }));

    state.bankTiles = shuffleArray(orderedTiles);
    state.placedTiles = [];
    state.typingValues = rawTokens.map(() => "");
    state.typingStatuses = rawTokens.map(() => "idle");

    renderAll();

    if (state.inputMode === "keyboard") {
      setTimeout(() => {
        const first = document.querySelector(".word-slot-input");
        if (first) first.focus();
      }, 40);
    }
  }

  function handlePlaceTile(tileId) {
    if (state.solvedCurrent) return;
    const bankItem = state.bankTiles.find((t) => t.tileId === tileId);
    if (!bankItem || bankItem.used) return;
    bankItem.used = true;
    state.placedTiles.push({ tileId: bankItem.tileId, word: bankItem.word, status: "idle" });
    state.lastCheckFailed = false;
    sound.playTap();
    renderPracticeStage();
  }

  function handleRemovePlacedTile(index) {
    if (state.solvedCurrent) return;
    const removed = state.placedTiles[index];
    if (!removed) return;
    state.placedTiles.splice(index, 1);
    const bankItem = state.bankTiles.find((t) => t.tileId === removed.tileId);
    if (bankItem) bankItem.used = false;
    state.placedTiles.forEach((t) => {
      t.status = "idle";
    });
    state.lastCheckFailed = false;
    sound.playRemove();
    renderPracticeStage();
  }

  function handleClear() {
    if (state.solvedCurrent) return;
    state.placedTiles = [];
    state.bankTiles.forEach((t) => {
      t.used = false;
    });
    state.typingValues = state.typingValues.map(() => "");
    state.typingStatuses = state.typingStatuses.map(() => "idle");
    state.lastCheckFailed = false;
    sound.playRemove();
    renderPracticeStage();
  }

  function checkAnswer() {
    if (state.solvedCurrent) {
      advanceNextItem();
      return;
    }

    const item = getCurrentItem();
    const targetTokens = item.english.split(/\s+/).filter(Boolean);
    state.totalAttempts += 1;

    let allMatch = true;
    const wrongWordsThisRound = [];

    if (state.inputMode === "tiles") {
      if (state.placedTiles.length !== targetTokens.length) allMatch = false;
      state.placedTiles.forEach((t, idx) => {
        const expected = targetTokens[idx];
        const ok = expected && normalizeWord(t.word) === normalizeWord(expected);
        t.status = ok ? "correct" : "wrong";
        if (!ok) {
          allMatch = false;
          wrongWordsThisRound.push(expected || t.word);
        }
      });
    } else {
      targetTokens.forEach((expected, idx) => {
        const userVal = state.typingValues[idx] || "";
        const ok = normalizeWord(userVal) === normalizeWord(expected);
        state.typingStatuses[idx] = ok ? "correct" : "wrong";
        if (!ok) {
          allMatch = false;
          wrongWordsThisRound.push(expected);
        }
      });
    }

    if (allMatch) {
      onItemSolved(item);
    } else {
      state.itemMistakes += 1;
      state.combo = 0;
      state.lastCheckFailed = true;
      wrongWordsThisRound.forEach((w) => {
        if (!state.itemWrongWords.includes(w)) state.itemWrongWords.push(w);
      });
      if (state.itemMistakes >= 2) {
        state.usedHint = true;
      }
      sound.playError();
      saveProgress();
      renderPracticeStage();
    }
  }

  function onItemSolved(item) {
    state.solvedCurrent = true;
    state.lastCheckFailed = false;
    state.totalCorrect += 1;

    const isPerfect = state.itemMistakes === 0;
    state.combo = isPerfect ? state.combo + 1 : 0;
    if (state.combo > state.maxCombo) state.maxCombo = state.combo;

    const gained = isPerfect ? 1000 + Math.min(state.combo - 1, 5) * 100 : 770;
    state.score += gained;

    if (!isPerfect) {
      state.levelMistakeLog.push({
        chinese: item.chinese,
        english: item.english,
        hint: item.ccq || item.hint,
      });
    }

    sound.playCorrect(Math.max(1, state.combo), isPerfect);
    sound.speak(item.english);

    if (item.isMilestone) {
      burstParticles(28);
    }

    sync.recordAttempt({
      session_id: state.sessionId,
      student_name: state.studentName,
      level_id: state.currentLevel,
      item_id: item.id,
      english: item.english,
      topic: item.topic,
      mistakes: state.itemMistakes,
      wrong_words: state.itemWrongWords,
      duration_ms: Date.now() - state.itemStartAt,
      used_hint: state.usedHint,
      mode: state.inputMode,
    });

    const items = getCurrentItems();
    const curIdx = state.levelIndices[state.currentLevel] || 0;
    if (curIdx >= items.length - 1 && !state.completedLevels.includes(state.currentLevel)) {
      state.completedLevels.push(state.currentLevel);
    }

    saveProgress();
    pushSession();
    renderChrome();
    animateScoreTo(state.score, gained);
    renderPracticeStage();
  }

  function advanceNextItem() {
    const items = getCurrentItems();
    const curIdx = state.levelIndices[state.currentLevel] || 0;
    if (curIdx < items.length - 1) {
      state.levelIndices[state.currentLevel] = curIdx + 1;
      saveProgress();
      setupCurrentItem();
    } else {
      sound.playLevelComplete();
      burstParticles(42);
      showLevelCompleteModal();
    }
  }

  function showLevelCompleteModal() {
    const levelMeta = curriculum.levels.find((l) => l.id === state.currentLevel);
    const nextIdx = curriculum.levels.findIndex((l) => l.id === state.currentLevel) + 1;
    const nextLevel = curriculum.levels[nextIdx];
    const accuracy =
      state.totalAttempts > 0 ? Math.round((state.totalCorrect / state.totalAttempts) * 100) : 100;

    const mistakesHtml = state.levelMistakeLog.length
      ? `<div style="margin-top:18px;">
          <div style="font-size:13px;font-weight:600;color:var(--ink-muted);margin-bottom:8px;">本关需要留意的句子</div>
          <div class="exhibit-list" style="margin-top:0;">
            ${state.levelMistakeLog
              .map(
                (m) => `<div class="exhibit-item">
                  <div style="font-weight:700;font-size:16px;">${escapeHtml(m.english)}</div>
                  <div style="font-size:14px;color:var(--ink-muted);margin-top:4px;">${escapeHtml(m.hint)}</div>
                </div>`
              )
              .join("")}
          </div>
        </div>`
      : `<div style="margin-top:16px;padding:12px 16px;border-radius:12px;background:var(--jade-soft);color:var(--jade);font-weight:600;font-size:15px;">本关全部一次通过</div>`;

    const modal = $("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <div style="font-size:13px;font-weight:600;color:var(--jade);margin-bottom:4px;">关卡完成</div>
          <h2 style="margin:0 0 6px;font-size:26px;">${escapeHtml(levelMeta.title)}</h2>
          <p style="margin:0;color:var(--ink-muted);font-size:15px;">${escapeHtml(levelMeta.goal)}</p>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:18px;">
            <div class="kpi-cell" style="padding:14px;">
              <div class="kpi-label">总分</div>
              <div class="kpi-num" style="font-size:24px;color:var(--gold);">${state.score.toLocaleString()}</div>
            </div>
            <div class="kpi-cell" style="padding:14px;">
              <div class="kpi-label">最高连击</div>
              <div class="kpi-num" style="font-size:24px;">${state.maxCombo}</div>
            </div>
            <div class="kpi-cell" style="padding:14px;">
              <div class="kpi-label">准确率</div>
              <div class="kpi-num" style="font-size:24px;">${accuracy}%</div>
            </div>
          </div>

          ${mistakesHtml}

          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:22px;flex-wrap:wrap;">
            <button type="button" class="btn" id="btn-level-report">提交数据</button>
            <button type="button" class="btn" id="btn-replay-level">再练一次</button>
            ${
              nextLevel
                ? `<button type="button" class="btn btn-primary" id="btn-next-level">继续 ${escapeHtml(nextLevel.title)}</button>`
                : `<button type="button" class="btn btn-primary" id="btn-close-modal">完成</button>`
            }
          </div>
        </div>
      </div>
    `;
    modal.classList.remove("hidden");

    $("btn-level-report").onclick = showReportModal;
    $("btn-replay-level").onclick = () => {
      modal.classList.add("hidden");
      state.levelIndices[state.currentLevel] = 0;
      state.levelMistakeLog = [];
      setupCurrentItem();
    };
    if (nextLevel) {
      $("btn-next-level").onclick = () => {
        modal.classList.add("hidden");
        switchLevel(nextLevel.id);
      };
    } else {
      $("btn-close-modal").onclick = () => modal.classList.add("hidden");
    }
  }

  function switchLevel(levelId) {
    state.currentLevel = levelId;
    state.levelMistakeLog = [];
    saveProgress();
    pushSession();
    setupCurrentItem();
  }

  function renderChrome() {
    const tabsEl = $("level-tabs");
    tabsEl.innerHTML = curriculum.levels
      .map((lvl) => {
        const active = lvl.id === state.currentLevel ? "active" : "";
        const done = state.completedLevels.includes(lvl.id) ? "done" : "";
        return `<button type="button" class="level-pill ${active} ${done}" data-lvl="${lvl.id}">${escapeHtml(lvl.title)}</button>`;
      })
      .join("");

    tabsEl.querySelectorAll("[data-lvl]").forEach((btn) => {
      btn.onclick = () => switchLevel(btn.getAttribute("data-lvl"));
    });

    const counterEl = $("step-counter");
    const progressEl = $("progress-rail-fill");
    if (state.currentLevel === "writing") {
      counterEl.textContent = `${state.writings.length}/2`;
      progressEl.style.width = `${Math.min(100, (state.writings.length / 2) * 100)}%`;
    } else {
      const items = getCurrentItems();
      const idx = state.levelIndices[state.currentLevel] || 0;
      counterEl.textContent = `${idx + 1}/${items.length}`;
      const pct = Math.round(((idx + (state.solvedCurrent ? 1 : 0)) / items.length) * 100);
      progressEl.style.width = `${pct}%`;
    }

    $("mode-tiles-btn").classList.toggle("active", state.inputMode === "tiles");
    $("mode-keyboard-btn").classList.toggle("active", state.inputMode === "keyboard");
    $("btn-rate-toggle").textContent = state.speechRate < 0.9 ? "0.8x" : "1.0x";
    $("btn-sound-toggle").innerHTML = state.muted ? SVG_MUTE : SVG_SPEAKER;
    $("btn-switch-student").textContent = state.studentName;
    $("score-value").textContent = state.displayedScore.toLocaleString();
  }

  function renderPraiseText() {
    if (state.itemMistakes > 0) return { text: "Great", cls: "praise-headline is-great" };
    if (state.combo >= 5) return { text: `Amazing × ${state.combo}`, cls: "praise-headline" };
    if (state.combo >= 2) return { text: `Perfect × ${state.combo}`, cls: "praise-headline" };
    return { text: "Perfect", cls: "praise-headline" };
  }

  function renderSyntaxCards(item) {
    const chunks = item.chunks || [];
    return `
      <div class="syntax-cards-row">
        ${chunks
          .map((c, idx) => {
            const roleClass = c.role ? `role-${c.role}` : "";
            const pillHtml = c.tag ? `<span class="syntax-pill">${escapeHtml(c.tag)}</span>` : "";
            return `
              <div class="syntax-card ${roleClass}" style="--i:${idx}" data-speak-chunk="${escapeHtml(c.text)}">
                ${pillHtml}
                <div class="syntax-ipa">${escapeHtml(c.ipa || "")}</div>
                <div class="syntax-word">${escapeHtml(c.text)}</div>
                <div class="syntax-divider"></div>
                <div class="syntax-zh">${escapeHtml(c.zh || "")}</div>
                <div class="syntax-pos">${escapeHtml(c.pos || "")}</div>
              </div>`;
          })
          .join("")}
      </div>`;
  }

  function renderPracticeStage() {
    const shell = $("stage-shell");
    if (state.currentLevel === "writing") {
      renderWritingStage(shell);
      return;
    }

    const item = getCurrentItem();
    let contextHtml = "";
    if (item.mergePair && item.mergePair.length === 2) {
      contextHtml = `<div class="context-cue"><span>合并句子</span><b>${escapeHtml(item.mergePair[0])}</b><span>+</span><b>${escapeHtml(item.mergePair[1])}</b></div>`;
    } else if (item.activeCue) {
      contextHtml = `<div class="context-cue"><span>主动原型</span><b>${escapeHtml(item.activeCue)}</b></div>`;
    }

    let centerContent = "";
    if (state.solvedCurrent) {
      const praise = renderPraiseText();
      centerContent = `
        <div class="${praise.cls}">${escapeHtml(praise.text)}</div>
        ${renderSyntaxCards(item)}
        <div class="solved-chinese">${escapeHtml(item.chinese)}</div>
        <div class="solved-phonology">${escapeHtml(item.phonology || item.hint)}</div>
      `;
    } else {
      const interactionHtml =
        state.inputMode === "tiles"
          ? `
            <div class="tray-line ${state.lastCheckFailed ? "is-wrong" : ""}">
              ${
                state.placedTiles.length
                  ? state.placedTiles
                      .map((t, idx) => {
                        const wrongCls = t.status === "wrong" ? "wrong" : "";
                        return `<button type="button" class="word-tile placed ${wrongCls}" data-placed-idx="${idx}">${escapeHtml(t.word)}</button>`;
                      })
                      .join("")
                  : `<span class="tray-placeholder">点选下方词块完成造句</span>`
              }
            </div>
            <div class="tile-bank">
              ${state.bankTiles
                .map(
                  (t) =>
                    `<button type="button" class="word-tile ${t.used ? "used" : ""}" data-bank-id="${escapeHtml(t.tileId)}">${escapeHtml(t.word)}</button>`
                )
                .join("")}
            </div>`
          : (() => {
              const targetTokens = item.english.split(/\s+/).filter(Boolean);
              return `
                <div class="typing-slots">
                  ${targetTokens
                    .map((token, idx) => {
                      const cls = state.typingStatuses[idx] === "wrong" ? "wrong" : "";
                      const chWidth = Math.max(token.length + 2, 5);
                      return `<input type="text" class="word-slot-input ${cls}" data-slot-idx="${idx}" value="${escapeHtml(state.typingValues[idx] || "")}" style="width:${chWidth}ch" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />`;
                    })
                    .join("")}
                </div>`;
            })();

      centerContent = `
        <div class="anim-blur-rise" style="width:100%;display:flex;flex-direction:column;align-items:center;">
          ${contextHtml}
          <h1 class="prompt-chinese">${escapeHtml(item.chinese)}</h1>
          <p class="prompt-sub">${item.topic === "tech" ? "科技发明" : "中国传统文化"}</p>
          ${interactionHtml}
          ${state.usedHint ? `<div class="hint-drawer">${escapeHtml(item.ccq || item.hint)}</div>` : ""}
        </div>
      `;
    }

    const bottomDock = state.solvedCurrent
      ? `
        <div class="bottom-dock">
          <button type="button" class="dock-item" id="btn-speak">${SVG_SPEAKER} <span>播放发音</span></button>
          <button type="button" class="btn btn-primary" id="btn-check"><span class="keycap" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.3);box-shadow:none;">enter</span> 下一题</button>
        </div>`
      : `
        <div class="bottom-dock">
          <button type="button" class="dock-item" id="btn-speak">${SVG_SPEAKER} <span>播放发音</span></button>
          <button type="button" class="btn btn-primary" id="btn-check">检查答案</button>
          <button type="button" class="dock-item" id="btn-hint"><span class="keycap">?</span> <span>提示</span></button>
          <button type="button" class="dock-item" id="btn-clear"><span class="keycap">R</span> <span>重排</span></button>
        </div>`;

    shell.innerHTML = `<div class="practice-center">${centerContent}</div>${bottomDock}`;

    $("btn-speak").onclick = () => sound.speak(item.english);
    $("btn-check").onclick = checkAnswer;
    if ($("btn-hint")) {
      $("btn-hint").onclick = () => {
        state.usedHint = true;
        sound.playTap();
        renderPracticeStage();
      };
    }
    if ($("btn-clear")) {
      $("btn-clear").onclick = handleClear;
    }

    if (state.solvedCurrent) {
      shell.querySelectorAll("[data-speak-chunk]").forEach((card) => {
        card.onclick = () => sound.speak(card.getAttribute("data-speak-chunk"));
      });
    } else if (state.inputMode === "tiles") {
      shell.querySelectorAll("[data-bank-id]").forEach((btn) => {
        btn.onclick = () => handlePlaceTile(btn.getAttribute("data-bank-id"));
      });
      shell.querySelectorAll("[data-placed-idx]").forEach((btn) => {
        btn.onclick = () => handleRemovePlacedTile(Number(btn.getAttribute("data-placed-idx")));
      });
    } else {
      const inputs = Array.from(shell.querySelectorAll(".word-slot-input"));
      inputs.forEach((inp, idx) => {
        inp.addEventListener("input", (e) => {
          const val = e.target.value;
          sound.playKeyClick();
          if (val.endsWith(" ")) {
            state.typingValues[idx] = val.trim();
            e.target.value = state.typingValues[idx];
            if (inputs[idx + 1]) inputs[idx + 1].focus();
          } else {
            state.typingValues[idx] = val;
          }
          state.typingStatuses[idx] = "idle";
          inp.classList.remove("wrong");
        });
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !inp.value && inputs[idx - 1]) {
            e.preventDefault();
            inputs[idx - 1].focus();
          } else if (e.key === "Enter") {
            e.preventDefault();
            checkAnswer();
          }
        });
      });
    }
  }

  function renderWritingStage(shell) {
    const activePrompt =
      curriculum.writingPrompts.find((p) => p.id === state.activePromptId) ||
      curriculum.writingPrompts[0];
    const analysis = analyzer.analyze(state.writingText);

    const submittedHtml = state.writings.length
      ? state.writings
          .map(
            (w) => `
            <div class="exhibit-item">
              <div style="font-size:17px;font-weight:600;">${escapeHtml(w.sentence)}</div>
              <div class="badge-row" style="margin:8px 0 0;">
                <span class="diag-pill ${w.has_attributive ? "pass" : ""}">${w.has_attributive ? "已用定语从句" : "未检出定语从句"}</span>
                <span class="diag-pill ${w.has_passive ? "pass" : ""}">${w.has_passive ? "已用被动语态" : "未检出被动语态"}</span>
              </div>
            </div>`
          )
          .join("")
      : "";

    shell.innerHTML = `
      <div class="writing-stage anim-blur-rise">
        <div class="prompt-switch">
          ${curriculum.writingPrompts
            .map(
              (p) =>
                `<button type="button" class="tool-chip ${p.id === activePrompt.id ? "active" : ""}" data-prompt-id="${p.id}">${escapeHtml(p.title)}</button>`
            )
            .join("")}
          <button type="button" class="tool-chip" id="btn-report-card" style="margin-left:auto;">学习战报</button>
        </div>

        <p style="margin:0 0 10px;font-size:16px;color:var(--ink);">${escapeHtml(activePrompt.description)}</p>
        <div style="font-size:14px;color:var(--ink-muted);margin-bottom:12px;">
          参考句：${escapeHtml(activePrompt.example)}
          <button type="button" class="tool-chip" id="btn-speak-example" style="min-height:30px;padding:2px 10px;margin-left:6px;">朗读</button>
        </div>

        <div class="frame-row">
          ${(activePrompt.frames || [])
            .map(
              (f) => `<button type="button" class="phrase-chip" data-use-frame="${escapeHtml(f.text)}">${escapeHtml(f.label)}参考</button>`
            )
            .join("")}
        </div>

        ${curriculum.writingWordBank
          .map(
            (grp) => `
            <div style="margin-bottom:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              <span style="font-size:12.5px;color:var(--ink-muted);min-width:60px;">${escapeHtml(grp.group)}</span>
              ${grp.chips
                .map(
                  (chip) =>
                    `<button type="button" class="phrase-chip role-${grp.role}" data-insert-chip="${escapeHtml(chip)}">${escapeHtml(chip)}</button>`
                )
                .join("")}
            </div>`
          )
          .join("")}

        <textarea id="writing-textarea" class="writing-box" rows="3" placeholder="写下你的展签英语句子">${escapeHtml(state.writingText)}</textarea>

        <div id="live-diag-area">${renderWritingDiagnosticsHtml(analysis)}</div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;flex-wrap:wrap;">
          <button type="button" class="btn" id="btn-speak-mine">${SVG_SPEAKER} 朗读句子</button>
          <button type="button" class="btn btn-primary" id="btn-submit-writing">提交展签</button>
        </div>

        ${submittedHtml ? `<div class="exhibit-list">${submittedHtml}</div>` : ""}
      </div>
    `;

    shell.querySelectorAll("[data-prompt-id]").forEach((btn) => {
      btn.onclick = () => {
        state.activePromptId = btn.getAttribute("data-prompt-id");
        renderPracticeStage();
      };
    });

    $("btn-speak-example").onclick = () => sound.speak(activePrompt.example);
    $("btn-speak-mine").onclick = () => sound.speak(state.writingText);
    $("btn-report-card").onclick = showReportModal;

    const textarea = $("writing-textarea");
    textarea.addEventListener("input", (e) => {
      state.writingText = e.target.value;
      sound.playKeyClick();
      const diagBox = $("live-diag-area");
      if (diagBox) diagBox.innerHTML = renderWritingDiagnosticsHtml(analyzer.analyze(state.writingText));
    });

    shell.querySelectorAll("[data-use-frame]").forEach((btn) => {
      btn.onclick = () => {
        state.writingText = btn.getAttribute("data-use-frame");
        textarea.value = state.writingText;
        sound.playTap();
        const diagBox = $("live-diag-area");
        if (diagBox) diagBox.innerHTML = renderWritingDiagnosticsHtml(analyzer.analyze(state.writingText));
      };
    });

    shell.querySelectorAll("[data-insert-chip]").forEach((btn) => {
      btn.onclick = () => {
        const chip = btn.getAttribute("data-insert-chip");
        const start = textarea.selectionStart ?? state.writingText.length;
        const end = textarea.selectionEnd ?? state.writingText.length;
        const before = state.writingText.slice(0, start);
        const after = state.writingText.slice(end);
        const ins = (before && !/\s$/.test(before) ? " " : "") + chip + (after && !/^\s/.test(after) ? " " : "");
        state.writingText = before + ins + after;
        textarea.value = state.writingText;
        textarea.focus();
        sound.playTap();
        const diagBox = $("live-diag-area");
        if (diagBox) diagBox.innerHTML = renderWritingDiagnosticsHtml(analyzer.analyze(state.writingText));
      };
    });

    $("btn-submit-writing").onclick = async () => {
      const text = state.writingText.trim();
      const check = analyzer.analyze(text);
      if (check.wordCount < 4) {
        alert("请至少写出一句包含 4 个词以上的完整英文");
        return;
      }

      const res = await sync.saveWriting({
        session_id: state.sessionId,
        student_name: state.studentName,
        prompt_id: activePrompt.id,
        prompt_title: activePrompt.title,
        sentence: text,
        has_passive: check.hasPassive,
        has_attributive: check.hasAttributive,
        matched_passive: check.matchedPassive,
        matched_relative: check.matchedRelative,
      });

      state.writings.unshift(res.record);
      state.writingText = "";
      const bonus = (check.hasPassive ? 600 : 200) + (check.hasAttributive ? 600 : 200);
      state.score += bonus;

      if (state.writings.length >= 2 && !state.completedLevels.includes("writing")) {
        state.completedLevels.push("writing");
        sound.playLevelComplete();
        burstParticles(40);
      } else {
        sound.playCorrect(Math.max(1, state.writings.length), true);
        burstParticles(20);
      }

      saveProgress();
      pushSession();
      renderChrome();
      animateScoreTo(state.score, bonus);
      renderPracticeStage();
    };
  }

  function renderWritingDiagnosticsHtml(a) {
    const badges = `
      <div class="badge-row">
        <span class="diag-pill ${a.hasAttributive ? "pass" : ""}">
          ${a.hasAttributive ? `已检出定语从句（${escapeHtml(a.matchedRelative.join(", "))}）` : "待加入定语从句"}
        </span>
        <span class="diag-pill ${a.hasPassive ? "pass" : ""}">
          ${a.hasPassive ? `已检出被动语态（${escapeHtml(a.matchedPassive.join(", "))}）` : "待加入被动语态"}
        </span>
        <span class="diag-pill">词数 ${a.wordCount}</span>
      </div>`;
    const warnings = a.l1Warnings.map((w) => `<div class="l1-warning">${escapeHtml(w)}</div>`).join("");
    return badges + warnings;
  }

  async function copyTextSafe(text, targetTextarea, btnEl, doneLabel) {
    try {
      await navigator.clipboard.writeText(text);
      if (btnEl) btnEl.textContent = doneLabel;
    } catch (_) {
      if (targetTextarea) {
        const prev = targetTextarea.value;
        targetTextarea.value = text;
        targetTextarea.select();
        document.execCommand("copy");
        targetTextarea.value = prev;
      }
      if (btnEl) btnEl.textContent = doneLabel;
    }
  }

  function showReportModal() {
    saveProgress();
    pushSession();

    const accuracy =
      state.totalAttempts > 0 ? Math.round((state.totalCorrect / state.totalAttempts) * 100) : 100;
    const syncCode = sync.exportStudentSyncCode(
      {
        id: state.sessionId,
        student_name: state.studentName,
        current_level: state.currentLevel,
        completed_levels: state.completedLevels,
        total_correct: state.totalCorrect,
        total_attempts: state.totalAttempts,
        max_combo: state.maxCombo,
        score: state.score,
        elapsed_seconds: state.elapsedSeconds,
        input_mode: state.inputMode,
      },
      state.writings
    );
    const shareLine = `${state.studentName} ${syncCode}`;
    const summaryText = [
      `句型工坊学习战报`,
      `姓名：${state.studentName}`,
      `已通关：${state.completedLevels.length} / 4 关 | 积分：${state.score}`,
      `正确题数：${state.totalCorrect} | 准确率：${accuracy}% | 最高连击：${state.maxCombo}`,
      `展签写作（${state.writings.length} 句）：`,
      ...state.writings.map((w, i) => `${i + 1}. ${w.sentence}`),
    ].join("\n");

    const statusLine = sync.isCloudEnabled()
      ? "数据已实时同步至教师看板"
      : "点击下方按钮复制同步码，粘贴至线上课堂聊天区即可";

    const modal = $("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <h2 style="margin:0 0 6px;">学习战报与提交</h2>
          <p style="margin:0 0 14px;font-size:14px;color:var(--ink-muted);">${statusLine}</p>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px;">
            <div class="kpi-cell" style="padding:12px;">
              <div class="kpi-label">总分</div>
              <div class="kpi-num" style="font-size:22px;color:var(--gold);">${state.score.toLocaleString()}</div>
            </div>
            <div class="kpi-cell" style="padding:12px;">
              <div class="kpi-label">准确率</div>
              <div class="kpi-num" style="font-size:22px;">${accuracy}%</div>
            </div>
            <div class="kpi-cell" style="padding:12px;">
              <div class="kpi-label">展签句数</div>
              <div class="kpi-num" style="font-size:22px;">${state.writings.length}</div>
            </div>
          </div>

          <textarea class="writing-box" rows="6" readonly id="report-text">${escapeHtml(summaryText + "\n\n同步码：\n" + syncCode)}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;flex-wrap:wrap;">
            <button type="button" class="btn" id="btn-close-report">关闭</button>
            <button type="button" class="btn" id="btn-copy-report">复制文字战报</button>
            <button type="button" class="btn btn-primary" id="btn-copy-sync-code">复制同步码</button>
          </div>
        </div>
      </div>
    `;
    modal.classList.remove("hidden");
    $("btn-close-report").onclick = () => modal.classList.add("hidden");
    $("btn-copy-report").onclick = () =>
      copyTextSafe(summaryText, $("report-text"), $("btn-copy-report"), "已复制战报");
    $("btn-copy-sync-code").onclick = () =>
      copyTextSafe(shareLine, $("report-text"), $("btn-copy-sync-code"), "已复制同步码");
  }

  function renderAll() {
    renderChrome();
    renderPracticeStage();
  }

  function bindGlobalControls() {
    $("mode-tiles-btn").onclick = () => {
      state.inputMode = "tiles";
      saveProgress();
      renderAll();
    };
    $("mode-keyboard-btn").onclick = () => {
      state.inputMode = "keyboard";
      saveProgress();
      renderAll();
    };
    $("btn-sound-toggle").onclick = () => {
      state.muted = !state.muted;
      sound.setMuted(state.muted);
      renderChrome();
    };
    $("btn-rate-toggle").onclick = () => {
      state.speechRate = state.speechRate < 0.9 ? 0.95 : 0.82;
      sound.setRate(state.speechRate);
      renderChrome();
    };
    $("btn-open-report").onclick = showReportModal;
    $("btn-switch-student").onclick = () => {
      if (timerHandle) clearInterval(timerHandle);
      $("app-view").classList.add("hidden");
      $("welcome-view").classList.remove("hidden");
    };

    document.addEventListener("keydown", (e) => {
      if ($("app-view").classList.contains("hidden")) return;
      if (state.currentLevel === "writing") return;
      if (e.key === "Enter" && state.solvedCurrent && $("modal-root").classList.contains("hidden")) {
        e.preventDefault();
        advanceNextItem();
      }
    });
  }

  function initWelcomeScreen() {
    $("welcome-sync-tag").textContent = sync.isCloudEnabled()
      ? "云端实时同步"
      : "线上同步码模式";

    const saved = sync.loadStudentLocalState();
    if (saved && saved.studentName) {
      $("resume-banner").classList.remove("hidden");
      $("resume-label").textContent = `${saved.studentName}（已通关 ${saved.completedLevels?.length || 0} / 4 关）`;
      $("btn-resume-student").onclick = () => {
        Object.assign(state, saved);
        state.displayedScore = state.score || 0;
        enterApp();
      };
    }

    $("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("login-name").value.trim();
      if (!name) return;

      if (saved && saved.studentName === name) {
        Object.assign(state, saved);
        state.displayedScore = state.score || 0;
      } else {
        state.sessionId = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        state.studentName = name;
        state.currentLevel = "passive";
        state.levelIndices = { passive: 0, attributive: 0, boss: 0 };
        state.completedLevels = [];
        state.totalCorrect = 0;
        state.totalAttempts = 0;
        state.combo = 0;
        state.maxCombo = 0;
        state.score = 0;
        state.displayedScore = 0;
        state.elapsedSeconds = 0;
        state.writings = [];
      }
      enterApp();
    });
  }

  function enterApp() {
    $("welcome-view").classList.add("hidden");
    $("app-view").classList.remove("hidden");
    saveProgress();
    pushSession();
    startTimer();
    setupCurrentItem();
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindGlobalControls();
    initWelcomeScreen();
  });
})();
