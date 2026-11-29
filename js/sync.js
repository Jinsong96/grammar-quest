/**
 * 数据同步层：自动适配 Supabase 云端实时同步 与 本地演示模式 (localStorage)
 * - 免班级字段版本（兼容保留 class_name 为 "default"，便于云端表直接写入）
 * - 支持积分 (score) 记录与看板展示
 */
(function () {
  const LOCAL_DB_KEY = "gq_local_db_v2";
  const STUDENT_PROGRESS_KEY = "gq_student_progress_v2";

  function getConfig() {
    return window.APP_CONFIG || {};
  }

  function isCloudEnabled() {
    const cfg = getConfig();
    return Boolean(
      cfg.supabaseUrl &&
        cfg.supabaseUrl.trim() &&
        cfg.supabaseAnonKey &&
        cfg.supabaseAnonKey.trim()
    );
  }

  function getHeaders(extra) {
    const cfg = getConfig();
    return Object.assign(
      {
        apikey: cfg.supabaseAnonKey,
        Authorization: "Bearer " + cfg.supabaseAnonKey,
        "Content-Type": "application/json",
      },
      extra || {}
    );
  }

  function readLocalDb() {
    try {
      const raw = localStorage.getItem(LOCAL_DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
          writings: Array.isArray(parsed.writings) ? parsed.writings : [],
        };
      }
    } catch (_) {}
    return { sessions: [], attempts: [], writings: [] };
  }

  function writeLocalDb(db) {
    try {
      localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  function saveStudentLocalState(state) {
    try {
      localStorage.setItem(STUDENT_PROGRESS_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function loadStudentLocalState() {
    try {
      const raw = localStorage.getItem(STUDENT_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function clearStudentLocalState() {
    try {
      localStorage.removeItem(STUDENT_PROGRESS_KEY);
    } catch (_) {}
  }

  async function upsertSession(session) {
    const payload = {
      id: session.id,
      student_name: session.student_name,
      class_name: session.class_name || "default",
      current_level: session.current_level,
      completed_levels: session.completed_levels || [],
      total_correct: session.total_correct || 0,
      total_attempts: session.total_attempts || 0,
      max_combo: session.max_combo || 0,
      score: session.score || 0,
      elapsed_seconds: session.elapsed_seconds || 0,
      input_mode: session.input_mode || "tiles",
      updated_at: new Date().toISOString(),
    };

    const db = readLocalDb();
    const idx = db.sessions.findIndex((s) => s.id === payload.id);
    if (idx >= 0) db.sessions[idx] = payload;
    else db.sessions.unshift(payload);
    writeLocalDb(db);

    if (!isCloudEnabled()) return { ok: true, mode: "local" };

    try {
      const url = getConfig().supabaseUrl.replace(/\/$/, "") + "/rest/v1/student_sessions?on_conflict=id";
      const res = await fetch(url, {
        method: "POST",
        headers: getHeaders({ Prefer: "resolution=merge-duplicates,return=minimal" }),
        body: JSON.stringify(payload),
      });
      return { ok: res.ok, mode: "cloud" };
    } catch (err) {
      return { ok: false, mode: "cloud", error: String(err) };
    }
  }

  async function recordAttempt(attempt) {
    const payload = {
      session_id: attempt.session_id,
      student_name: attempt.student_name,
      class_name: attempt.class_name || "default",
      level_id: attempt.level_id,
      item_id: attempt.item_id,
      english: attempt.english,
      topic: attempt.topic,
      mistakes: attempt.mistakes || 0,
      wrong_words: attempt.wrong_words || [],
      duration_ms: attempt.duration_ms || 0,
      used_hint: Boolean(attempt.used_hint),
      mode: attempt.mode || "tiles",
      created_at: new Date().toISOString(),
    };

    const db = readLocalDb();
    db.attempts.push(
      Object.assign(
        {
          id: "att-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
          error_code: attempt.error_code || "",
        },
        payload
      )
    );
    writeLocalDb(db);

    if (!isCloudEnabled()) return { ok: true, mode: "local" };

    try {
      const url = getConfig().supabaseUrl.replace(/\/$/, "") + "/rest/v1/question_attempts";
      const res = await fetch(url, {
        method: "POST",
        headers: getHeaders({ Prefer: "return=minimal" }),
        body: JSON.stringify(payload),
      });
      return { ok: res.ok, mode: "cloud" };
    } catch (err) {
      return { ok: false, mode: "cloud", error: String(err) };
    }
  }

  async function saveWriting(submission) {
    const payload = {
      session_id: submission.session_id,
      student_name: submission.student_name,
      class_name: submission.class_name || "default",
      prompt_id: submission.prompt_id,
      prompt_title: submission.prompt_title,
      sentence: submission.sentence,
      has_passive: Boolean(submission.has_passive),
      has_attributive: Boolean(submission.has_attributive),
      matched_passive: submission.matched_passive || [],
      matched_relative: submission.matched_relative || [],
      created_at: new Date().toISOString(),
    };

    const db = readLocalDb();
    const localRecord = Object.assign(
      { id: "wr-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6) },
      payload
    );
    db.writings.unshift(localRecord);
    writeLocalDb(db);

    if (!isCloudEnabled()) return { ok: true, mode: "local", record: localRecord };

    try {
      const url = getConfig().supabaseUrl.replace(/\/$/, "") + "/rest/v1/writing_submissions";
      const res = await fetch(url, {
        method: "POST",
        headers: getHeaders({ Prefer: "return=representation" }),
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const rows = await res.json();
        return { ok: true, mode: "cloud", record: rows[0] || localRecord };
      }
      return { ok: false, mode: "cloud", record: localRecord };
    } catch (err) {
      return { ok: false, mode: "cloud", error: String(err), record: localRecord };
    }
  }

  async function fetchDashboardData() {
    if (!isCloudEnabled()) {
      const db = readLocalDb();
      return {
        mode: "local",
        sessions: db.sessions.slice().sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)),
        attempts: db.attempts.slice(),
        writings: db.writings.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
      };
    }

    const base = getConfig().supabaseUrl.replace(/\/$/, "") + "/rest/v1";
    const [sRes, aRes, wRes] = await Promise.all([
      fetch(`${base}/student_sessions?select=*&order=updated_at.desc&limit=300`, {
        headers: getHeaders(),
      }),
      fetch(`${base}/question_attempts?select=*&order=created_at.desc&limit=2000`, {
        headers: getHeaders(),
      }),
      fetch(`${base}/writing_submissions?select=*&order=created_at.desc&limit=500`, {
        headers: getHeaders(),
      }),
    ]);

    if (!sRes.ok || !aRes.ok || !wRes.ok) {
      throw new Error("云端数据读取失败，请检查 config.js 参数与建表脚本");
    }

    return {
      mode: "cloud",
      sessions: await sRes.json(),
      attempts: await aRes.json(),
      writings: await wRes.json(),
    };
  }

  function seedDemoData() {
    const now = Date.now();
    const demoStudents = [
      {
        id: "demo-lin",
        student_name: "林子轩",
        class_name: "default",
        current_level: "writing",
        completed_levels: ["passive", "attributive", "boss", "writing"],
        total_correct: 36,
        total_attempts: 38,
        max_combo: 14,
        score: 42800,
        elapsed_seconds: 495,
        input_mode: "tiles",
        updated_at: new Date(now - 60 * 1000).toISOString(),
      },
      {
        id: "demo-chen",
        student_name: "陈思语",
        class_name: "default",
        current_level: "boss",
        completed_levels: ["passive", "attributive"],
        total_correct: 29,
        total_attempts: 33,
        max_combo: 10,
        score: 32600,
        elapsed_seconds: 420,
        input_mode: "tiles",
        updated_at: new Date(now - 2 * 60 * 1000).toISOString(),
      },
      {
        id: "demo-wang",
        student_name: "王浩然",
        class_name: "default",
        current_level: "attributive",
        completed_levels: ["passive"],
        total_correct: 19,
        total_attempts: 25,
        max_combo: 6,
        score: 19400,
        elapsed_seconds: 360,
        input_mode: "keyboard",
        updated_at: new Date(now - 3 * 60 * 1000).toISOString(),
      },
    ];

    const demoAttempts = [
      {
        id: "da-1",
        session_id: "demo-wang",
        student_name: "王浩然",
        class_name: "default",
        level_id: "passive",
        item_id: "p-4-1",
        english: "will be widely used",
        topic: "tech",
        mistakes: 2,
        wrong_words: ["will", "used"],
        duration_ms: 14200,
        used_hint: true,
        mode: "keyboard",
        created_at: new Date(now - 5 * 60 * 1000).toISOString(),
      },
      {
        id: "da-2",
        session_id: "demo-chen",
        student_name: "陈思语",
        class_name: "default",
        level_id: "attributive",
        item_id: "a-4-3",
        english: "China is an ancient country whose culture inspires the world.",
        topic: "culture",
        mistakes: 2,
        wrong_words: ["which", "whose"],
        duration_ms: 18500,
        used_hint: true,
        mode: "tiles",
        created_at: new Date(now - 4 * 60 * 1000).toISOString(),
      },
      {
        id: "da-3",
        session_id: "demo-wang",
        student_name: "王浩然",
        class_name: "default",
        level_id: "boss",
        item_id: "b-3-3",
        english: "The high-speed train that was built by Chinese engineers connects cities in hours.",
        topic: "tech",
        mistakes: 1,
        wrong_words: ["connect", "connects"],
        duration_ms: 19200,
        used_hint: false,
        mode: "keyboard",
        created_at: new Date(now - 2 * 60 * 1000).toISOString(),
      },
    ];

    const demoWritings = [
      {
        id: "dw-1",
        session_id: "demo-lin",
        student_name: "林子轩",
        class_name: "default",
        prompt_id: "w-culture",
        prompt_title: "中国传统文化展签",
        sentence: "The porcelain that is painted by hand is loved around the world.",
        has_passive: true,
        has_attributive: true,
        matched_passive: ["is painted", "is loved"],
        matched_relative: ["that"],
        created_at: new Date(now - 90 * 1000).toISOString(),
      },
      {
        id: "dw-2",
        session_id: "demo-chen",
        student_name: "陈思语",
        class_name: "default",
        prompt_id: "w-tech",
        prompt_title: "科技发明展签",
        sentence: "The compass which was invented in China helped sailors travel safely.",
        has_passive: true,
        has_attributive: true,
        matched_passive: ["was invented"],
        matched_relative: ["which"],
        created_at: new Date(now - 45 * 1000).toISOString(),
      },
    ];

    const db = readLocalDb();
    demoStudents.forEach((ds) => {
      if (!db.sessions.some((s) => s.id === ds.id)) db.sessions.push(ds);
    });
    demoAttempts.forEach((da) => {
      if (!db.attempts.some((a) => a.id === da.id)) db.attempts.push(da);
    });
    demoWritings.forEach((dw) => {
      if (!db.writings.some((w) => w.id === dw.id)) db.writings.push(dw);
    });
    writeLocalDb(db);
  }

  function clearLocalData() {
    writeLocalDb({ sessions: [], attempts: [], writings: [] });
  }

  function encodeBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeBase64Url(b64) {
    let normalized = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");
    while (normalized.length % 4) normalized += "=";
    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function exportStudentSyncCode(sessionSnapshot, fallbackWritings) {
    const db = readLocalDb();
    const snap = sessionSnapshot || {};
    const existing = snap.id ? db.sessions.find((s) => s.id === snap.id) : null;
    const base = Object.assign({}, existing || {}, snap);
    if (!base.id || !base.student_name) return "";

    const updatedAt = base.updated_at || new Date().toISOString();
    const matchingAttempts = db.attempts.filter((a) => a.session_id === base.id);
    const dbWritings = db.writings.filter((w) => w.session_id === base.id);
    const writingsSource = dbWritings.length
      ? dbWritings
      : Array.isArray(fallbackWritings)
        ? fallbackWritings
        : [];

    const compact = {
      v: 1,
      s: {
        i: base.id,
        n: base.student_name,
        l: base.current_level || "passive",
        c: Array.isArray(base.completed_levels) ? base.completed_levels : [],
        ok: Number(base.total_correct) || 0,
        at: Number(base.total_attempts) || 0,
        mc: Number(base.max_combo) || 0,
        sc: Number(base.score) || 0,
        es: Number(base.elapsed_seconds) || 0,
        m: base.input_mode === "keyboard" ? "k" : "t",
        u: updatedAt,
      },
      a: matchingAttempts.map((a) =>
        a.mistakes > 0
          ? [
              a.item_id,
              Number(a.mistakes) || 0,
              Array.isArray(a.wrong_words) ? a.wrong_words : [],
              a.error_code || "",
            ]
          : [a.item_id, 0]
      ),
      w: writingsSource.map((w) => [
        w.prompt_id || "w-culture",
        w.sentence || "",
        w.has_passive ? 1 : 0,
        w.has_attributive ? 1 : 0,
        Array.isArray(w.matched_passive) ? w.matched_passive : [],
        Array.isArray(w.matched_relative) ? w.matched_relative : [],
        w.created_at || updatedAt,
      ]),
    };

    return "GQ1:" + encodeBase64Url(JSON.stringify(compact));
  }

  function importSyncCodes(rawText) {
    const tokens = String(rawText || "").match(/GQ1:[A-Za-z0-9\-_]+/g) || [];
    const latestBySession = new Map();

    tokens.forEach((token) => {
      try {
        const parsed = JSON.parse(decodeBase64Url(token.slice(4)));
        if (!parsed || parsed.v !== 1 || !parsed.s || !parsed.s.i || !parsed.s.n) return;
        const sid = String(parsed.s.i);
        const ts = new Date(parsed.s.u || 0).getTime() || 0;
        const prev = latestBySession.get(sid);
        if (!prev || ts >= prev.ts) {
          latestBySession.set(sid, { ts, parsed });
        }
      } catch (_) {}
    });

    if (!latestBySession.size) {
      return {
        importedCount: 0,
        studentNames: [],
        totalTokensFound: tokens.length,
        skippedCount: 0,
      };
    }

    const curriculum = window.CURRICULUM || {};
    const itemMap = new Map();
    (curriculum.items || []).forEach((it) => itemMap.set(it.id, it));
    const hingeMap = new Map();
    (curriculum.hingeChecks || []).forEach((h) => hingeMap.set(h.id, h));
    const promptMap = new Map();
    (curriculum.writingPrompts || []).forEach((p) => promptMap.set(p.id, p.title));

    const db = readLocalDb();
    let importedCount = 0;
    let skippedCount = 0;
    const studentNames = [];

    latestBySession.forEach(({ ts, parsed }, sid) => {
      const s = parsed.s;
      const existingIdx = db.sessions.findIndex((item) => item.id === sid);
      if (existingIdx >= 0) {
        const existingTs = new Date(db.sessions[existingIdx].updated_at || 0).getTime() || 0;
        if (existingTs > ts && ts > 0) {
          skippedCount += 1;
          return;
        }
      }

      const sessionObj = {
        id: sid,
        student_name: String(s.n),
        class_name: "default",
        current_level: s.l || "passive",
        completed_levels: Array.isArray(s.c) ? s.c : [],
        total_correct: Number(s.ok) || 0,
        total_attempts: Number(s.at) || 0,
        max_combo: Number(s.mc) || 0,
        score: Number(s.sc) || 0,
        elapsed_seconds: Number(s.es) || 0,
        input_mode: s.m === "k" ? "keyboard" : "tiles",
        updated_at: s.u || new Date().toISOString(),
      };

      if (existingIdx >= 0) db.sessions[existingIdx] = sessionObj;
      else db.sessions.unshift(sessionObj);

      db.attempts = db.attempts.filter((a) => a.session_id !== sid);
      (Array.isArray(parsed.a) ? parsed.a : []).forEach((tuple, idx) => {
        if (!Array.isArray(tuple) || !tuple[0]) return;
        const itemId = String(tuple[0]);
        const meta = itemMap.get(itemId) || {};
        const hinge = hingeMap.get(itemId);
        const mistakes = Number(tuple[1]) || 0;
        const wrongWords = mistakes > 0 && Array.isArray(tuple[2]) ? tuple[2] : [];
        const errorCode = mistakes > 0 && tuple[3] ? String(tuple[3]) : "";
        db.attempts.push({
          id: `imp-${sid}-${idx}`,
          session_id: sid,
          student_name: sessionObj.student_name,
          class_name: "default",
          level_id: meta.levelId || (hinge ? "hinge" : "passive"),
          item_id: itemId,
          english: meta.english || (hinge ? hinge.stem : ""),
          topic: meta.topic || "tech",
          mistakes,
          wrong_words: wrongWords,
          error_code: errorCode,
          duration_ms: 0,
          used_hint: false,
          mode: sessionObj.input_mode,
          created_at: sessionObj.updated_at,
        });
      });

      db.writings = db.writings.filter((w) => w.session_id !== sid);
      (Array.isArray(parsed.w) ? parsed.w : []).forEach((tuple, idx) => {
        if (!Array.isArray(tuple) || !tuple[1]) return;
        const promptId = String(tuple[0] || "w-culture");
        db.writings.unshift({
          id: `impw-${sid}-${idx}`,
          session_id: sid,
          student_name: sessionObj.student_name,
          class_name: "default",
          prompt_id: promptId,
          prompt_title: promptMap.get(promptId) || "展签造句",
          sentence: String(tuple[1]),
          has_passive: Boolean(tuple[2]),
          has_attributive: Boolean(tuple[3]),
          matched_passive: Array.isArray(tuple[4]) ? tuple[4] : [],
          matched_relative: Array.isArray(tuple[5]) ? tuple[5] : [],
          created_at: tuple[6] || sessionObj.updated_at,
        });
      });

      importedCount += 1;
      studentNames.push(sessionObj.student_name);
    });

    writeLocalDb(db);
    return {
      importedCount,
      studentNames,
      totalTokensFound: tokens.length,
      skippedCount,
    };
  }

  window.SyncClient = {
    isCloudEnabled,
    upsertSession,
    recordAttempt,
    saveWriting,
    fetchDashboardData,
    saveStudentLocalState,
    loadStudentLocalState,
    clearStudentLocalState,
    seedDemoData,
    clearLocalData,
    exportStudentSyncCode,
    importSyncCodes,
  };
})();
