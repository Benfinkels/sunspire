/* Standalone Sunspire Host (replaces Shield Deck LiveIdle with zero backend)
   - Fixed 960x540 logical stage scaled cleanly to any Windows corner window or iPhone screen.
   - LocalStorage persistence + automatic offline Expedition Chest catch-up on app/tab resume.
   - Copy/Paste Save Code transfer (Windows <-> iPhone) + one-tap Playtest Feedback snapshot. */
(function () {
  "use strict";

  var LOGICAL_W = 960;
  var LOGICAL_H = 540;
  var APP_VERSION = "0.2.0";
  var SAVE_KEY = "sunspire_save_v3";
  var WX_KEY = "sunspire_weather_v1";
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
      weather_temp_f: 65,
      weather_wind_mph: 4,
      weather_cond: "CLEAR",
      sheldon_awake: false
    },
    realms: [],
    profile: { starforge_era: 0, bosses_slain: 0, warp_relics: 0, dungeon_best_floor: 1 }
  };

  function classifyWeather(code, tempF, windMph) {
    var c = Number(code || 0);
    var t = Number(tempF == null ? 65 : tempF);
    var w = Number(windMph || 0);
    if ((c >= 71 && c <= 86) || t <= 32) return "frost";
    if ((c >= 51 && c <= 69) || (c >= 80 && c <= 99)) return "storm";
    if (t >= 82) return "heat";
    if (w >= 14) return "wind";
    return "clear";
  }

  function applyWeatherState(mod, tempF, windMph, cond, persistCache) {
    life.flags.weather_mod = mod || "clear";
    if (tempF != null) life.flags.weather_temp_f = Math.round(tempF);
    if (windMph != null) life.flags.weather_wind_mph = Math.round(windMph);
    if (cond) life.flags.weather_cond = cond;
    if (persistCache) {
      try {
        localStorage.setItem(WX_KEY, JSON.stringify({
          mod: life.flags.weather_mod,
          tempF: life.flags.weather_temp_f,
          windMph: life.flags.weather_wind_mph,
          cond: life.flags.weather_cond,
          ts: Date.now()
        }));
      } catch (e) {}
    }
    if (activeScene && activeScene.onLifeUpdate) activeScene.onLifeUpdate(life);
  }

  function loadCachedWeather() {
    try {
      var raw = localStorage.getItem(WX_KEY);
      if (!raw) return;
      var w = JSON.parse(raw);
      if (w && w.mod) applyWeatherState(w.mod, w.tempF, w.windMph, w.cond, false);
    } catch (e) {}
  }

  function fetchOpenMeteo(lat, lon) {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(lat.toFixed(3)) +
      "&longitude=" + encodeURIComponent(lon.toFixed(3)) +
      "&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph";
    return fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      var cur = (d && d.current) || {};
      var mod = classifyWeather(cur.weather_code, cur.temperature_2m, cur.wind_speed_10m);
      applyWeatherState(mod, cur.temperature_2m, cur.wind_speed_10m, mod.toUpperCase(), true);
      return { mod: mod, tempF: cur.temperature_2m, windMph: cur.wind_speed_10m };
    });
  }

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

    // Inject standalone Playtest/Save/Weather gear button into Sunspire's top tools strip
    var tools = stageEl.querySelector(".dd-top-tools");
    var banner = stageEl.querySelector(".dd-banner");
    var hostContainer = tools || banner;
    if (hostContainer && !hostContainer.querySelector(".dd-gear-btn")) {
      var btn = document.createElement("button");
      btn.className = "dd-menu-btn dd-gear-btn";
      btn.type = "button";
      btn.title = "Playtest Feedback, Weather & Save Transfer";
      btn.setAttribute("aria-label", "Menu");
      btn.textContent = "⚙";
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.SUNSPIRE_SFX) window.SUNSPIRE_SFX.play("click");
        openModal("feedback");
      });
      hostContainer.appendChild(btn);
    }

    // Wire Weather tab controls (Live Local Open-Meteo or Manual Forecast)
    var wxMeta = document.getElementById("tmWeatherMeta");
    var wxMsg = document.getElementById("tmWeatherMsg");
    var geoBtn = document.getElementById("tmGeoWeather");
    function refreshWxMeta() {
      if (!wxMeta) return;
      var wMod = life.flags.weather_mod || "clear";
      var wInfo = (window.SUNSPIRE_DATA && window.SUNSPIRE_DATA.WEATHER_MODS && window.SUNSPIRE_DATA.WEATHER_MODS[wMod]) || { ico: "☀", name: "CLEAR SKIES", short: "+10% Gold & XP" };
      wxMeta.innerHTML = "<b>" + wInfo.ico + " " + wInfo.name + "</b> · " + Math.round(life.flags.weather_temp_f || 65) + "°F · " + Math.round(life.flags.weather_wind_mph || 0) + " mph<br>" + escapeHtml(wInfo.short);
    }
    refreshWxMeta();
    if (geoBtn) {
      geoBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!navigator.geolocation) {
          setStatus(wxMsg, "Geolocation unavailable — pick a weather preset below.", true);
          return;
        }
        setStatus(wxMsg, "Checking local weather via Open-Meteo...");
        navigator.geolocation.getCurrentPosition(function (pos) {
          fetchOpenMeteo(pos.coords.latitude, pos.coords.longitude).then(function (res) {
            refreshWxMeta();
            setStatus(wxMsg, "Synced! Active weather: " + res.mod.toUpperCase() + " (" + Math.round(res.tempF) + "°F)");
          }).catch(function () {
            setStatus(wxMsg, "Weather lookup failed — pick a preset below.", true);
          });
        }, function () {
          setStatus(wxMsg, "Location permission denied — pick a weather preset below.", true);
        }, { timeout: 8000 });
      });
    }
    var wxPicks = modal.querySelectorAll("[data-wxpick]");
    for (var wp = 0; wp < wxPicks.length; wp++) {
      (function (wb) {
        wb.addEventListener("click", function (e) {
          e.stopPropagation();
          var m = wb.getAttribute("data-wxpick");
          var sampleTemp = m === "heat" ? 91 : (m === "frost" ? 26 : (m === "storm" ? 54 : 68));
          var sampleWind = m === "wind" ? 22 : 6;
          applyWeatherState(m, sampleTemp, sampleWind, m.toUpperCase(), true);
          refreshWxMeta();
          setStatus(wxMsg, "Weather set to " + m.toUpperCase() + "!");
        });
      })(wxPicks[wp]);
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
    loadCachedWeather();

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
