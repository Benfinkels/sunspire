/* Standalone Sunspire Host (replaces Shield Deck LiveIdle with zero backend)
   - Fixed 960x540 logical stage scaled cleanly to any Windows corner window or iPhone screen.
   - LocalStorage persistence + automatic offline Expedition Chest catch-up on app/tab resume.
   - Copy/Paste Save Code transfer (Windows <-> iPhone) + one-tap Playtest Feedback snapshot. */
(function () {
  "use strict";

  var LOGICAL_W = 960;
  var LOGICAL_H = 540;
  var APP_VERSION = "0.1.0";
  var SAVE_KEY = "sunspire_save_v3";
  var CODE_PREFIX = "SUNSPIRE1:";

  var canvas = null;
  var ctx = null;
  var stageEl = null;
  var activeScene = null;
  var lastFrameT = 0;
  var lastWallTs = Date.now();
  var hiddenAtTs = 0;
  var resetArmed = false;
  var resetTimer = null;

  function isBloodMoonHour() {
    var hr = new Date().getHours();
    return hr >= 0 && hr < 5;
  }

  var life = {
    buffs: [],
    ledger: [],
    flags: {
      discord_party: false,
      discord_in_voice: false,
      discord_status: "OFFLINE",
      coding_overclock: false,
      gaming_active: false,
      active_game: "",
      gpu_overdrive: false,
      blood_moon: isBloodMoonHour(),
      weather_mod: "clear",
      sheldon_awake: false
    },
    realms: [],
    profile: { starforge_era: 0, bosses_slain: 0, warp_relics: 0, dungeon_best_floor: 1 }
  };

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function encodeSaveCode(obj) {
    var json = JSON.stringify(obj);
    var bytes = new TextEncoder().encode(json);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return CODE_PREFIX + btoa(bin);
  }

  function decodeSaveCode(code) {
    var trimmed = String(code || "").trim();
    if (trimmed.indexOf(CODE_PREFIX) !== 0) {
      throw new Error("Save code must start with " + CODE_PREFIX);
    }
    var bin = atob(trimmed.slice(CODE_PREFIX.length));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || obj.v !== 3 || !obj.gear || !obj.gear.weapon) {
      throw new Error("Not a valid Sunspire save payload");
    }
    return obj;
  }

  function readLocalSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeLocalSave(payload) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  var hostApi = {
    pal: function () {
      return { a1: "#d4af37", a2: "#fde047", dim: "rgba(212,175,55,0.22)", bg: "#0d080a", txt: "#f3e7d0", mut: "#b8a184" };
    },
    escapeHtml: escapeHtml,
    getStage: function () { return stageEl; },
    getSize: function () { return { w: LOGICAL_W, h: LOGICAL_H }; },
    getSys: function () { return { theme: "sunspire" }; },
    getWorld: function () { return {}; },
    getLife: function () { return life; },
    loadGame: function (_gameId, cb) {
      var saved = readLocalSave();
      if (saved) cb(saved);
    },
    saveGame: function (_gameId, payload) {
      writeLocalSave(payload);
    },
    emitEvent: function (eventName, value) {
      if (eventName === "boss_slain") life.profile.bosses_slain += (value || 1);
      if (eventName === "dungeon_floor") life.profile.dungeon_best_floor = Math.max(life.profile.dungeon_best_floor, value || 1);
    },
    renderBuffBar: function () {}
  };

  function setupCanvas() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(LOGICAL_W * dpr);
    canvas.height = Math.round(LOGICAL_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function fitStage() {
    if (!stageEl) return;
    var wrap = document.getElementById("stageWrap");
    var availW = wrap ? wrap.clientWidth : window.innerWidth;
    var availH = wrap ? wrap.clientHeight : window.innerHeight;
    var scale = Math.min(availW / LOGICAL_W, availH / LOGICAL_H);
    stageEl.style.transform = "scale(" + Math.max(0.2, scale).toFixed(4) + ")";
  }

  function checkResumeCatchup() {
    var now = Date.now();
    var refTs = hiddenAtTs || lastWallTs;
    var elapsed = now - refTs;
    hiddenAtTs = 0;
    lastWallTs = now;
    if (elapsed > 90000 && activeScene && activeScene.onResume) {
      activeScene.onResume(elapsed);
    }
  }

  function frameLoop(t) {
    var now = Date.now();
    // Catch laptop sleep or iOS background suspension even if visibilitychange didn't fire cleanly
    if (now - lastWallTs > 90000 && activeScene && activeScene.onResume) {
      var gap = now - lastWallTs;
      lastWallTs = now;
      hiddenAtTs = 0;
      activeScene.onResume(gap);
      lastFrameT = t;
    } else {
      lastWallTs = now;
    }

    var dt = lastFrameT ? Math.min(0.1, (t - lastFrameT) * 0.001) : 0.033;
    lastFrameT = t;
    if (activeScene && activeScene.tick) {
      activeScene.tick(ctx, LOGICAL_W, LOGICAL_H, t, dt, 0);
    }
    requestAnimationFrame(frameLoop);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error("Copy blocked"));
      } catch (err) {
        document.body.removeChild(ta);
        reject(err);
      }
    });
  }

  function deviceLabel() {
    var ua = navigator.userAgent || "";
    var isIOS = /iPhone|iPad|iPod/i.test(ua);
    var isWin = /Windows/i.test(ua);
    var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone;
    var os = isIOS ? "iPhone/iOS" : (isWin ? "Windows" : "Browser");
    return os + (standalone ? " (Installed App)" : " (Web)") + " · " + window.innerWidth + "x" + window.innerHeight;
  }

  function buildPlaytestReport(notes) {
    var s = activeScene && activeScene.getSnapshot ? activeScene.getSnapshot() : {};
    var gear = s.gear || {};
    var lines = [
      "=== SUNSPIRE PLAYTEST REPORT (v" + APP_VERSION + ") ===",
      "Progress: Floor " + (s.depth || 1) + "-" + (s.stage || 1) + " (Best: " + (s.maxDepth || 1) + ", Ascension: T" + (s.ascension || 0) + ")",
      "Realm: " + (s.biome || "Unknown") + (s.farmingGate ? " [CAMPED AT GATEKEEPER: " + (s.boss || "") + "]" : ""),
      "Hero: " + (s.heroClass || "?") + " Lv." + (s.lvl || 1) + " | Stance: " + String(s.stance || "fury").toUpperCase(),
      "Party: " + ((s.companions || []).join(" + ") || "None"),
      "Resources: " + (s.gold || 0).toLocaleString() + " Gold · " + (s.shards || 0) + " Shards · " + (s.bosses || 0) + " Bosses Slain",
      "Gear:",
      "  Weapon: " + (gear.weapon || "-"),
      "  Armor: " + (gear.armor || "-"),
      "  Trinket: " + (gear.trinket || "-"),
      "  Banner: " + (gear.banner || "-"),
      "Device: " + deviceLabel()
    ];
    if (notes && notes.trim()) {
      lines.push("", "Notes:", notes.trim());
    }
    return lines.join("\n");
  }

  function setStatus(el, msg, isErr) {
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("err", !!isErr);
  }

  function wireTesterModal() {
    var modal = document.getElementById("testerModal");
    var closeBtn = document.getElementById("tmClose");
    var liveMeta = document.getElementById("tmLiveMeta");
    var notesEl = document.getElementById("tmNotes");
    var fbMsg = document.getElementById("tmFeedbackMsg");
    var saveBox = document.getElementById("tmSaveBox");
    var saveMsg = document.getElementById("tmSaveMsg");
    var resetBtn = document.getElementById("tmResetSave");

    function refreshMeta() {
      if (!liveMeta) return;
      var s = activeScene && activeScene.getSnapshot ? activeScene.getSnapshot() : {};
      liveMeta.innerHTML =
        "<b>Floor " + (s.depth || 1) + "-" + (s.stage || 1) + "</b> · " + escapeHtml(s.biome || "") + " · <b>v" + APP_VERSION + "</b><br>" +
        escapeHtml(s.heroClass || "") + " Lv." + (s.lvl || 1) + " · " + (s.bosses || 0) + " Bosses · " + escapeHtml(deviceLabel());
    }

    function openModal(tabName) {
      refreshMeta();
      setStatus(fbMsg, "");
      setStatus(saveMsg, "");
      resetArmed = false;
      if (resetBtn) resetBtn.textContent = "↺ RESET RUN";
      selectTab(tabName || "feedback");
      modal.classList.remove("hidden");
    }

    function closeModal() {
      modal.classList.add("hidden");
    }

    function selectTab(name) {
      var tabs = modal.querySelectorAll(".tm-tab");
      for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.toggle("active", tabs[i].getAttribute("data-tmtab") === name);
      }
      var panels = modal.querySelectorAll("[data-tmpanel]");
      for (var p = 0; p < panels.length; p++) {
        panels[p].classList.toggle("hidden", panels[p].getAttribute("data-tmpanel") !== name);
      }
    }

    var tabBtns = modal.querySelectorAll(".tm-tab");
    for (var t = 0; t < tabBtns.length; t++) {
      (function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          selectTab(btn.getAttribute("data-tmtab"));
        });
      })(tabBtns[t]);
    }

    closeBtn.addEventListener("click", function (e) { e.stopPropagation(); closeModal(); });
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });

    document.getElementById("tmCopyReport").addEventListener("click", function (e) {
      e.stopPropagation();
      var report = buildPlaytestReport(notesEl.value);
      copyText(report).then(function () {
        setStatus(fbMsg, "Copied! Paste into a text, Discord DM, or email.");
      }).catch(function () {
        notesEl.value = report;
        notesEl.select();
        setStatus(fbMsg, "Report placed in box above — copy it manually.", true);
      });
    });

    document.getElementById("tmEmailReport").addEventListener("click", function (e) {
      e.stopPropagation();
      var report = buildPlaytestReport(notesEl.value);
      var url = "mailto:?subject=" + encodeURIComponent("Sunspire Playtest Feedback") + "&body=" + encodeURIComponent(report);
      window.location.href = url;
      setStatus(fbMsg, "Opened email draft with your current run stats.");
    });

    document.getElementById("tmCopySave").addEventListener("click", function (e) {
      e.stopPropagation();
      if (activeScene && activeScene.forceSave) activeScene.forceSave();
      var saved = readLocalSave();
      if (!saved) {
        setStatus(saveMsg, "No save found yet.", true);
        return;
      }
      var code = encodeSaveCode(saved);
      saveBox.value = code;
      copyText(code).then(function () {
        setStatus(saveMsg, "Save code copied! Paste it on your other device.");
      }).catch(function () {
        saveBox.select();
        setStatus(saveMsg, "Save code shown above — copy it manually.");
      });
    });

    document.getElementById("tmLoadSave").addEventListener("click", function (e) {
      e.stopPropagation();
      try {
        var parsed = decodeSaveCode(saveBox.value);
        parsed.lastSaveTs = Date.now();
        writeLocalSave(parsed);
        setStatus(saveMsg, "Save loaded! Reloading Sunspire...");
        setTimeout(function () { window.location.reload(); }, 450);
      } catch (err) {
        setStatus(saveMsg, "Invalid save code: " + err.message, true);
      }
    });

    resetBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = "TAP AGAIN TO WIPE";
        setStatus(saveMsg, "Tap Reset again within 5 seconds to start over at Floor 1.", true);
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          resetArmed = false;
          resetBtn.textContent = "↺ RESET RUN";
        }, 5000);
        return;
      }
      try { localStorage.removeItem(SAVE_KEY); } catch (err) {}
      window.location.reload();
    });

    // Inject native-styled gear button into Sunspire's top banner once the scene builds its DOM
    var banner = stageEl.querySelector(".dd-banner");
    if (banner && !banner.querySelector(".dd-menu-btn")) {
      var btn = document.createElement("button");
      btn.className = "dd-menu-btn";
      btn.type = "button";
      btn.title = "Playtest Feedback & Save Transfer";
      btn.setAttribute("aria-label", "Menu");
      btn.textContent = "⚙";
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        openModal("feedback");
      });
      banner.appendChild(btn);
    }
  }

  function bootScene(def) {
    activeScene = def;
    canvas = document.getElementById("sunspireCanvas");
    ctx = canvas.getContext("2d");
    stageEl = document.getElementById("sunspireStage");
    setupCanvas();
    fitStage();

    if (def.init) def.init(hostApi);
    if (def.onEnter) def.onEnter();
    wireTesterModal();

    canvas.addEventListener("click", function (e) {
      if (!activeScene || !activeScene.onTap) return;
      var r = canvas.getBoundingClientRect();
      var x = (e.clientX - r.left) * (LOGICAL_W / Math.max(1, r.width));
      var y = (e.clientY - r.top) * (LOGICAL_H / Math.max(1, r.height));
      activeScene.onTap(x, y);
    });

    window.addEventListener("resize", fitStage);
    window.addEventListener("orientationchange", function () { setTimeout(fitStage, 120); });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        hiddenAtTs = Date.now();
        if (activeScene && activeScene.forceSave) activeScene.forceSave();
      } else {
        checkResumeCatchup();
      }
    });
    window.addEventListener("pagehide", function () {
      hiddenAtTs = Date.now();
      if (activeScene && activeScene.forceSave) activeScene.forceSave();
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) checkResumeCatchup();
    });

    // Refresh local Blood Moon status every minute
    setInterval(function () {
      var next = isBloodMoonHour();
      if (next !== life.flags.blood_moon) {
        life.flags.blood_moon = next;
        if (activeScene && activeScene.onLifeUpdate) activeScene.onLifeUpdate(life);
      }
    }, 60000);

    requestAnimationFrame(frameLoop);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }
  }

  window.LiveIdle = {
    registerScene: function (def) {
      if (!def || def.id !== "desk_dungeon") return;
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { bootScene(def); });
      } else {
        bootScene(def);
      }
    }
  };
})();
