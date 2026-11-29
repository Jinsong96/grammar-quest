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
    currentGrade: "grade9",
    activeView: "practice",
    currentLevel: "passive",
    levelIndices: {},
    completedLevels: [],
    completedHinges: [],
    reviewQueues: {},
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
    lastFeedback: "",
    lastErrorCode: "",
    stageMode: "full",
    bankTiles: [],
    placedTiles: [],
    clozeSlots: [],
    typingValues: [],
    typingStatuses: [],
    levelMistakeLog: [],

    activeReviewItem: null,
    reviewTotal: 0,
    reviewDone: 0,

    activeHinge: null,
    hingePicked: null,
    hingeFirstWrong: null,
    hingeSolved: false,

    activePromptId: "w-tech",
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
      currentGrade: state.currentGrade,
      activeView: state.activeView,
      currentLevel: state.currentLevel,
      levelIndices: state.levelIndices,
      completedLevels: state.completedLevels,
      completedHinges: state.completedHinges,
      reviewQueues: state.reviewQueues,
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
    if (state.activeReviewItem) return state.activeReviewItem;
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
    state.lastFeedback = "";
    state.lastErrorCode = "";

    if (state.activeHinge || (state.activeView === "writing" && !state.activeReviewItem)) {
      renderAll(true);
      return;
    }

    const item = getCurrentItem();
    if (!item) return;

    const rawTokens = item.english.split(/\s+/).filter(Boolean);
    const useCloze = Array.isArray(item.clozeTargets) && item.clozeTargets.length > 0;

    if (useCloze) {
      state.stageMode = "cloze";
      const targetBank = item.clozeTargets.map((tokIdx, pos) => ({
        tileId: `${item.id}-c-${pos}`,
        word: rawTokens[tokIdx],
        used: false,
        isDistractor: false,
      }));
      const distBank = (item.clozeDistractors || []).map((word, pos) => ({
        tileId: `${item.id}-cd-${pos}`,
        word,
        used: false,
        isDistractor: true,
      }));
      state.bankTiles = shuffleArray(targetBank.concat(distBank));
      state.clozeSlots = item.clozeTargets.map((tokIdx) => ({
        targetIdx: tokIdx,
        tileId: "",
        word: "",
        status: "idle",
      }));
      state.placedTiles = [];
      state.typingValues = item.clozeTargets.map(() => "");
      state.typingStatuses = item.clozeTargets.map(() => "idle");
    } else {
      state.stageMode = "full";
      const orderedTiles = rawTokens.map((word, idx) => ({
        tileId: `${item.id}-t-${idx}`,
        word,
        used: false,
        isDistractor: false,
      }));
      const distTiles = (item.distractors || []).map((word, idx) => ({
        tileId: `${item.id}-d-${idx}`,
        word,
        used: false,
        isDistractor: true,
      }));
      state.bankTiles = shuffleArray(orderedTiles.concat(distTiles));
      state.placedTiles = [];
      state.clozeSlots = [];
      state.typingValues = rawTokens.map(() => "");
      state.typingStatuses = rawTokens.map(() => "idle");
    }

    renderAll(true);

    if (state.inputMode === "keyboard") {
      setTimeout(() => {
        const first = document.querySelector(".word-slot-input, .cloze-inline-input");
        if (first) first.focus();
      }, 40);
    }
  }

  function handlePlaceTile(tileId) {
    if (state.solvedCurrent) return;
    const bankItem = state.bankTiles.find((t) => t.tileId === tileId);
    if (!bankItem || bankItem.used) return;

    if (state.stageMode === "cloze") {
      const emptySlot = state.clozeSlots.find((s) => !s.word);
      if (!emptySlot) return;
      bankItem.used = true;
      emptySlot.tileId = bankItem.tileId;
      emptySlot.word = bankItem.word;
      emptySlot.status = "idle";
      state.lastCheckFailed = false;
      state.lastFeedback = "";
      sound.playTap();
      syncClozeAreas();
      return;
    }

    bankItem.used = true;
    state.placedTiles.push({ tileId: bankItem.tileId, word: bankItem.word, status: "idle" });
    state.lastCheckFailed = false;
    state.lastFeedback = "";
    sound.playTap();
    syncTileAreas();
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
    state.lastFeedback = "";
    sound.playRemove();
    syncTileAreas();
  }

  function handleRemoveClozeSlot(slotIdx) {
    if (state.solvedCurrent) return;
    const slot = state.clozeSlots[slotIdx];
    if (!slot || !slot.word) return;
    const bankItem = state.bankTiles.find((t) => t.tileId === slot.tileId);
    if (bankItem) bankItem.used = false;
    slot.tileId = "";
    slot.word = "";
    state.clozeSlots.forEach((s) => {
      s.status = "idle";
    });
    state.lastCheckFailed = false;
    state.lastFeedback = "";
    sound.playRemove();
    syncClozeAreas();
  }

  function handleClear() {
    if (state.solvedCurrent) return;
    state.placedTiles = [];
    state.clozeSlots.forEach((s) => {
      s.tileId = "";
      s.word = "";
      s.status = "idle";
    });
    state.bankTiles.forEach((t) => {
      t.used = false;
    });
    state.typingValues = state.typingValues.map(() => "");
    state.typingStatuses = state.typingStatuses.map(() => "idle");
    state.lastCheckFailed = false;
    state.lastFeedback = "";
    sound.playRemove();
    if (state.inputMode === "tiles") {
      if (state.stageMode === "cloze") syncClozeAreas();
      else syncTileAreas();
    } else {
      renderPracticeStage(false);
    }
  }

  function checkAnswer() {
    if (state.activeHinge) return;
    if (state.solvedCurrent) {
      advanceNextItem();
      return;
    }

    const item = getCurrentItem();
    const targetTokens = item.english.split(/\s+/).filter(Boolean);
    state.totalAttempts += 1;

    let allMatch = true;
    const wrongWordsThisRound = [];
    let diagExpected = targetTokens;
    let diagUser = [];

    if (state.stageMode === "cloze") {
      diagExpected = state.clozeSlots.map((s) => targetTokens[s.targetIdx]);
      if (state.inputMode === "tiles") {
        diagUser = state.clozeSlots.map((s) => s.word || "");
        state.clozeSlots.forEach((s, idx) => {
          const expected = targetTokens[s.targetIdx];
          const ok = Boolean(s.word) && normalizeWord(s.word) === normalizeWord(expected);
          s.status = ok ? "correct" : "wrong";
          if (!ok) {
            allMatch = false;
            wrongWordsThisRound.push(expected);
          }
        });
      } else {
        diagUser = state.clozeSlots.map((_, idx) => state.typingValues[idx] || "");
        state.clozeSlots.forEach((s, idx) => {
          const expected = targetTokens[s.targetIdx];
          const userVal = state.typingValues[idx] || "";
          const ok = normalizeWord(userVal) === normalizeWord(expected);
          state.typingStatuses[idx] = ok ? "correct" : "wrong";
          if (!ok) {
            allMatch = false;
            wrongWordsThisRound.push(expected);
          }
        });
      }
    } else if (state.inputMode === "tiles") {
      diagUser = state.placedTiles.map((t) => t.word);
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
      diagUser = targetTokens.map((_, idx) => state.typingValues[idx] || "");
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
      const diag = analyzer.diagnoseAttemptError(item, diagExpected, diagUser);
      state.lastFeedback = diag.message;
      state.lastErrorCode = diag.code;
      wrongWordsThisRound.forEach((w) => {
        if (!state.itemWrongWords.includes(w)) state.itemWrongWords.push(w);
      });
      if (state.itemMistakes >= 2) {
        state.usedHint = true;
      }
      sound.playError();
      saveProgress();
      renderPracticeStage(false);
    }
  }

  function enqueueReviewItem(levelId, itemId) {
    if (!state.reviewQueues) state.reviewQueues = { passive: [], attributive: [], boss: [] };
    const q = state.reviewQueues[levelId] || (state.reviewQueues[levelId] = []);
    if (!q.includes(itemId) && q.length < 3) {
      q.push(itemId);
    }
  }

  function onItemSolved(item) {
    state.solvedCurrent = true;
    state.lastCheckFailed = false;
    state.lastFeedback = "";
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
      if (!state.activeReviewItem) {
        enqueueReviewItem(state.currentLevel, item.id);
      }
    }

    sound.playCorrect(Math.max(1, state.combo), isPerfect);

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
      error_code: state.lastErrorCode,
      duration_ms: Date.now() - state.itemStartAt,
      used_hint: state.usedHint,
      mode: state.inputMode,
    });

    const items = getCurrentItems();
    const curIdx = state.levelIndices[state.currentLevel] || 0;
    const queueLeft = (state.reviewQueues && state.reviewQueues[state.currentLevel]) || [];
    const pendingHinge = (curriculum.hingeChecks || []).find(
      (h) => h.afterLevel === state.currentLevel && !(state.completedHinges || []).includes(h.id)
    );
    if (
      !state.activeReviewItem &&
      curIdx >= items.length - 1 &&
      queueLeft.length === 0 &&
      !pendingHinge &&
      !state.completedLevels.includes(state.currentLevel)
    ) {
      state.completedLevels.push(state.currentLevel);
    }

    saveProgress();
    pushSession();
    renderChrome();
    animateScoreTo(state.score, gained);
    renderPracticeStage(false);
  }

  function maybeStartHingeOrComplete() {
    const hinge = (curriculum.hingeChecks || []).find(
      (h) => h.afterLevel === state.currentLevel && !(state.completedHinges || []).includes(h.id)
    );
    if (hinge) {
      state.activeHinge = hinge;
      state.hingePicked = null;
      state.hingeFirstWrong = null;
      state.hingeSolved = false;
      state.lastFeedback = "";
      renderAll(true);
      return;
    }
    if (!state.completedLevels.includes(state.currentLevel)) {
      state.completedLevels.push(state.currentLevel);
      saveProgress();
      pushSession();
      renderChrome();
    }
    sound.playLevelComplete();
    burstParticles(42);
    showLevelCompleteModal();
  }

  function advanceNextItem() {
    if (state.activeReviewItem) {
      state.reviewDone += 1;
      const q = (state.reviewQueues && state.reviewQueues[state.currentLevel]) || [];
      if (q.length > 0) {
        const nextId = q.shift();
        state.activeReviewItem = curriculum.items.find((it) => it.id === nextId) || null;
        if (state.activeReviewItem) {
          saveProgress();
          setupCurrentItem();
          return;
        }
      }
      state.activeReviewItem = null;
      state.reviewTotal = 0;
      state.reviewDone = 0;
      saveProgress();
      maybeStartHingeOrComplete();
      return;
    }

    const items = getCurrentItems();
    const curIdx = state.levelIndices[state.currentLevel] || 0;
    if (curIdx < items.length - 1) {
      state.levelIndices[state.currentLevel] = curIdx + 1;
      saveProgress();
      setupCurrentItem();
      return;
    }

    const q = (state.reviewQueues && state.reviewQueues[state.currentLevel]) || [];
    if (q.length > 0) {
      state.reviewTotal = q.length;
      state.reviewDone = 0;
      const nextId = q.shift();
      state.activeReviewItem = curriculum.items.find((it) => it.id === nextId) || null;
      if (state.activeReviewItem) {
        saveProgress();
        setupCurrentItem();
        return;
      }
    }

    maybeStartHingeOrComplete();
  }

  function ensureTopicGradeSync() {
    if (state.currentLevel === "writing") {
      state.activeView = "writing";
      const firstTopic = curriculum.getGradeTopics(state.currentGrade)[0] || curriculum.topics[0];
      state.currentLevel = firstTopic ? firstTopic.id : "passive";
    }
    let topicMeta = curriculum.getTopic(state.currentLevel);
    if (!topicMeta) {
      const firstTopic = curriculum.getGradeTopics(state.currentGrade)[0] || curriculum.topics[0];
      topicMeta = firstTopic;
      state.currentLevel = firstTopic ? firstTopic.id : "passive";
    }
    if (topicMeta && topicMeta.gradeId) {
      state.currentGrade = topicMeta.gradeId;
    }
    if (!state.levelIndices || typeof state.levelIndices !== "object") state.levelIndices = {};
    if (!state.reviewQueues || typeof state.reviewQueues !== "object") state.reviewQueues = {};
    if (!Array.isArray(state.completedLevels)) state.completedLevels = [];
    if (!Array.isArray(state.completedHinges)) state.completedHinges = [];
  }

  function openTopicPickerModal(initialGrade) {
    let pickerGrade = initialGrade || state.currentGrade || "grade9";
    const modal = $("modal-root");

    function paintModal() {
      const gradeTabsHtml = curriculum.grades
        .map(
          (g) =>
            `<button type="button" class="grade-pill ${g.id === pickerGrade ? "active" : ""}" data-picker-grade="${g.id}">${escapeHtml(g.title)}</button>`
        )
        .join("");

      const gradeTopics = curriculum.getGradeTopics(pickerGrade);
      const cardsHtml = gradeTopics
        .map((t) => {
          const itemCount = curriculum.getLevelItems(t.id).length;
          const isActive = t.id === state.currentLevel && state.activeView === "practice";
          const isDone = state.completedLevels.includes(t.id);
          return `
            <button type="button" class="topic-card ${isActive ? "active" : ""}" data-pick-topic="${escapeHtml(t.id)}">
              <div class="topic-card-head">
                <span class="topic-card-title">${escapeHtml(t.title)}</span>
                <span class="topic-card-meta ${isDone ? "done" : ""}">${isDone ? "已完成" : `${itemCount} 题`}</span>
              </div>
              <div class="topic-card-goal">${escapeHtml(t.goal || "")}</div>
            </button>`;
        })
        .join("");

      modal.innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-box" style="max-width:740px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
              <h2 style="margin:0;font-size:20px;">选择年级与专题</h2>
              <button type="button" class="btn btn-sm" id="btn-close-topic-picker">关闭</button>
            </div>
            <div class="grade-switch-row" style="justify-content:flex-start;">${gradeTabsHtml}</div>
            <div class="topic-grid">${cardsHtml}</div>
          </div>
        </div>`;
      modal.classList.remove("hidden");

      $("btn-close-topic-picker").onclick = () => modal.classList.add("hidden");
      modal.querySelectorAll("[data-picker-grade]").forEach((btn) => {
        btn.onclick = () => {
          pickerGrade = btn.getAttribute("data-picker-grade");
          paintModal();
        };
      });
      modal.querySelectorAll("[data-pick-topic]").forEach((btn) => {
        btn.onclick = () => {
          const topicId = btn.getAttribute("data-pick-topic");
          modal.classList.add("hidden");
          state.activeView = "practice";
          switchLevel(topicId);
        };
      });
    }

    paintModal();
  }

  function showLevelCompleteModal() {
    const levelMeta = curriculum.getTopic(state.currentLevel) || { title: state.currentLevel };
    const gradeTopics = curriculum.getGradeTopics(state.currentGrade);
    const curPos = gradeTopics.findIndex((t) => t.id === state.currentLevel);
    let nextTopic = curPos >= 0 && curPos + 1 < gradeTopics.length ? gradeTopics[curPos + 1] : null;
    if (!nextTopic) {
      const gIdx = curriculum.grades.findIndex((g) => g.id === state.currentGrade);
      const nextGrade = gIdx >= 0 && gIdx + 1 < curriculum.grades.length ? curriculum.grades[gIdx + 1] : null;
      if (nextGrade) {
        nextTopic = curriculum.getGradeTopics(nextGrade.id)[0] || null;
      }
    }
    const accuracy =
      state.totalAttempts > 0 ? Math.round((state.totalCorrect / state.totalAttempts) * 100) : 100;

    const mistakesHtml = state.levelMistakeLog.length
      ? `<div style="margin-top:18px;">
          <div style="font-size:13px;font-weight:600;color:var(--ink-muted);margin-bottom:8px;">错题</div>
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
      : "";

    const modal = $("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <h2 style="margin:0 0 16px;font-size:26px;">${escapeHtml(levelMeta.title)}</h2>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
            <div class="kpi-cell" style="padding:14px;">
              <div class="kpi-label">总分</div>
              <div class="kpi-num" style="font-size:24px;color:var(--gold);">${state.score.toLocaleString()}</div>
            </div>
            <div class="kpi-cell" style="padding:14px;">
              <div class="kpi-label">连击</div>
              <div class="kpi-num" style="font-size:24px;">${state.maxCombo}</div>
            </div>
            <div class="kpi-cell" style="padding:14px;">
              <div class="kpi-label">正确率</div>
              <div class="kpi-num" style="font-size:24px;">${accuracy}%</div>
            </div>
          </div>

          ${mistakesHtml}

          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:22px;flex-wrap:wrap;">
            <button type="button" class="btn" id="btn-level-report">提交</button>
            <button type="button" class="btn" id="btn-go-topic-writing">本专题写作</button>
            <button type="button" class="btn" id="btn-replay-level">重练</button>
            ${
              nextTopic
                ? `<button type="button" class="btn btn-primary" id="btn-next-level">下一专题：${escapeHtml(nextTopic.title)}</button>`
                : `<button type="button" class="btn btn-primary" id="btn-open-picker-next">切换专题</button>`
            }
          </div>
        </div>
      </div>
    `;
    modal.classList.remove("hidden");

    $("btn-level-report").onclick = showReportModal;
    $("btn-go-topic-writing").onclick = () => {
      modal.classList.add("hidden");
      const prompt = curriculum.getTopicWritingPrompt(state.currentLevel);
      if (prompt) state.activePromptId = prompt.id;
      state.activeView = "writing";
      state.activeHinge = null;
      state.activeReviewItem = null;
      renderAll(true);
    };
    $("btn-replay-level").onclick = () => {
      modal.classList.add("hidden");
      state.levelIndices[state.currentLevel] = 0;
      state.levelMistakeLog = [];
      state.activeReviewItem = null;
      state.activeHinge = null;
      if (state.reviewQueues) state.reviewQueues[state.currentLevel] = [];
      setupCurrentItem();
    };
    if (nextTopic) {
      $("btn-next-level").onclick = () => {
        modal.classList.add("hidden");
        state.activeView = "practice";
        switchLevel(nextTopic.id);
      };
    } else {
      $("btn-open-picker-next").onclick = () => {
        modal.classList.add("hidden");
        openTopicPickerModal(state.currentGrade);
      };
    }
  }

  function switchLevel(levelId) {
    state.currentLevel = levelId;
    ensureTopicGradeSync();
    const prompt = curriculum.getTopicWritingPrompt(state.currentLevel);
    if (prompt) state.activePromptId = prompt.id;
    state.levelMistakeLog = [];
    state.activeReviewItem = null;
    state.reviewTotal = 0;
    state.reviewDone = 0;
    state.activeHinge = null;
    state.hingePicked = null;
    state.hingeFirstWrong = null;
    state.hingeSolved = false;
    saveProgress();
    pushSession();
    setupCurrentItem();
  }

  function renderChrome() {
    ensureTopicGradeSync();
    const gradeMeta = curriculum.getGrade(state.currentGrade);
    const topicMeta = curriculum.getTopic(state.currentLevel) || { title: state.currentLevel };
    const pickerBtn = $("btn-topic-picker");
    if (pickerBtn) {
      pickerBtn.innerHTML = `${escapeHtml(gradeMeta.title)} / ${escapeHtml(topicMeta.title)} <span class="topic-picker-caret">▾</span>`;
    }

    $("tab-practice")?.classList.toggle("active", state.activeView === "practice");
    $("tab-writing")?.classList.toggle("active", state.activeView === "writing");

    const counterEl = $("step-counter");
    const progressEl = $("progress-rail-fill");
    if (state.activeHinge) {
      counterEl.textContent = "诊断";
      progressEl.style.width = "100%";
    } else if (state.activeReviewItem) {
      counterEl.textContent = `巩固 ${state.reviewDone + 1}/${state.reviewTotal}`;
      progressEl.style.width = "100%";
    } else if (state.activeView === "writing") {
      const prompt = curriculum.getTopicWritingPrompt(state.currentLevel);
      const topicWritings = state.writings.filter((w) => !prompt || w.prompt_id === prompt.id);
      counterEl.textContent = `${topicWritings.length}/1`;
      progressEl.style.width = `${Math.min(100, topicWritings.length * 100)}%`;
    } else {
      const items = getCurrentItems();
      const idx = state.levelIndices[state.currentLevel] || 0;
      counterEl.textContent = `${idx + 1}/${items.length}`;
      const pct = items.length ? Math.round(((idx + (state.solvedCurrent ? 1 : 0)) / items.length) * 100) : 0;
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

  function renderPlacedTrayHtml() {
    return state.placedTiles.length
      ? state.placedTiles
          .map((t, idx) => {
            const wrongCls = t.status === "wrong" ? "wrong" : "";
            return `<button type="button" class="word-tile placed ${wrongCls}" data-placed-idx="${idx}">${escapeHtml(t.word)}</button>`;
          })
          .join("")
      : "";
  }

  function syncTileAreas() {
    const trayEl = $("tray-line");
    const bankEl = $("tile-bank");
    if (!trayEl || !bankEl) {
      renderPracticeStage(false);
      return;
    }

    trayEl.classList.toggle("is-wrong", state.lastCheckFailed);
    trayEl.innerHTML = renderPlacedTrayHtml();
    trayEl.querySelectorAll("[data-placed-idx]").forEach((btn) => {
      btn.onclick = () => handleRemovePlacedTile(Number(btn.getAttribute("data-placed-idx")));
    });

    const usedMap = new Map(state.bankTiles.map((t) => [t.tileId, t.used]));
    bankEl.querySelectorAll("[data-bank-id]").forEach((btn) => {
      btn.classList.toggle("used", Boolean(usedMap.get(btn.getAttribute("data-bank-id"))));
    });

    const nudgeEl = $("feedback-nudge");
    if (nudgeEl) {
      nudgeEl.classList.toggle("hidden", !state.lastFeedback);
      nudgeEl.textContent = state.lastFeedback || "";
    }
  }

  function renderClozeSentenceHtml(item) {
    const tokens = item.english.split(/\s+/).filter(Boolean);
    const slotByTok = new Map();
    state.clozeSlots.forEach((slot, sIdx) => slotByTok.set(slot.targetIdx, { slot, sIdx }));

    return tokens
      .map((tok, tokIdx) => {
        const hit = slotByTok.get(tokIdx);
        if (!hit) {
          return `<span class="cloze-fixed">${escapeHtml(tok)}</span>`;
        }
        const { slot, sIdx } = hit;
        if (state.inputMode === "tiles") {
          const emptyCls = slot.word ? "" : "is-empty";
          const wrongCls = slot.status === "wrong" ? "wrong" : "";
          return `<button type="button" class="cloze-slot ${emptyCls} ${wrongCls}" data-cloze-idx="${sIdx}">${escapeHtml(slot.word || "blank")}</button>`;
        }
        const wrongCls = state.typingStatuses[sIdx] === "wrong" ? "wrong" : "";
        const chWidth = Math.max(tok.length + 2, 5);
        return `<input type="text" class="cloze-inline-input ${wrongCls}" data-slot-idx="${sIdx}" value="${escapeHtml(state.typingValues[sIdx] || "")}" style="width:${chWidth}ch" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />`;
      })
      .join(" ");
  }

  function syncClozeAreas() {
    const sentEl = $("cloze-sentence");
    const bankEl = $("tile-bank");
    if (!sentEl || !bankEl) {
      renderPracticeStage(false);
      return;
    }

    const item = getCurrentItem();
    sentEl.innerHTML = renderClozeSentenceHtml(item);
    sentEl.querySelectorAll("[data-cloze-idx]").forEach((btn) => {
      btn.onclick = () => handleRemoveClozeSlot(Number(btn.getAttribute("data-cloze-idx")));
    });

    const usedMap = new Map(state.bankTiles.map((t) => [t.tileId, t.used]));
    bankEl.querySelectorAll("[data-bank-id]").forEach((btn) => {
      btn.classList.toggle("used", Boolean(usedMap.get(btn.getAttribute("data-bank-id"))));
    });

    const nudgeEl = $("feedback-nudge");
    if (nudgeEl) {
      nudgeEl.classList.toggle("hidden", !state.lastFeedback);
      nudgeEl.textContent = state.lastFeedback || "";
    }
  }

  function renderHingeStage(shell, animateEnter) {
    const hinge = state.activeHinge;
    const optionsHtml = hinge.options
      .map((opt) => {
        let cls = "";
        if (state.hingeSolved && opt.errorCode === "correct") cls = "is-correct";
        else if (state.hingePicked === opt.key && opt.errorCode !== "correct") cls = "is-wrong";
        return `
          <button type="button" class="hinge-option ${cls}" data-hinge-key="${escapeHtml(opt.key)}">
            <span class="hinge-key">${escapeHtml(opt.key)}</span>
            <span>${escapeHtml(opt.text)}</span>
          </button>`;
      })
      .join("");

    const feedbackHtml = state.lastFeedback
      ? `<div class="feedback-nudge">${escapeHtml(state.lastFeedback)}</div>`
      : "";

    const bottomDock = state.hingeSolved
      ? `<div class="bottom-dock">
          <button type="button" class="btn btn-primary" id="btn-hinge-continue"><span class="keycap" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.3);box-shadow:none;">enter</span> 继续</button>
        </div>`
      : `<div class="bottom-dock"></div>`;

    shell.innerHTML = `
      <div class="practice-center">
        <div class="${animateEnter ? "anim-blur-rise" : ""}" style="width:100%;display:flex;flex-direction:column;align-items:center;">
          <h1 class="prompt-chinese">${escapeHtml(hinge.stem)}</h1>
          <div class="hinge-list">${optionsHtml}</div>
          ${feedbackHtml}
        </div>
      </div>
      ${bottomDock}
    `;

    shell.querySelectorAll("[data-hinge-key]").forEach((btn) => {
      btn.onclick = () => {
        if (state.hingeSolved) return;
        const key = btn.getAttribute("data-hinge-key");
        const opt = hinge.options.find((o) => o.key === key);
        if (!opt) return;

        state.totalAttempts += 1;
        state.hingePicked = key;

        if (opt.errorCode === "correct") {
          state.hingeSolved = true;
          state.lastFeedback = "";
          state.totalCorrect += 1;
          if (!state.hingeFirstWrong) {
            state.combo += 1;
            if (state.combo > state.maxCombo) state.maxCombo = state.combo;
          }
          const gained = state.hingeFirstWrong ? 300 : 500;
          state.score += gained;
          if (!state.completedHinges.includes(hinge.id)) {
            state.completedHinges.push(hinge.id);
          }
          sound.playCorrect(1, !state.hingeFirstWrong);
          sync.recordAttempt({
            session_id: state.sessionId,
            student_name: state.studentName,
            level_id: "hinge",
            item_id: hinge.id,
            english: hinge.stem,
            topic: "hinge",
            mistakes: state.hingeFirstWrong ? 1 : 0,
            wrong_words: state.hingeFirstWrong ? [state.hingeFirstWrong.key] : [],
            error_code: state.hingeFirstWrong ? state.hingeFirstWrong.errorCode : "",
            duration_ms: 0,
            used_hint: false,
            mode: state.inputMode,
          });
          saveProgress();
          pushSession();
          renderChrome();
          animateScoreTo(state.score, gained);
          renderPracticeStage(false);
        } else {
          if (!state.hingeFirstWrong) {
            state.hingeFirstWrong = { key: opt.key, errorCode: opt.errorCode };
          }
          state.combo = 0;
          state.lastFeedback = opt.feedback;
          sound.playError();
          saveProgress();
          renderPracticeStage(false);
        }
      };
    });

    if ($("btn-hinge-continue")) {
      $("btn-hinge-continue").onclick = () => {
        state.activeHinge = null;
        if (!state.completedLevels.includes(state.currentLevel)) {
          state.completedLevels.push(state.currentLevel);
          saveProgress();
          pushSession();
          renderChrome();
        }
        sound.playLevelComplete();
        burstParticles(42);
        showLevelCompleteModal();
      };
    }
  }

  function renderPracticeStage(animateEnter) {
    const shell = $("stage-shell");
    if (state.activeHinge) {
      renderHingeStage(shell, animateEnter);
      return;
    }
    if (state.activeView === "writing" && !state.activeReviewItem) {
      renderWritingStage(shell);
      return;
    }

    const item = getCurrentItem();
    let contextHtml = "";
    if (item.mergePair && item.mergePair.length === 2) {
      contextHtml = `<div class="context-cue"><b>${escapeHtml(item.mergePair[0])}</b><span>+</span><b>${escapeHtml(item.mergePair[1])}</b></div>`;
    } else if (item.activeCue) {
      contextHtml = `<div class="context-cue"><b>${escapeHtml(item.activeCue)}</b></div>`;
    }

    let centerContent = "";
    if (state.solvedCurrent) {
      const praise = renderPraiseText();
      centerContent = `
        <div class="${praise.cls}">${escapeHtml(praise.text)}</div>
        ${renderSyntaxCards(item)}
        <div class="solved-chinese">${escapeHtml(item.chinese)}</div>
      `;
    } else {
      let interactionHtml = "";
      if (state.stageMode === "cloze") {
        const clozeHtml = `<div id="cloze-sentence" class="cloze-sentence">${renderClozeSentenceHtml(item)}</div>`;
        const bankHtml =
          state.inputMode === "tiles"
            ? `<div id="tile-bank" class="tile-bank">
                ${state.bankTiles
                  .map(
                    (t) =>
                      `<button type="button" class="word-tile ${t.used ? "used" : ""}" data-bank-id="${escapeHtml(t.tileId)}">${escapeHtml(t.word)}</button>`
                  )
                  .join("")}
              </div>`
            : "";
        interactionHtml = clozeHtml + bankHtml;
      } else if (state.inputMode === "tiles") {
        interactionHtml = `
          <div id="tray-line" class="tray-line ${state.lastCheckFailed ? "is-wrong" : ""}">
            ${renderPlacedTrayHtml()}
          </div>
          <div id="tile-bank" class="tile-bank">
            ${state.bankTiles
              .map(
                (t) =>
                  `<button type="button" class="word-tile ${t.used ? "used" : ""}" data-bank-id="${escapeHtml(t.tileId)}">${escapeHtml(t.word)}</button>`
              )
              .join("")}
          </div>`;
      } else {
        const targetTokens = item.english.split(/\s+/).filter(Boolean);
        interactionHtml = `
          <div class="typing-slots">
            ${targetTokens
              .map((token, idx) => {
                const cls = state.typingStatuses[idx] === "wrong" ? "wrong" : "";
                const chWidth = Math.max(token.length + 2, 5);
                return `<input type="text" class="word-slot-input ${cls}" data-slot-idx="${idx}" value="${escapeHtml(state.typingValues[idx] || "")}" style="width:${chWidth}ch" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />`;
              })
              .join("")}
          </div>`;
      }

      centerContent = `
        <div class="${animateEnter ? "anim-blur-rise" : ""}" style="width:100%;display:flex;flex-direction:column;align-items:center;">
          ${contextHtml}
          <h1 class="prompt-chinese">${escapeHtml(item.chinese)}</h1>
          ${interactionHtml}
          <div id="feedback-nudge" class="feedback-nudge ${state.lastFeedback ? "" : "hidden"}">${escapeHtml(state.lastFeedback)}</div>
          ${state.usedHint ? `<div class="hint-drawer">${escapeHtml(item.ccq || item.hint)}</div>` : ""}
        </div>
      `;
    }

    const bottomDock = state.solvedCurrent
      ? `
        <div class="bottom-dock">
          <button type="button" class="dock-item" id="btn-speak">${SVG_SPEAKER} <span>朗读</span></button>
          <button type="button" class="btn btn-primary" id="btn-check"><span class="keycap" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.3);box-shadow:none;">enter</span> 下一题</button>
        </div>`
      : `
        <div class="bottom-dock">
          <button type="button" class="dock-item" id="btn-speak">${SVG_SPEAKER} <span>朗读</span></button>
          <button type="button" class="btn btn-primary" id="btn-check">检查</button>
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
        renderPracticeStage(false);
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
      shell.querySelectorAll("[data-cloze-idx]").forEach((btn) => {
        btn.onclick = () => handleRemoveClozeSlot(Number(btn.getAttribute("data-cloze-idx")));
      });
    } else {
      const inputs = Array.from(shell.querySelectorAll(".word-slot-input, .cloze-inline-input"));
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
    const gradePrompts = curriculum
      .getGradeTopics(state.currentGrade)
      .map((t) => curriculum.getTopicWritingPrompt(t.id))
      .filter(Boolean);
    const activePrompt =
      gradePrompts.find((p) => p.id === state.activePromptId) ||
      curriculum.getTopicWritingPrompt(state.currentLevel) ||
      gradePrompts[0] ||
      curriculum.writingPrompts[0];
    if (activePrompt) state.activePromptId = activePrompt.id;
    const topicId = (activePrompt && activePrompt.topicId) || state.currentLevel;
    const wordBank = (activePrompt && activePrompt.wordBank) || curriculum.writingWordBank;
    const analysis = analyzer.analyze(state.writingText, topicId);

    const submittedHtml = state.writings.length
      ? state.writings
          .map((w) => {
            const promptMeta = curriculum.writingPrompts.find((p) => p.id === w.prompt_id);
            const wAnalysis = promptMeta
              ? analyzer.analyze(w.sentence, promptMeta.topicId)
              : analyzer.analyze(w.sentence, "boss");
            const checkPills = (wAnalysis.topicChecks || [])
              .map((c) => `<span class="diag-pill ${c.pass ? "pass" : ""}">${escapeHtml(c.label)}</span>`)
              .join("");
            return `
            <div class="exhibit-item">
              <div style="font-size:12px;color:var(--ink-muted);margin-bottom:4px;">${escapeHtml(w.prompt_title || "")}</div>
              <div style="font-size:17px;font-weight:600;">${escapeHtml(w.sentence)}</div>
              <div class="badge-row" style="margin:8px 0 0;">
                ${checkPills}
              </div>
            </div>`;
          })
          .join("")
      : "";

    shell.innerHTML = `
      <div class="writing-stage anim-blur-rise">
        <div class="prompt-switch">
          ${gradePrompts
            .map(
              (p) =>
                `<button type="button" class="tool-chip ${p.id === activePrompt.id ? "active" : ""}" data-prompt-id="${p.id}">${escapeHtml(p.title)}</button>`
            )
            .join("")}
        </div>

        <div style="font-size:14px;color:var(--ink-muted);margin-bottom:12px;">
          参考：${escapeHtml(activePrompt.example)}
          <button type="button" class="tool-chip" id="btn-speak-example" style="min-height:30px;padding:2px 10px;margin-left:6px;">朗读</button>
        </div>

        <div class="frame-row">
          ${(activePrompt.frames || [])
            .map(
              (f) => `<button type="button" class="phrase-chip" data-use-frame="${escapeHtml(f.text)}">${escapeHtml(f.label)}</button>`
            )
            .join("")}
        </div>

        ${wordBank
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

        <textarea id="writing-textarea" class="writing-box" rows="3" placeholder="输入英文句子">${escapeHtml(state.writingText)}</textarea>

        <div id="live-diag-area">${renderWritingDiagnosticsHtml(analysis)}</div>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;flex-wrap:wrap;">
          <button type="button" class="btn" id="btn-speak-mine">${SVG_SPEAKER} 朗读</button>
          <button type="button" class="btn btn-primary" id="btn-submit-writing">保存</button>
        </div>

        ${submittedHtml ? `<div class="exhibit-list">${submittedHtml}</div>` : ""}
      </div>
    `;

    shell.querySelectorAll("[data-prompt-id]").forEach((btn) => {
      btn.onclick = () => {
        state.activePromptId = btn.getAttribute("data-prompt-id");
        const nextPrompt = curriculum.writingPrompts.find((p) => p.id === state.activePromptId);
        if (nextPrompt && nextPrompt.topicId) {
          state.currentLevel = nextPrompt.topicId;
          ensureTopicGradeSync();
        }
        renderAll(true);
      };
    });

    $("btn-speak-example").onclick = () => sound.speak(activePrompt.example);
    $("btn-speak-mine").onclick = () => sound.speak(state.writingText);

    const textarea = $("writing-textarea");
    textarea.addEventListener("input", (e) => {
      state.writingText = e.target.value;
      sound.playKeyClick();
      const diagBox = $("live-diag-area");
      if (diagBox) diagBox.innerHTML = renderWritingDiagnosticsHtml(analyzer.analyze(state.writingText, topicId));
    });

    shell.querySelectorAll("[data-use-frame]").forEach((btn) => {
      btn.onclick = () => {
        state.writingText = btn.getAttribute("data-use-frame");
        textarea.value = state.writingText;
        sound.playTap();
        const diagBox = $("live-diag-area");
        if (diagBox) diagBox.innerHTML = renderWritingDiagnosticsHtml(analyzer.analyze(state.writingText, topicId));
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
        if (diagBox) diagBox.innerHTML = renderWritingDiagnosticsHtml(analyzer.analyze(state.writingText, topicId));
      };
    });

    $("btn-submit-writing").onclick = async () => {
      const text = state.writingText.trim();
      const check = analyzer.analyze(text, topicId);
      if (check.hasPlaceholder) {
        alert("请先将句子中的 ___ 替换为你的英文表达");
        return;
      }
      if (check.wordCount < 4) {
        alert("请至少输入 4 个词");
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
      const bonus = check.coachingPass ? 800 : 300;
      state.score += bonus;

      if (check.coachingPass) {
        sound.playLevelComplete();
        burstParticles(36);
      } else {
        sound.playCorrect(Math.max(1, state.writings.length), true);
        burstParticles(16);
      }

      saveProgress();
      pushSession();
      renderChrome();
      animateScoreTo(state.score, bonus);
      renderPracticeStage();
    };
  }

  function renderWritingDiagnosticsHtml(a) {
    const checks = Array.isArray(a.topicChecks) ? a.topicChecks : [];
    const pillsHtml = checks
      .map((c) => `<span class="diag-pill ${c.pass ? "pass" : ""}">${escapeHtml(c.label)}</span>`)
      .join("");
    const badges = `
      <div class="badge-row">
        ${pillsHtml}
        <span class="diag-pill">${a.wordCount} 词</span>
      </div>`;
    return badges + `<div class="rubric-line ${a.coachingPass ? "pass" : ""}">${escapeHtml(a.coachingText || "")}</div>`;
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

    const modal = $("modal-root");
    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <h2 style="margin:0 0 14px;">提交</h2>

          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:14px;">
            <div class="kpi-cell" style="padding:12px;">
              <div class="kpi-label">总分</div>
              <div class="kpi-num" style="font-size:22px;color:var(--gold);">${state.score.toLocaleString()}</div>
            </div>
            <div class="kpi-cell" style="padding:12px;">
              <div class="kpi-label">正确率</div>
              <div class="kpi-num" style="font-size:22px;">${accuracy}%</div>
            </div>
            <div class="kpi-cell" style="padding:12px;">
              <div class="kpi-label">写作</div>
              <div class="kpi-num" style="font-size:22px;">${state.writings.length}</div>
            </div>
          </div>

          <textarea class="writing-box" rows="3" readonly id="report-text">${escapeHtml(shareLine)}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px;flex-wrap:wrap;">
            <button type="button" class="btn" id="btn-close-report">关闭</button>
            <button type="button" class="btn btn-primary" id="btn-copy-sync-code">复制同步码</button>
          </div>
        </div>
      </div>
    `;
    modal.classList.remove("hidden");
    $("btn-close-report").onclick = () => modal.classList.add("hidden");
    $("btn-copy-sync-code").onclick = () =>
      copyTextSafe(shareLine, $("report-text"), $("btn-copy-sync-code"), "已复制");
  }

  function renderAll(animateEnter) {
    renderChrome();
    renderPracticeStage(animateEnter);
  }

  function bindGlobalControls() {
    $("btn-topic-picker").onclick = () => openTopicPickerModal(state.currentGrade);
    $("tab-practice").onclick = () => {
      state.activeView = "practice";
      setupCurrentItem();
    };
    $("tab-writing").onclick = () => {
      state.activeView = "writing";
      const prompt = curriculum.getTopicWritingPrompt(state.currentLevel);
      if (prompt) state.activePromptId = prompt.id;
      state.activeHinge = null;
      state.activeReviewItem = null;
      renderAll(true);
    };

    $("mode-tiles-btn").onclick = () => {
      state.inputMode = "tiles";
      saveProgress();
      renderAll(true);
    };
    $("mode-keyboard-btn").onclick = () => {
      state.inputMode = "keyboard";
      saveProgress();
      renderAll(true);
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
      if (!$("modal-root").classList.contains("hidden")) return;
      if (state.activeHinge) {
        if (e.key === "Enter" && state.hingeSolved && $("btn-hinge-continue")) {
          e.preventDefault();
          $("btn-hinge-continue").click();
        }
        return;
      }
      if (state.activeView === "writing" && !state.activeReviewItem) return;
      if (e.key === "Enter" && state.solvedCurrent) {
        e.preventDefault();
        advanceNextItem();
      }
    });
  }

  function initWelcomeScreen() {
    const saved = sync.loadStudentLocalState();
    let welcomeGrade = (saved && saved.currentGrade) || state.currentGrade || "grade9";
    let gradeChosen = false;

    const gradeTabsEl = $("welcome-grade-tabs");
    function paintWelcomeGrades() {
      if (!gradeTabsEl) return;
      gradeTabsEl.innerHTML = curriculum.grades
        .map(
          (g) =>
            `<button type="button" class="grade-pill ${g.id === welcomeGrade ? "active" : ""}" data-wg="${g.id}">${escapeHtml(g.title)}</button>`
        )
        .join("");
      gradeTabsEl.querySelectorAll("[data-wg]").forEach((btn) => {
        btn.onclick = () => {
          welcomeGrade = btn.getAttribute("data-wg");
          gradeChosen = true;
          paintWelcomeGrades();
        };
      });
    }
    paintWelcomeGrades();

    function applySavedState() {
      Object.assign(state, saved);
      state.completedLevels = (Array.isArray(saved.completedLevels) ? saved.completedLevels : []).filter(
        (id) => id !== "writing"
      );
      ensureTopicGradeSync();
      if (gradeChosen && welcomeGrade !== state.currentGrade) {
        const firstTopic = curriculum.getGradeTopics(welcomeGrade)[0];
        if (firstTopic) {
          state.currentGrade = welcomeGrade;
          state.currentLevel = firstTopic.id;
          state.activeView = "practice";
        }
      }
      state.activeReviewItem = null;
      state.activeHinge = null;
      state.displayedScore = state.score || 0;
    }

    if (saved && saved.studentName) {
      const doneTopics = (Array.isArray(saved.completedLevels) ? saved.completedLevels : []).filter((id) =>
        curriculum.getTopic(id)
      ).length;
      const savedGradeTitle = curriculum.getGrade(saved.currentGrade || "grade9").title;
      $("resume-banner").classList.remove("hidden");
      $("resume-label").textContent = `${saved.studentName}（${savedGradeTitle} 已完成 ${doneTopics}/${curriculum.topics.length}）`;
      $("btn-resume-student").onclick = () => {
        applySavedState();
        enterApp();
      };
    }

    $("login-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("login-name").value.trim();
      if (!name) return;

      if (saved && saved.studentName === name) {
        applySavedState();
      } else {
        const firstTopic = curriculum.getGradeTopics(welcomeGrade)[0] || curriculum.topics[0];
        state.sessionId = `stu-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        state.studentName = name;
        state.currentGrade = welcomeGrade;
        state.activeView = "practice";
        state.currentLevel = firstTopic ? firstTopic.id : "passive";
        state.levelIndices = {};
        state.completedLevels = [];
        state.completedHinges = [];
        state.reviewQueues = {};
        state.activeReviewItem = null;
        state.activeHinge = null;
        state.totalCorrect = 0;
        state.totalAttempts = 0;
        state.combo = 0;
        state.maxCombo = 0;
        state.score = 0;
        state.displayedScore = 0;
        state.elapsedSeconds = 0;
        state.writings = [];
        const prompt = curriculum.getTopicWritingPrompt(state.currentLevel);
        if (prompt) state.activePromptId = prompt.id;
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
