/**
 * 句型工坊音效与语音引擎（零外部音频文件依赖）
 * - Web Audio API 合成机械键盘轻击音、参考视频晶铃提示音、柔和失误木音
 * - Web Speech API 英文朗读（iPad Safari 防队列堆积，支持 0.82x / 0.95x 语速）
 */
(function () {
  let audioCtx = null;
  let noiseBuffer = null;
  let muted = false;
  let speechRate = 0.95;

  const VIDEO_BELL_BASE_HZ = 2347.41;
  const VIDEO_BELL_PARTIALS = [
    { ratio: 1.0, gain: 0.15, decay: 0.62, attack: 0.002 },
    { ratio: 1.001, gain: 0.032, decay: 0.48, attack: 0.002 },
    { ratio: 2.7056, gain: 0.028, decay: 0.24, attack: 0.002 },
    { ratio: 3.5192, gain: 0.02, decay: 0.055, attack: 0.001 },
    { ratio: 4.0927, gain: 0.024, decay: 0.3, attack: 0.003 },
    { ratio: 4.1626, gain: 0.026, decay: 0.28, attack: 0.003 },
  ];

  function ensureContext() {
    if (muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuffer) return noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 0.03);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    noiseBuffer = buf;
    return buf;
  }

  function playTone(freqStart, freqEnd, durationSec, type, gainVal, delaySec) {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + (delaySec || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freqStart, t0);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainVal || 0.07, t0 + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + durationSec + 0.01);
    } catch (_) {}
  }

  /** 清脆机械键帽轻击音（滤波瞬态噪声 + 轻木质腔体低频） */
  function playKeyClick() {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2400, t0);
      filter.Q.setValueAtTime(1.6, t0);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.085, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.018);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t0);

      playTone(185, 85, 0.024, "triangle", 0.055, 0);
    } catch (_) {}
  }

  function playTap() {
    playKeyClick();
  }

  function playRemove() {
    playTone(340, 230, 0.045, "sine", 0.045, 0);
  }

  function playCrystalBell(baseHz, delaySec, volumeScale) {
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + (delaySec || 0);
      const scale = (baseHz || VIDEO_BELL_BASE_HZ) / VIDEO_BELL_BASE_HZ;
      const master = ctx.createGain();
      master.gain.setValueAtTime(volumeScale || 1.0, t0);
      master.connect(ctx.destination);

      const maxFreq = ctx.sampleRate * 0.46;
      VIDEO_BELL_PARTIALS.forEach((p) => {
        const freq = VIDEO_BELL_BASE_HZ * p.ratio * scale;
        if (freq >= maxFreq) return;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(p.gain, t0 + p.attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + p.decay);
        osc.connect(g);
        g.connect(master);
        osc.start(t0);
        osc.stop(t0 + p.decay + 0.02);
      });

      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = getNoiseBuffer(ctx);
      const clickFilter = ctx.createBiquadFilter();
      clickFilter.type = "bandpass";
      clickFilter.frequency.setValueAtTime(3600, t0);
      clickFilter.Q.setValueAtTime(2.0, t0);
      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.018, t0);
      clickGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.008);
      clickSrc.connect(clickFilter);
      clickFilter.connect(clickGain);
      clickGain.connect(master);
      clickSrc.start(t0);
      clickSrc.stop(t0 + 0.012);
    } catch (_) {}
  }

  function playCorrect() {
    playCrystalBell(VIDEO_BELL_BASE_HZ, 0, 1.0);
  }

  function playError() {
    playTone(175, 135, 0.08, "triangle", 0.05, 0);
    playTone(145, 115, 0.09, "triangle", 0.04, 0.075);
  }

  function playLevelComplete() {
    playCrystalBell(VIDEO_BELL_BASE_HZ, 0, 0.9);
    playCrystalBell(2959.96, 0.14, 1.0);
  }

  const PREFERRED_EN_VOICES = [
    "Samantha",
    "Google US English",
    "Ava",
    "Allison",
    "Alex",
    "Nicky",
    "Daniel",
    "Karen",
    "Moira",
    "Serena",
    "Tessa",
    "Google UK English Female",
    "Microsoft Aria",
    "Microsoft Jenny",
    "Microsoft Zira",
  ];
  const NOVELTY_VOICE_RE =
    /(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Eddy|Flo|Fred|Good News|Grandma|Grandpa|Jester|Junior|Kathy|Organ|Ralph|Reed|Rocko|Sandy|Shelley|Superstar|Trinoids|Whisper|Wobble|Zarvox)/i;

  function pickEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;

    const cleanEn = voices.filter(
      (v) => /^en[-_]/i.test(v.lang) && !NOVELTY_VOICE_RE.test(v.name)
    );
    for (let i = 0; i < PREFERRED_EN_VOICES.length; i++) {
      const target = PREFERRED_EN_VOICES[i].toLowerCase();
      const match = cleanEn.find((v) => v.name.toLowerCase().includes(target));
      if (match) return match;
    }
    return cleanEn.find((v) => v.default && /en[-_](US|GB)/i.test(v.lang)) || null;
  }

  function speak(text) {
    if (muted || !text || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.rate = speechRate;
      const voice = pickEnglishVoice();
      if (voice) utter.voice = voice;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  window.SoundEngine = {
    playKeyClick,
    playTap,
    playRemove,
    playCorrect,
    playError,
    playLevelComplete,
    speak,
    setMuted(val) {
      muted = Boolean(val);
      if (muted && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    },
    isMuted() {
      return muted;
    },
    setRate(rate) {
      speechRate = Number(rate) || 0.95;
    },
    getRate() {
      return speechRate;
    },
  };
})();
