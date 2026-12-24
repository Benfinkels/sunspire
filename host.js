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
  var CODE_PREFIX_Z = "SUNSPIRE2:";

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

  function isSolarNoonHour() {
    var hr = new Date().getHours();
    return hr >= 11 && hr < 14;
  }

  function isGoldenHour() {
    var hr = new Date().getHours();
    return hr >= 17 && hr < 20;
  }

  function isWeekendDay() {
    var d = new Date().getDay();
    return d === 0 || d === 6;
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
      solar_noon: isSolarNoonHour(),
      golden_hour: isGoldenHour(),
      weekend_raid: isWeekendDay(),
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

  function bytesToB64Url(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function b64UrlToBytes(str) {
    var b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function encodeSaveCode(obj) {
    var json = JSON.stringify(obj);
    var bytes = new TextEncoder().encode(json);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return CODE_PREFIX + btoa(bin);
  }

  function compressSaveCode(obj) {
    var rawBytes = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream !== "function") {
      return Promise.resolve(encodeSaveCode(obj));
    }
    var cs = new CompressionStream("deflate-raw");
    var w = cs.writable.getWriter();
    w.write(rawBytes);
    w.close();
    return new Response(cs.readable).arrayBuffer().then(function (buf) {
      return CODE_PREFIX_Z + bytesToB64Url(new Uint8Array(buf));
    });
  }

  function validateSaveObj(obj) {
    if (!obj || obj.v !== 3 || !obj.gear || !obj.gear.weapon) {
      throw new Error("Not a valid Sunspire save payload");
    }
    return obj;
  }

  function decodeSaveCode(code) {
    var trimmed = String(code || "").trim();
    if (trimmed.indexOf(CODE_PREFIX) !== 0) {
      throw new Error("Save code must start with " + CODE_PREFIX + " or " + CODE_PREFIX_Z);
    }
    var bin = atob(trimmed.slice(CODE_PREFIX.length));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return validateSaveObj(JSON.parse(new TextDecoder().decode(bytes)));
  }

  function decodeSaveCodeAsync(code) {
    var trimmed = String(code || "").trim();
    if (trimmed.indexOf(CODE_PREFIX_Z) === 0) {
      if (typeof DecompressionStream !== "function") {
        return Promise.reject(new Error("Browser does not support compressed save codes"));
      }
      try {
        var bytes = b64UrlToBytes(trimmed.slice(CODE_PREFIX_Z.length));
        var ds = new DecompressionStream("deflate-raw");
        var w = ds.writable.getWriter();
        w.write(bytes);
        w.close();
        return new Response(ds.readable).text().then(function (txt) {
          return validateSaveObj(JSON.parse(txt));
        });
      } catch (err) {
        return Promise.reject(err);
      }
    }
    try {
      return Promise.resolve(decodeSaveCode(trimmed));
    } catch (err) {
      return Promise.reject(err);
    }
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
    var qrWrap = document.getElementById("tmQrWrap");
    var qrCanvas = document.getElementById("tmQrCanvas");
    var showQrBtn = document.getElementById("tmShowQr");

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
      if (qrWrap) qrWrap.classList.add("hidden");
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

    if (showQrBtn && qrWrap && qrCanvas) {
      showQrBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (activeScene && activeScene.forceSave) activeScene.forceSave();
        var saved = readLocalSave();
        if (!saved) {
          setStatus(saveMsg, "No save found yet.", true);
          return;
        }
        var baseUrl = (window.location.origin && window.location.origin !== "null")
          ? (window.location.origin + window.location.pathname)
          : "https://benfinkels.github.io/sunspire/";
        compressSaveCode(saved).then(function (code) {
          saveBox.value = code;
          var qrPayload = baseUrl + "#save=" + encodeURIComponent(code);
          if (qrPayload.length <= 2900) return { payload: qrPayload, trimmed: false };
          // Endgame fallback: omit verbose bestiary foe names so QR stays a scannable URL
          var lean = JSON.parse(JSON.stringify(saved));
          if (lean.bestiary) lean.bestiary.enemies = {};
          return compressSaveCode(lean).then(function (leanCode) {
            return { payload: baseUrl + "#save=" + encodeURIComponent(leanCode), trimmed: true };
          });
        }).then(function (res) {
          if (res.payload.length > 2900) {
            qrWrap.classList.add("hidden");
            setStatus(saveMsg, "Save is too large for a QR code — use COPY SAVE CODE instead.", true);
            return;
          }
          window.SUNSPIRE_QR.renderToCanvas(qrCanvas, res.payload, 260);
          qrWrap.classList.remove("hidden");
          setStatus(saveMsg, res.trimmed
            ? "QR ready! Scan with iPhone Camera (monster kill counts omitted for QR size; use Copy Save Code for full bestiary)."
            : "QR ready! Scan with your iPhone Camera to transfer this run.");
        }).catch(function (err) {
          setStatus(saveMsg, "QR error: " + err.message, true);
        });
      });
    }

    document.getElementById("tmLoadSave").addEventListener("click", function (e) {
      e.stopPropagation();
      decodeSaveCodeAsync(saveBox.value).then(function (parsed) {
        parsed.lastSaveTs = Date.now();
        writeLocalSave(parsed);
        setStatus(saveMsg, "Save loaded! Reloading Sunspire...");
        setTimeout(function () { window.location.reload(); }, 450);
      }).catch(function (err) {
        setStatus(saveMsg, "Invalid save code: " + err.message, true);
      });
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

    // Inject native-styled utility buttons into Sunspire's top banner once the scene builds its DOM
    var banner = stageEl.querySelector(".dd-banner");
    if (banner && !banner.querySelector(".dd-menu-btn")) {
      var tools = document.createElement("div");
      tools.className = "dd-top-tools";

      var spdBtn = document.createElement("button");
      spdBtn.className = "dd-menu-btn dd-spd-btn";
      spdBtn.type = "button";
      spdBtn.title = "Toggle Combat Speed (1x / 2x)";
      spdBtn.setAttribute("aria-label", "Combat Speed");
      var initSpd = (activeScene && activeScene.getSpeed) ? activeScene.getSpeed() : 1;
      spdBtn.textContent = initSpd + "x";
      if (initSpd === 2) spdBtn.classList.add("active");
      spdBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.SUNSPIRE_SFX) window.SUNSPIRE_SFX.play("click");
        var nextSpd = (activeScene && activeScene.toggleSpeed) ? activeScene.toggleSpeed() : 1;
        spdBtn.textContent = nextSpd + "x";
        spdBtn.classList.toggle("active", nextSpd === 2);
      });
      tools.appendChild(spdBtn);

      var dpsBtn = document.createElement("button");
      dpsBtn.className = "dd-menu-btn dd-dps-btn";
      dpsBtn.type = "button";
      dpsBtn.title = "Toggle Live DPS & Synergy Breakdown";
      dpsBtn.setAttribute("aria-label", "DPS Meter");
      dpsBtn.textContent = "📊";
      dpsBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.SUNSPIRE_SFX) window.SUNSPIRE_SFX.play("click");
        var open = (activeScene && activeScene.toggleDps) ? activeScene.toggleDps() : false;
        dpsBtn.classList.toggle("active", !!open);
      });
      tools.appendChild(dpsBtn);

      var sfxBtn = document.createElement("button");
      sfxBtn.className = "dd-menu-btn dd-sfx-btn";
      sfxBtn.type = "button";
      sfxBtn.title = "Toggle Sound Effects";
      sfxBtn.setAttribute("aria-label", "Sound Effects");
      function syncSfxBtn() {
        var m = window.SUNSPIRE_SFX ? window.SUNSPIRE_SFX.isMuted() : true;
        sfxBtn.textContent = m ? "🔇" : "🔊";
        sfxBtn.classList.toggle("muted", m);
      }
      syncSfxBtn();
      sfxBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.SUNSPIRE_SFX) window.SUNSPIRE_SFX.toggleMute();
        syncSfxBtn();
      });
      tools.appendChild(sfxBtn);

      var btn = document.createElement("button");
      btn.className = "dd-menu-btn";
      btn.type = "button";
      btn.title = "Playtest Feedback & Save Transfer";
      btn.setAttribute("aria-label", "Menu");
      btn.textContent = "⚙";
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.SUNSPIRE_SFX) window.SUNSPIRE_SFX.play("click");
        openModal("feedback");
      });
      tools.appendChild(btn);

      banner.appendChild(tools);
    }

    // Auto-open Save Transfer modal if launched via a scanned QR #save=SUNSPIRE1:... or SUNSPIRE2:... link
    if (window.location.hash && window.location.hash.indexOf("#save=") === 0) {
      try {
        var incoming = decodeURIComponent(window.location.hash.slice(6));
        if (incoming.indexOf(CODE_PREFIX) === 0 || incoming.indexOf(CODE_PREFIX_Z) === 0) {
          decodeSaveCodeAsync(incoming).then(function () {
            saveBox.value = incoming;
            openModal("save");
            setStatus(saveMsg, "QR save detected! Tap LOAD SAVE CODE below to import.");
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, "", window.location.pathname + window.location.search);
            }
          }).catch(function () {});
        }
      } catch (e) {}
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

    // Refresh local time-of-day & weekend runes every minute
    setInterval(function () {
      var bm = isBloodMoonHour();
      var sn = isSolarNoonHour();
      var gh = isGoldenHour();
      var wk = isWeekendDay();
      if (bm !== life.flags.blood_moon || sn !== life.flags.solar_noon || gh !== life.flags.golden_hour || wk !== life.flags.weekend_raid) {
        life.flags.blood_moon = bm;
        life.flags.solar_noon = sn;
        life.flags.golden_hour = gh;
        life.flags.weekend_raid = wk;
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
