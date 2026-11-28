/**
 * 句型工坊音效与语音引擎（零外部音频文件依赖）
 * - Web Audio API 合成机械键盘轻击音、五声音阶连击和弦、柔和失误木音
 * - Web Speech API 英文朗读（iPad Safari 防队列堆积，支持 0.82x / 0.95x 语速）
 */
(function () {
  let audioCtx = null;
  let noiseBuffer = null;
  let muted = false;
  let speechRate = 0.95;

  const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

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

  function playCorrect(combo, isPerfect) {
    const idx = Math.min(Math.max(0, (combo || 1) - 1), PENTATONIC_HZ.length - 1);
    const base = PENTATONIC_HZ[idx];
    playTone(base, base, 0.16, "triangle", 0.08, 0);
    playTone(base * 1.25, base * 1.25, 0.22, "sine", 0.07, 0.065);
    if (isPerfect) {
      playTone(base * 1.5, base * 1.5, 0.28, "sine", 0.045, 0.12);
    }
  }

  function playError() {
    playTone(175, 135, 0.08, "triangle", 0.05, 0);
    playTone(145, 115, 0.09, "triangle", 0.04, 0.075);
  }

  function playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, n, 0.28, "triangle", 0.08, i * 0.085));
  }

  function pickEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return null;
    return (
      voices.find((v) => /en[-_]US/i.test(v.lang) && !v.name.includes("Compact")) ||
      voices.find((v) => /en[-_](US|GB)/i.test(v.lang)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      null
    );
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
