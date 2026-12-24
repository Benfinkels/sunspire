/* SUNSPIRE — Procedural Web Audio SFX Synthesizer (Zero external audio files)
   Lazily unlocks AudioContext on first user gesture; respects persisted mute flag. */
(function () {
  "use strict";

  var MUTE_KEY = "sunspire_muted_v1";
  var ctx = null;
  var muted = false;
  var lastPlay = {};

  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
  } catch (e) {
    muted = false;
  }

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (ctx && ctx.state === "suspended") {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function throttled(key, minGapMs) {
    var now = performance.now ? performance.now() : Date.now();
    if (lastPlay[key] && (now - lastPlay[key]) < minGapMs) return true;
    lastPlay[key] = now;
    return false;
  }

  function tone(ac, type, f0, f1, dur, gainPeak, delay) {
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, f0), t0);
    if (f1 && f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.012, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(ac, dur, gainPeak, filterHz, delay) {
    var t0 = ac.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ac.sampleRate * dur));
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ac.createBufferSource();
    src.buffer = buf;
    var flt = ac.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(filterHz || 1400, t0);
    flt.Q.setValueAtTime(1.2, t0);
    var g = ac.createGain();
    g.gain.setValueAtTime(gainPeak, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(ac.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  function play(kind, param) {
    var ac = ensureCtx();
    if (!ac || ac.state !== "running") return;

    if (kind === "hit") {
      if (throttled("hit", 65)) return;
      var jitter = 0.92 + Math.random() * 0.16;
      tone(ac, "triangle", 190 * jitter, 75 * jitter, 0.075, 0.055, 0);
      noiseBurst(ac, 0.045, 0.035, 1800 * jitter, 0);
    } else if (kind === "crit") {
      if (throttled("crit", 85)) return;
      tone(ac, "sawtooth", 520, 260, 0.11, 0.055, 0);
      tone(ac, "triangle", 880, 1240, 0.09, 0.05, 0.015);
      noiseBurst(ac, 0.06, 0.04, 2800, 0);
    } else if (kind === "shatter") {
      if (throttled("shatter", 130)) return;
      noiseBurst(ac, 0.16, 0.08, 3400, 0);
      tone(ac, "triangle", 1180, 420, 0.16, 0.065, 0);
      tone(ac, "sine", 1680, 960, 0.14, 0.05, 0.03);
    } else if (kind === "nova") {
      if (throttled("nova", 160)) return;
      tone(ac, "sawtooth", 140, 520, 0.22, 0.055, 0);
      tone(ac, "triangle", 440, 880, 0.24, 0.055, 0.04);
      noiseBurst(ac, 0.18, 0.055, 1100, 0.02);
    } else if (kind === "slamWarn") {
      if (throttled("slamWarn", 400)) return;
      tone(ac, "sawtooth", 150, 92, 0.22, 0.06, 0);
      tone(ac, "sine", 300, 210, 0.18, 0.04, 0.08);
    } else if (kind === "slamHit") {
      if (throttled("slamHit", 180)) return;
      tone(ac, "sine", 115, 38, 0.26, 0.11, 0);
      noiseBurst(ac, 0.18, 0.08, 420, 0);
    } else if (kind === "loot") {
      if (throttled("loot", 120)) return;
      var rar = Number(param) || 1;
      var base = rar >= 4 ? 660 : (rar >= 3 ? 587 : 523);
      tone(ac, "triangle", base, base * 1.01, 0.12, 0.06, 0);
      tone(ac, "triangle", base * 1.25, base * 1.26, 0.16, 0.06, 0.07);
      if (rar >= 3) tone(ac, "sine", base * 1.5, base * 1.52, 0.24, 0.06, 0.14);
    } else if (kind === "bossKill") {
      if (throttled("bossKill", 400)) return;
      tone(ac, "triangle", 392, 392, 0.16, 0.075, 0);
      tone(ac, "triangle", 494, 494, 0.16, 0.075, 0.10);
      tone(ac, "triangle", 587, 587, 0.18, 0.08, 0.20);
      tone(ac, "triangle", 784, 784, 0.42, 0.085, 0.30);
    } else if (kind === "levelUp" || kind === "bounty") {
      if (throttled("fanfare", 250)) return;
      tone(ac, "triangle", 523, 523, 0.12, 0.065, 0);
      tone(ac, "triangle", 659, 659, 0.12, 0.065, 0.08);
      tone(ac, "triangle", 784, 784, 0.26, 0.075, 0.16);
    } else if (kind === "click") {
      if (throttled("click", 40)) return;
      tone(ac, "triangle", 640, 480, 0.04, 0.04, 0);
    }
  }

  function unlock() {
    ensureCtx();
  }

  function isMuted() {
    return muted;
  }

  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
    return muted;
  }

  function toggleMute() {
    var next = setMuted(!muted);
    if (!next) {
      unlock();
      play("click");
    }
    return next;
  }

  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });

  window.SUNSPIRE_SFX = {
    play: play,
    unlock: unlock,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute
  };
})();
