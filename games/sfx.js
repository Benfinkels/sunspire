/* SUNSPIRE — Procedural Web Audio SFX & Atmospheric Combat Music Engine
   Zero external audio assets (100% offline PWA & Shield Deck compatible).
   Supports Master Volume slider (0..1), independent SFX & Music toggles,
   party + enemy/boss attack sounds, and dynamic Boss music intensity. */
(function () {
  "use strict";

  var MUTE_KEY = "sunspire_muted_v1";
  var VOL_KEY = "sunspire_vol_v1";
  var MUSIC_KEY = "sunspire_music_v1";

  var ctx = null;
  var masterGain = null;
  var musicGain = null;
  var muted = false;
  var volume = 0.65;
  var musicOn = false;
  var bossMode = false;
  var musicTimer = null;
  var musicStep = 0;
  var lastPlay = {};

  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
    var sv = parseFloat(localStorage.getItem(VOL_KEY));
    if (!isNaN(sv) && sv >= 0 && sv <= 1) volume = sv;
    musicOn = localStorage.getItem(MUSIC_KEY) === "1";
  } catch (e) {}

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(muted ? 0 : volume, ctx.currentTime);
        masterGain.connect(ctx.destination);

        musicGain = ctx.createGain();
        musicGain.gain.setValueAtTime(musicOn ? 0.34 : 0, ctx.currentTime);
        musicGain.connect(masterGain);
      } catch (e) {
        return null;
      }
    }
    if (ctx && ctx.state === "suspended") {
      try { ctx.resume(); } catch (e) {}
    }
    return ctx;
  }

  function syncGains() {
    if (!ctx || !masterGain || !musicGain) return;
    var now = ctx.currentTime;
    masterGain.gain.setTargetAtTime(muted ? 0.0001 : Math.max(0.0001, volume), now, 0.03);
    musicGain.gain.setTargetAtTime((!muted && musicOn) ? 0.34 : 0.0001, now, 0.08);
  }

  function throttled(key, minGapMs) {
    var now = performance.now ? performance.now() : Date.now();
    if (lastPlay[key] && (now - lastPlay[key]) < minGapMs) return true;
    lastPlay[key] = now;
    return false;
  }

  function tone(ac, dest, type, f0, f1, dur, gainPeak, delay) {
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, f0), t0);
    if (f1 && f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.015, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function noiseBurst(ac, dest, dur, gainPeak, filterHz, delay) {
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
    g.connect(dest);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  }

  // ---- Procedural Dark-Fantasy Lute/Harp + War-Drum Loop (D Dorian) ----
  // Peaceful tavern-spire arpeggio during waves; adds deep drum pulse & octave lift on Bosses.
  var ARP_NORMAL = [146.83, 220.00, 261.63, 293.66, 329.63, 293.66, 220.00, 174.61, 130.81, 196.00, 261.63, 293.66, 261.63, 220.00, 196.00, 164.81];
  var ARP_BOSS = [146.83, 174.61, 220.00, 293.66, 261.63, 220.00, 174.61, 130.81, 146.83, 220.00, 329.63, 349.23, 329.63, 293.66, 220.00, 164.81];
  var BASS_ROOTS = [73.42, 65.41, 87.31, 82.41];

  function tickMusic() {
    if (muted || !musicOn || volume <= 0.005) return;
    var ac = ctx;
    if (!ac || ac.state !== "running" || !musicGain) return;
    var seq = bossMode ? ARP_BOSS : ARP_NORMAL;
    var note = seq[musicStep % seq.length];
    // Plucked harp/lute note
    tone(ac, musicGain, "triangle", note, note * 0.996, bossMode ? 0.34 : 0.48, bossMode ? 0.14 : 0.11, 0);
    tone(ac, musicGain, "sine", note * 2, note * 1.995, 0.22, 0.035, 0.01);
    // Warm low drone every 4 beats
    if (musicStep % 4 === 0) {
      var root = BASS_ROOTS[Math.floor(musicStep / 4) % BASS_ROOTS.length];
      tone(ac, musicGain, "sine", root, root, 1.5, bossMode ? 0.16 : 0.12, 0);
    }
    // Deep war-drum pulse during Gatekeeper Bosses
    if (bossMode && (musicStep % 2 === 0)) {
      var accent = (musicStep % 4 === 0);
      tone(ac, musicGain, "sine", accent ? 95 : 74, 38, 0.18, accent ? 0.18 : 0.10, 0);
      if (accent) noiseBurst(ac, musicGain, 0.07, 0.04, 320, 0);
    }
    musicStep = (musicStep + 1) % 64;
  }

  function ensureMusicLoop() {
    if (musicOn && !muted && !musicTimer) {
      musicTimer = setInterval(tickMusic, 440);
    } else if ((!musicOn || muted) && musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function play(kind, param) {
    if (muted || volume <= 0.005) return;
    var ac = ensureCtx();
    if (!ac || ac.state !== "running" || !masterGain) return;
    var dest = masterGain;

    if (kind === "hit") {
      if (throttled("hit", 65)) return;
      var jitter = 0.92 + Math.random() * 0.16;
      tone(ac, dest, "triangle", 190 * jitter, 75 * jitter, 0.075, 0.08, 0);
      noiseBurst(ac, dest, 0.045, 0.05, 1800 * jitter, 0);
    } else if (kind === "crit") {
      if (throttled("crit", 85)) return;
      tone(ac, dest, "sawtooth", 520, 260, 0.11, 0.08, 0);
      tone(ac, dest, "triangle", 880, 1240, 0.09, 0.07, 0.015);
      noiseBurst(ac, dest, 0.06, 0.055, 2800, 0);
    } else if (kind === "enemyHit") {
      if (throttled("enemyHit", 110)) return;
      tone(ac, dest, "sine", 130, 56, 0.11, 0.09, 0);
      noiseBurst(ac, dest, 0.05, 0.045, 620, 0);
    } else if (kind === "block") {
      if (throttled("block", 100)) return;
      tone(ac, dest, "triangle", 740, 980, 0.11, 0.075, 0);
      tone(ac, dest, "sine", 1480, 1320, 0.14, 0.05, 0.02);
    } else if (kind === "dodge") {
      if (throttled("dodge", 100)) return;
      noiseBurst(ac, dest, 0.09, 0.06, 2600, 0);
      tone(ac, dest, "sine", 420, 820, 0.08, 0.045, 0);
    } else if (kind === "orbCast") {
      if (throttled("orbCast", 180)) return;
      tone(ac, dest, "sine", 340, 620, 0.14, 0.06, 0);
      tone(ac, dest, "triangle", 220, 180, 0.15, 0.04, 0.02);
    } else if (kind === "shatter") {
      if (throttled("shatter", 130)) return;
      noiseBurst(ac, dest, 0.16, 0.11, 3400, 0);
      tone(ac, dest, "triangle", 1180, 420, 0.16, 0.09, 0);
      tone(ac, dest, "sine", 1680, 960, 0.14, 0.07, 0.03);
    } else if (kind === "nova") {
      if (throttled("nova", 160)) return;
      tone(ac, dest, "sawtooth", 140, 520, 0.22, 0.08, 0);
      tone(ac, dest, "triangle", 440, 880, 0.24, 0.08, 0.04);
      noiseBurst(ac, dest, 0.18, 0.075, 1100, 0.02);
    } else if (kind === "slamWarn") {
      if (throttled("slamWarn", 400)) return;
      tone(ac, dest, "sawtooth", 150, 92, 0.22, 0.09, 0);
      tone(ac, dest, "sine", 300, 210, 0.18, 0.06, 0.08);
    } else if (kind === "slamHit") {
      if (throttled("slamHit", 180)) return;
      tone(ac, dest, "sine", 115, 38, 0.26, 0.15, 0);
      noiseBurst(ac, dest, 0.18, 0.11, 420, 0);
    } else if (kind === "loot") {
      if (throttled("loot", 120)) return;
      var rar = Number(param) || 1;
      var base = rar >= 4 ? 660 : (rar >= 3 ? 587 : 523);
      tone(ac, dest, "triangle", base, base * 1.01, 0.12, 0.085, 0);
      tone(ac, dest, "triangle", base * 1.25, base * 1.26, 0.16, 0.085, 0.07);
      if (rar >= 3) tone(ac, dest, "sine", base * 1.5, base * 1.52, 0.24, 0.085, 0.14);
    } else if (kind === "uberDrop") {
      if (throttled("uberDrop", 350)) return;
      tone(ac, dest, "triangle", 440, 440, 0.20, 0.10, 0);
      tone(ac, dest, "triangle", 554.37, 554.37, 0.22, 0.10, 0.09);
      tone(ac, dest, "triangle", 659.25, 659.25, 0.24, 0.11, 0.18);
      tone(ac, dest, "sine", 880, 880, 0.48, 0.12, 0.28);
    } else if (kind === "bossKill") {
      if (throttled("bossKill", 400)) return;
      tone(ac, dest, "triangle", 392, 392, 0.16, 0.10, 0);
      tone(ac, dest, "triangle", 494, 494, 0.16, 0.10, 0.10);
      tone(ac, dest, "triangle", 587, 587, 0.18, 0.11, 0.20);
      tone(ac, dest, "triangle", 784, 784, 0.42, 0.12, 0.30);
    } else if (kind === "levelUp" || kind === "bounty") {
      if (throttled("fanfare", 250)) return;
      tone(ac, dest, "triangle", 523, 523, 0.12, 0.09, 0);
      tone(ac, dest, "triangle", 659, 659, 0.12, 0.09, 0.08);
      tone(ac, dest, "triangle", 784, 784, 0.26, 0.10, 0.16);
    } else if (kind === "click") {
      if (throttled("click", 40)) return;
      tone(ac, dest, "triangle", 640, 480, 0.04, 0.06, 0);
    }
  }

  function unlock() {
    ensureCtx();
    syncGains();
    ensureMusicLoop();
  }

  function isMuted() { return muted; }
  function setMuted(v) {
    muted = !!v;
    try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (e) {}
    syncGains();
    ensureMusicLoop();
    return muted;
  }
  function toggleMute() {
    var next = setMuted(!muted);
    if (!next) { unlock(); play("click"); }
    return next;
  }

  function getVolume() { return volume; }
  function setVolume(v) {
    var n = Math.max(0, Math.min(1, Number(v)));
    if (isNaN(n)) return volume;
    volume = n;
    if (volume > 0 && muted) muted = false;
    try {
      localStorage.setItem(VOL_KEY, volume.toFixed(2));
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch (e) {}
    ensureCtx();
    syncGains();
    ensureMusicLoop();
    return volume;
  }

  function isMusicOn() { return musicOn; }
  function setMusicOn(v) {
    musicOn = !!v;
    if (musicOn && muted) muted = false;
    try {
      localStorage.setItem(MUSIC_KEY, musicOn ? "1" : "0");
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch (e) {}
    ensureCtx();
    syncGains();
    ensureMusicLoop();
    return musicOn;
  }
  function toggleMusic() {
    return setMusicOn(!musicOn);
  }
  function setBossMode(on) {
    bossMode = !!on;
  }

  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });

  window.SUNSPIRE_SFX = {
    play: play,
    unlock: unlock,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute,
    getVolume: getVolume,
    setVolume: setVolume,
    isMusicOn: isMusicOn,
    setMusicOn: setMusicOn,
    toggleMusic: toggleMusic,
    setBossMode: setBossMode
  };
})();
