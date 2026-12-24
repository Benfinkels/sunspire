/* Scene 05: SUNSPIRE — Endless High-Fantasy Tactical Crawler (Standalone)
   - Original high-fantasy world (crimson & burnished-gold spires, ancient stone halls, endless Ascension).
   - "Let It Cook" strategy loop: Boss Gatekeepers with counterable traits + Safe Auto-Farm + 1-line Battle Report.
   - Choice-driven 4-Slot Trait Gear + 6-Slot Loot Satchel + Shard Tempering (no blind auto-equip!).
   - 2-Slot Pickable Guild Companions (Lyra, Borin, Sylva, Vex) + live Elemental/Role Synergies.
   - Painted parallax vistas + illustrated transparent Hero cutouts + Diablo-style Stone & Gold UI. */
(function () {
  "use strict";
  if (!window.LiveIdle || !window.SUNSPIRE_DATA) return;

  var D = window.SUNSPIRE_DATA;
  var host = null;
  var hudEl = null;
  var drawerEl = null;
  var tipEl = null;
  var gateEl = null;
  var scoutEl = null;
  var crossEl = null;
  var dpsEl = null;
  var dpsOpen = false;
  var dpsEvents = [];
  var codexAct = 1;
  var scoutOpen = false;
  var drawerTab = "armory";
  var drawerOpen = false;
  var realmAct = 1;
  var unseenLoot = 0;
  var selGear = { kind: "eq", key: "weapon" };
  var activeTipId = null;
  var loaded = false;
  var saveAccum = 0;
  var hudTick = 0;

  // Bounded image asset cache (max 42 textures so Tegra K1 never leaks RAM across 50 Biomes!)
  var imgCache = {};
  var imgOrder = [];
  function getImg(url) {
    if (!url) return null;
    if (!imgCache[url]) {
      if (imgOrder.length >= 48) {
        var oldUrl = imgOrder.shift();
        if (oldUrl && oldUrl.indexOf("hero_") === -1 && oldUrl.indexOf("comp_") === -1 && oldUrl.indexOf("mounts/") === -1 && oldUrl.indexOf("transmog/") === -1) delete imgCache[oldUrl];
      }
      var im = new Image();
      var rec = { img: im, ok: false };
      im.onload = function () { rec.ok = im.naturalWidth > 0; };
      im.onerror = function () { rec.ok = false; };
      im.src = url;
      imgCache[url] = rec;
      imgOrder.push(url);
    }
    return imgCache[url].ok ? imgCache[url].img : null;
  }

  function defaultItem(slot, name, pwr, rarity, traitId, setId) {
    return {
      uid: slot + "_" + Math.random().toString(36).slice(2, 7),
      slot: slot, name: name, pwr: pwr, rarity: rarity, trait: traitId,
      temper: 0, setId: setId || null
    };
  }

  var dd = {
    v: 3,
    depth: 1,
    maxDepth: 1,
    stage: 1,
    ascension: 0,
    farmingGate: false,
    lastWipeHint: "",
    lastWipeBoss: "",
    gold: 120,
    shards: 25,
    xp: 0,
    lvl: 1,
    bosses: 0,
    heroClass: "sunblade",
    companions: ["dawnpriestess", "ironwright"],
    autoCast: true,
    stance: "fury",
    activeBoon: null,
    eliteNext: false,
    collection: { mounts: [], transmogs: [] },
    equippedMount: null,
    equippedTransmog: null,
    gear: {
      weapon: defaultItem("weapon", "Gilded Sunblade", 14, 1, "cleave"),
      armor: defaultItem("armor", "Crimson Brigandine", 18, 1, "aegis_ward"),
      trinket: defaultItem("trinket", "Amber Filigree", 10, 1, "chrono_shard"),
      banner: defaultItem("banner", "Sunspire Standard", 10, 1, "valor_std")
    },
    satchel: [],
    combatSpeed: 1,
    loadouts: [null, null, null],
    bestiary: { bosses: {}, enemies: {} },
    bounties: { day: "", list: [] },
    legacyRelic: null,
    lastSaveTs: Date.now()
  };

  function sfx(kind, param) {
    if (window.SUNSPIRE_SFX) window.SUNSPIRE_SFX.play(kind, param);
  }

  function todayKey() {
    var d = new Date();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
  }

  var BOUNTY_POOL = [
    { id: "kills", label: "Slay 25 Spire Foes", goal: 25, goldMult: 14, shards: 6 },
    { id: "bosses", label: "Slay 2 Gatekeeper Bosses", goal: 2, goldMult: 22, shards: 12 },
    { id: "synergies", label: "Trigger 6 Combat Synergies", goal: 6, goldMult: 18, shards: 10 },
    { id: "ults", label: "Unleash 4 Hero Ultimates", goal: 4, goldMult: 16, shards: 8 },
    { id: "forge", label: "Temper or Reforge 2 Gear", goal: 2, goldMult: 15, shards: 8 },
    { id: "elite", label: "Clear 1 Elite Gauntlet Boss", goal: 1, goldMult: 28, shards: 15 }
  ];

  function ensureBounties() {
    var key = todayKey();
    if (dd.bounties && dd.bounties.day === key && Array.isArray(dd.bounties.list) && dd.bounties.list.length === 3) {
      return dd.bounties;
    }
    var hash = 0;
    for (var i = 0; i < key.length; i++) hash = ((hash * 31) + key.charCodeAt(i)) >>> 0;
    var pool = BOUNTY_POOL.slice();
    var picked = [];
    for (var k = 0; k < 3 && pool.length; k++) {
      var idx = (hash + k * 7) % pool.length;
      var tpl = pool.splice(idx, 1)[0];
      picked.push({
        id: tpl.id,
        label: tpl.label,
        goal: tpl.goal,
        prog: 0,
        gold: Math.round((80 + dd.depth * 24) * (tpl.goldMult / 14)),
        shards: tpl.shards,
        claimed: false
      });
    }
    dd.bounties = { day: key, list: picked };
    return dd.bounties;
  }

  function trackBounty(kind, amt) {
    var b = ensureBounties();
    var changed = false;
    for (var i = 0; i < b.list.length; i++) {
      var item = b.list[i];
      if (item.id === kind && !item.claimed && item.prog < item.goal) {
        item.prog = Math.min(item.goal, item.prog + (amt || 1));
        changed = true;
      }
    }
    if (changed && drawerOpen && drawerTab === "codex") renderDrawer();
  }

  function unclaimedBounties() {
    var b = ensureBounties();
    var c = 0;
    for (var i = 0; i < b.list.length; i++) {
      if (!b.list[i].claimed && b.list[i].prog >= b.list[i].goal) c++;
    }
    return c;
  }

  function recordBestiaryKill(dead) {
    if (!dead || !dead.name) return;
    if (!dd.bestiary || typeof dd.bestiary !== "object") dd.bestiary = { bosses: {}, enemies: {} };
    if (!dd.bestiary.bosses) dd.bestiary.bosses = {};
    if (!dd.bestiary.enemies) dd.bestiary.enemies = {};
    var bucket = dead.boss ? dd.bestiary.bosses : dd.bestiary.enemies;
    bucket[dead.name] = (bucket[dead.name] || 0) + 1;
  }

  function completedBestiaryActs() {
    var bosses = (dd.bestiary && dd.bestiary.bosses) || {};
    var byAct = {};
    for (var i = 0; i < D.BIOMES.length; i++) {
      var bm = D.BIOMES[i];
      var a = bm.act || 1;
      if (!byAct[a]) byAct[a] = { total: 0, slain: 0 };
      byAct[a].total++;
      if (bm.boss && bosses[bm.boss.name] > 0) byAct[a].slain++;
    }
    var done = 0;
    var ks = Object.keys(byAct);
    for (var k = 0; k < ks.length; k++) {
      if (byAct[ks[k]].total > 0 && byAct[ks[k]].slain >= byAct[ks[k]].total) done++;
    }
    return done;
  }

  function recordDps(src, dmg) {
    if (!dmg || dmg <= 0) return;
    var now = Date.now();
    dpsEvents.push({ t: now, src: src || "hero", dmg: dmg });
    if (dpsEvents.length > 420) dpsEvents.splice(0, dpsEvents.length - 360);
  }

  function renderDpsPanel() {
    if (!dpsEl || !dpsOpen) return;
    var now = Date.now();
    var cutoff = now - 15000;
    while (dpsEvents.length && dpsEvents[0].t < cutoff) dpsEvents.shift();
    var sums = { hero: 0, comp: 0, synergy: 0, set: 0 };
    var minT = now;
    for (var i = 0; i < dpsEvents.length; i++) {
      var ev = dpsEvents[i];
      sums[ev.src] = (sums[ev.src] || 0) + ev.dmg;
      if (ev.t < minT) minT = ev.t;
    }
    var spanSec = Math.max(1, (now - minT) / 1000);
    var total = sums.hero + sums.comp + sums.synergy + sums.set;
    var rows = [
      { key: "hero", label: "HERO", col: "#f5d07a" },
      { key: "comp", label: "PARTY", col: "#38bdf8" },
      { key: "synergy", label: "SYNERGY", col: "#c084fc" },
      { key: "set", label: "SETS", col: "#34d399" }
    ];
    if (!dpsEl.firstChild) {
      var html =
        '<div class="dd-dps-head">' +
          '<span class="dd-dps-total">⚔ 0 DPS</span>' +
          '<button class="dd-dps-rst" data-dps="reset" title="Reset DPS Meter">↺</button>' +
        '</div>';
      for (var r0 = 0; r0 < rows.length; r0++) {
        var rw0 = rows[r0];
        html +=
          '<div class="dd-dps-row" data-dps-row="' + rw0.key + '">' +
            '<span class="dd-dps-lbl">' + rw0.label + '</span>' +
            '<div class="dd-dps-bar"><div class="dd-dps-fill" style="width:0%;background:' + rw0.col + '"></div></div>' +
            '<span class="dd-dps-val">0 (0%)</span>' +
          '</div>';
      }
      dpsEl.innerHTML = html;
      var rst = dpsEl.querySelector("[data-dps='reset']");
      if (rst) {
        rst.addEventListener("click", function (e) {
          e.stopPropagation();
          dpsEvents = [];
          renderDpsPanel();
        });
      }
    }
    var totEl = dpsEl.querySelector(".dd-dps-total");
    if (totEl) totEl.textContent = "⚔ " + fmtNum(total / spanSec) + " DPS";
    for (var r = 0; r < rows.length; r++) {
      var rw = rows[r];
      var val = sums[rw.key] || 0;
      var pct = total > 0 ? Math.round((val / total) * 100) : 0;
      var rowEl = dpsEl.querySelector("[data-dps-row='" + rw.key + "']");
      if (!rowEl) continue;
      rowEl.querySelector(".dd-dps-fill").style.width = pct + "%";
      rowEl.querySelector(".dd-dps-val").textContent = fmtNum(val / spanSec) + " (" + pct + "%)";
    }
  }

  var hero = {
    x: 288, y: 446, hp: 160, maxHp: 160, barrier: 0, atkCd: 0,
    swingT: 0, swingDur: 0.28, hurtT: 0,
    dashX: 0, dashY: 0, combo: 0, ult: 0, hitCount: 0, hitsTaken: 0,
    finisherCount: 0, astralCharges: 0
  };
  var compCds = [1.5, 2.2];
  var compAnim = [0, 0];
  var enemies = [];
  var beams = [];
  var fx = [];
  var projs = [];
  var sparks = [];
  var dust = [];
  var pops = [];
  var particles = [];
  var shakeT = 0;
  var shakeMag = 0;
  var hitStopT = 0;
  var bossIntroT = 0;
  var wavePauseT = 0;
  var stageTrans = null;
  var crossroads = null;
  var lastBiomeId = null;
  var biomeTrans = null;
  var sunfireCd = 0;
  var orbitalCd = 0;

  // Pre-baked offscreen glow & feathered beam sprites (zero per-frame shadowBlur for locked 30fps on Tegra K1)
  var sprGold = null, sprFire = null, sprEmerald = null, sprVoid = null, sprBlood = null, sprBeam = null, sprLootShaft = null;
  function makeGlow(size, inner, mid, outer) {
    var cv = document.createElement("canvas");
    cv.width = size; cv.height = size;
    var g = cv.getContext("2d");
    var r = size * 0.5;
    var gr = g.createRadialGradient(r, r, 1, r, r, r);
    gr.addColorStop(0, inner);
    gr.addColorStop(0.45, mid);
    gr.addColorStop(1, outer);
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size);
    return cv;
  }

  function makeBeamSprite(w, h, edgeCol, midCol, coreCol) {
    var cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    var g = cv.getContext("2d");
    var hg = g.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, edgeCol);
    hg.addColorStop(0.28, midCol);
    hg.addColorStop(0.5, coreCol);
    hg.addColorStop(0.72, midCol);
    hg.addColorStop(1, edgeCol);
    g.fillStyle = hg;
    g.fillRect(0, 0, w, h);
    // Soft top & bottom fade so there are zero hard horizontal bar edges
    g.globalCompositeOperation = "destination-in";
    var vg = g.createLinearGradient(0, 0, 0, h);
    vg.addColorStop(0, "rgba(255,255,255,0)");
    vg.addColorStop(0.18, "rgba(255,255,255,1)");
    vg.addColorStop(0.88, "rgba(255,255,255,1)");
    vg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    return cv;
  }

  function drawCrescentBlade(ctx, cx, cy, r, aStart, aEnd, col, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r, aStart, aEnd, false);
    ctx.arc(cx - r * 0.22, cy, r * 0.88, aEnd, aStart, true);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,251,235,0.85)";
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.96, aStart + 0.14, aEnd - 0.10, false);
    ctx.arc(cx - r * 0.13, cy, r * 0.90, aEnd - 0.10, aStart + 0.14, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function initSprites() {
    sprGold = makeGlow(120, "rgba(253,224,71,0.52)", "rgba(212,175,55,0.18)", "rgba(212,175,55,0)");
    sprFire = makeGlow(110, "rgba(255,150,45,0.68)", "rgba(239,68,68,0.24)", "rgba(239,68,68,0)");
    sprEmerald = makeGlow(100, "rgba(52,211,153,0.55)", "rgba(16,185,129,0.18)", "rgba(16,185,129,0)");
    sprVoid = makeGlow(96, "rgba(192,132,252,0.62)", "rgba(147,51,234,0.22)", "rgba(147,51,234,0)");
    sprBlood = makeGlow(150, "rgba(244,63,94,0.45)", "rgba(185,28,28,0.16)", "rgba(185,28,28,0)");
    sprBeam = makeBeamSprite(84, 320, "rgba(52,211,153,0)", "rgba(52,211,153,0.34)", "rgba(254,249,195,0.92)");
    sprLootShaft = makeBeamSprite(44, 200, "rgba(253,224,71,0)", "rgba(253,224,71,0.22)", "rgba(255,251,235,0.65)");
    particles = [];
    for (var i = 0; i < 16; i++) {
      particles.push({
        x: Math.random(), y: Math.random(),
        vy: 0.015 + Math.random() * 0.028,
        vx: -0.010 - Math.random() * 0.018,
        s: 1.8 + Math.random() * 2.6,
        ph: Math.random() * 6.28
      });
    }
    // Pre-warm flagship art + collectible mounts & transmogs for instant physical armor swaps
    for (var b = 0; b < 2; b++) getImg(D.BIOMES[b].bg);
    for (var h = 0; h < D.HERO_CLASSES.length; h++) getImg(D.HERO_CLASSES[h].sprite);
    for (var c = 0; c < D.COMPANIONS.length; c++) getImg(D.COMPANIONS[c].sprite);
    for (var mt0 = 0; mt0 < (D.MOUNTS || []).length; mt0++) getImg(D.MOUNTS[mt0].sprite);
    for (var tm0 = 0; tm0 < (D.TRANSMOGS || []).length; tm0++) getImg(D.TRANSMOGS[tm0].sprite);
    if (D.ENEMY_SPRITES) {
      var eks = Object.keys(D.ENEMY_SPRITES);
      for (var ek = 0; ek < eks.length; ek++) getImg(D.ENEMY_SPRITES[eks[ek]]);
    }
  }

  function itemIconHtml(it, rarCol) {
    if (!it || !it.trait) return slotIconSvg(it ? it.slot : "weapon", rarCol);
    var url = "assets/dungeon/icons/" + it.trait + ".webp";
    return '<img class="dd-trait-icon" src="' + url + '" alt="" />';
  }

  function slotIconSvg(slot, col) {
    col = col || "#fde68a";
    if (slot === "weapon") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 4l-9 9"/><path d="M14 4h5v5"/><path d="M7 13l4 4"/><path d="M4 20l5-5"/></svg>';
    }
    if (slot === "armor") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M12 7v10"/></svg>';
    }
    if (slot === "trinket") {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 19 9 12 22 5 9 12 2"/><path d="M5 9h14"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3v18"/><path d="M6 4h12l-2.5 4.5L18 13H6"/></svg>';
  }

  function addShake(mag, dur) {
    // Cozy idle mode: gentle micro-shake capped at 1.8px on heavy impacts only
    var gentle = Math.min(1.8, mag * 0.30);
    if (gentle < 0.7) return;
    if (gentle >= shakeMag || shakeT <= 0) {
      shakeMag = gentle;
      shakeT = Math.max(shakeT, Math.min(0.22, dur));
    }
  }

  function spawnSparks(x, y, col, count, dirX) {
    var calmCnt = Math.max(1, Math.round(count * 0.42));
    for (var i = 0; i < calmCnt; i++) {
      if (sparks.length >= 22) sparks.shift();
      var ang = (dirX || 0) !== 0
        ? ((dirX > 0 ? -0.9 : 2.2) + (Math.random() - 0.5) * 1.4)
        : (Math.random() * Math.PI * 2);
      var spd = 48 + Math.random() * 95;
      sparks.push({
        x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 65,
        sz: 2 + Math.random() * 3.2, col: col, ttl: 0.28 + Math.random() * 0.32
      });
    }
  }

  function spawnDust(x, y, col, count, dirX) {
    for (var i = 0; i < count; i++) {
      if (dust.length >= 28) dust.shift();
      dust.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 3,
        vx: (dirX || -1) * (18 + Math.random() * 28),
        vy: -(12 + Math.random() * 22),
        r: 3.5 + Math.random() * 4.5,
        col: col || "rgba(214, 196, 170, 0.45)",
        ttl: 0.38 + Math.random() * 0.24,
        maxT: 0.62
      });
    }
  }

  function getSetById(setId) {
    var list = D.ITEM_SETS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === setId) return list[i];
    return null;
  }

  function getActSet(actNum) {
    var list = D.ITEM_SETS || [];
    for (var i = 0; i < list.length; i++) if (list[i].act === actNum) return list[i];
    return list[0] || null;
  }

  function getSetCounts() {
    var counts = {};
    for (var i = 0; i < D.GEAR_SLOTS.length; i++) {
      var it = dd.gear[D.GEAR_SLOTS[i]];
      if (it && it.setId) counts[it.setId] = (counts[it.setId] || 0) + 1;
    }
    return counts;
  }

  function hasSetBonus(setId, pieces) {
    var c = getSetCounts()[setId] || 0;
    return c >= pieces;
  }

  function statusMult() {
    return hasSetBonus("wilds_warden", 2) ? 1.5 : 1.0;
  }

  function fmtNum(n) {
    n = Math.round(n || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 10000) return Math.round(n / 1000) + "K";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return String(n);
  }

  function getStance() {
    var list = D.STANCES || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === dd.stance) return list[i];
    return list[0] || { id: "fury", name: "FURY", ico: "⚔", col: "#ef4444", short: "+35% DMG", atkMult: 1.35, takenMult: 1.25, critAdd: 0.08, compMult: 1.0, ultMult: 1.0, wardMult: 1.0 };
  }

  function getBoonById(id) {
    var list = D.BOONS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function getMountById(id) {
    var list = D.MOUNTS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function getTransmogById(id) {
    var list = D.TRANSMOGS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function unlockMount(mountId) {
    if (!mountId) return false;
    if (!dd.collection) dd.collection = { mounts: [], transmogs: [] };
    if (dd.collection.mounts.indexOf(mountId) === -1) {
      dd.collection.mounts.push(mountId);
      if (!dd.equippedMount) dd.equippedMount = mountId;
      return true;
    }
    return false;
  }

  function unlockTransmog(setId) {
    if (!setId) return false;
    if (!dd.collection) dd.collection = { mounts: [], transmogs: [] };
    if (dd.collection.transmogs.indexOf(setId) === -1) {
      dd.collection.transmogs.push(setId);
      return true;
    }
    return false;
  }

  function activeHeroTransmog() {
    if (dd.equippedTransmog) return getTransmogById(dd.equippedTransmog);
    var counts = getSetCounts();
    var bestId = null, bestCnt = 1;
    var ks = Object.keys(counts);
    for (var i = 0; i < ks.length; i++) {
      if (counts[ks[i]] > bestCnt) { bestCnt = counts[ks[i]]; bestId = ks[i]; }
    }
    return bestId ? getTransmogById(bestId) : null;
  }

  function getBossCounterInfo() {
    var bm = activeBiome();
    var btKey = (bm && bm.boss && bm.boss.trait) || "armored";
    var bt = D.BOSS_TRAITS[btKey] || D.BOSS_TRAITS.armored;
    var ok = false;
    if (bt.counterClasses && bt.counterClasses.indexOf(dd.heroClass) !== -1) ok = true;
    for (var c = 0; c < (bt.counterComps || []).length; c++) if (hasCompanion(bt.counterComps[c])) ok = true;
    for (var t = 0; t < (bt.counterTraits || []).length; t++) if (hasTrait(bt.counterTraits[t])) ok = true;
    return { biome: bm, traitKey: btKey, bt: bt, countered: ok };
  }

  function isTraitBossCounter(traitId) {
    var info = getBossCounterInfo();
    return !!(info.bt.counterTraits && info.bt.counterTraits.indexOf(traitId) !== -1);
  }

  function isCompBossCounter(compId) {
    var info = getBossCounterInfo();
    return !!(info.bt.counterComps && info.bt.counterComps.indexOf(compId) !== -1);
  }

  function isClassBossCounter(clsId) {
    var info = getBossCounterInfo();
    return !!(info.bt.counterClasses && info.bt.counterClasses.indexOf(clsId) !== -1);
  }

  function synBoonMult() {
    return dd.activeBoon === "syn_surge" ? 1.60 : 1.0;
  }

  function wardMult() {
    return (hasSetBonus("deepforge_iron", 2) ? 1.4 : 1.0) * (getStance().wardMult || 1.0);
  }

  function reforgeCost() {
    var base = Math.round(140 + dd.depth * 35);
    return dd.activeBoon === "forge_discount" ? Math.round(base * 0.5) : base;
  }

  function forgeSetCost() {
    var base = Math.round(320 + dd.depth * 75);
    return dd.activeBoon === "forge_discount" ? Math.round(base * 0.5) : base;
  }

  function addSatchelItem(item) {
    if (dd.satchel.length >= 6) {
      var lowIdx = 0;
      for (var s = 1; s < dd.satchel.length; s++) {
        if (dd.satchel[s].pwr < dd.satchel[lowIdx].pwr) lowIdx = s;
      }
      var tossed = dd.satchel.splice(lowIdx, 1)[0];
      dd.shards += Math.max(2, (tossed.rarity || 1) + 1);
    }
    dd.satchel.push(item);
    if (!drawerOpen || drawerTab !== "armory") unseenLoot = Math.min(6, unseenLoot + 1);
  }

  function triggerBiomeTransition(nextBiome) {
    if (!nextBiome) return;
    if (lastBiomeId && lastBiomeId !== nextBiome.id) {
      var prevBg = null;
      for (var i = 0; i < D.BIOMES.length; i++) {
        if (D.BIOMES[i].id === lastBiomeId) { prevBg = D.BIOMES[i].bg; break; }
      }
      var actObj = null;
      for (var a = 0; a < (D.ACTS || []).length; a++) {
        if (D.ACTS[a].id === (nextBiome.act || 1)) { actObj = D.ACTS[a]; break; }
      }
      biomeTrans = {
        t: 1.55, dur: 1.55, prevBg: prevBg,
        name: nextBiome.name,
        actName: actObj ? actObj.name : ("ACT " + (nextBiome.act || 1)),
        accent: nextBiome.palette.accent
      };
    }
    lastBiomeId = nextBiome.id;
  }

  function pushPop(x, y, txt, col, ttl, big) {
    if (!big && pops.length >= 9) return;
    if (pops.length >= 14) pops.shift();
    pops.push({
      x: x, y: y, txt: txt, col: col, ttl: ttl, big: !!big,
      vx: (Math.random() - 0.5) * (big ? 18 : 28),
      vy: big ? -46 : -38
    });
  }

  function drawJaggedBolt(ctx, x1, y1, x2, y2, col, width) {
    var segs = 6;
    ctx.strokeStyle = col;
    ctx.lineWidth = width || 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (var s = 1; s < segs; s++) {
      var f = s / segs;
      ctx.lineTo(x1 + (x2 - x1) * f + (Math.random() - 0.5) * 14, y1 + (y2 - y1) * f + (Math.random() - 0.5) * 18);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = Math.max(1, (width || 3) * 0.42);
    ctx.stroke();
  }

  function activeBiome() {
    var idx = Math.floor((dd.depth - 1) / 5) % D.BIOMES.length;
    return D.BIOMES[idx];
  }

  function getHeroClass(id) {
    for (var i = 0; i < D.HERO_CLASSES.length; i++) if (D.HERO_CLASSES[i].id === id) return D.HERO_CLASSES[i];
    return D.HERO_CLASSES[0];
  }

  function getCompanion(id) {
    for (var i = 0; i < D.COMPANIONS.length; i++) if (D.COMPANIONS[i].id === id) return D.COMPANIONS[i];
    return D.COMPANIONS[0];
  }

  function getTrait(slot, traitId) {
    var list = D.TRAITS[slot] || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === traitId) return list[i];
    return list[0];
  }

  function hasTrait(traitId) {
    for (var i = 0; i < D.GEAR_SLOTS.length; i++) {
      var it = dd.gear[D.GEAR_SLOTS[i]];
      if (it && it.trait === traitId) return true;
    }
    return false;
  }

  function hasCompanion(compId) {
    return dd.companions.indexOf(compId) !== -1;
  }

  function activeSynergies() {
    var out = [];
    var hasChill = dd.heroClass === "grovewarden" || hasCompanion("frostbow") || hasTrait("frostfang");
    var hasBurn = hasCompanion("ironwright") || hasTrait("cinderbrand") || hasTrait("pyro_seal") || hasTrait("ember_mail");
    if (hasChill && hasBurn) out.push(D.SYNERGIES[0]);

    var hasGuard = hasCompanion("dawnpriestess") || hasTrait("aegis_ward") || hasTrait("thorns");
    if (hasGuard && (dd.heroClass === "sunblade" || hasTrait("thorns"))) out.push(D.SYNERGIES[1]);

    var hasCurse = dd.heroClass === "ashen_vow" || hasCompanion("duskhexer") || hasTrait("wither_orb");
    if (hasCurse && (hasTrait("executioner") || dd.heroClass === "ashen_vow")) out.push(D.SYNERGIES[2]);
    return out;
  }

  function itemEffPower(it) {
    if (!it) return 6;
    return Math.round(it.pwr * (1 + (it.temper || 0) * 0.14));
  }

  function heroStats() {
    var cls = getHeroClass(dd.heroClass);
    var stance = getStance();
    var flags = (host && host.getLife().flags) || {};
    var wP = itemEffPower(dd.gear.weapon);
    var aP = itemEffPower(dd.gear.armor);
    var tP = itemEffPower(dd.gear.trinket);
    var bP = itemEffPower(dd.gear.banner);

    var codexAtkMult = 1 + completedBestiaryActs() * 0.02;
    var maxHp = Math.round((130 + dd.lvl * 22 + aP * 4.2 + bP * 1.6) * cls.bonusHp);
    var atk = Math.round((12 + dd.lvl * 3.4 + wP * 1.15 + tP * 0.65 + bP * 0.45) * cls.bonusAtk * (stance.atkMult || 1.0) * codexAtkMult);
    if (hasTrait("bloodforge") && hero.hp < hero.maxHp * 0.5) atk = Math.round(atk * 1.30);
    var crit = Math.min(0.80, 0.12 + cls.bonusCrit + (stance.critAdd || 0) + (flags.coding_overclock ? 0.10 : 0) + (flags.solar_noon ? 0.15 : 0));
    var spd = cls.bonusSpd * (hasTrait("chrono_shard") ? 1.15 : 1.0) * (flags.gpu_overdrive ? 1.15 : 1.0) * (flags.golden_hour ? 1.10 : 1.0);
    var lifesteal = cls.id === "ashen_vow" ? 0.12 : 0.0;
    return { maxHp: maxHp, atk: atk, crit: crit, spd: spd, lifesteal: lifesteal };
  }

  function getHeroAnchor(cw, floorY) {
    return { x: Math.round(cw * 0.30), y: Math.round(floorY + 8), scale: 1.05 };
  }

  function getCompAnchor(cw, floorY, idx) {
    if (idx === 0) return { x: Math.round(cw * 0.175), y: Math.round(floorY - 28), scale: 0.87 };
    return { x: Math.round(cw * 0.115), y: Math.round(floorY + 12), scale: 0.94 };
  }

  function aimProjVel(x1, y1, x2, y2, speed) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    return { vx: (dx / len) * speed, vy: (dy / len) * speed };
  }

  function drawCoverBg(ctx, img, cw, ch, zoom, panX, panY) {
    var iw = Math.max(1, img.naturalWidth);
    var ih = Math.max(1, img.naturalHeight);
    var sc = Math.max(cw / iw, ch / ih) * (zoom || 1.04);
    var dw = iw * sc;
    var dh = ih * sc;
    var dx = (cw - dw) * 0.5 + (panX || 0);
    var dy = (ch - dh) * 0.5 + (panY || 0);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function spawnWave(cw) {
    enemies = [];
    projs = [];
    var sz = host ? host.getSize() : { w: cw || 960, h: 520 };
    var w = cw || sz.w || 960;
    var floorY = (sz.h || 520) - 82;
    var ha = getHeroAnchor(w, floorY);
    hero.x = ha.x; hero.y = ha.y; hero.dashX = 0; hero.dashY = 0;

    var biome = activeBiome();
    var isBossDepth = (dd.depth % 5 === 0);
    var isBoss = isBossDepth && (dd.stage === 3) && !dd.farmingGate;
    var flags = (host && host.getLife().flags) || {};
    var ascMult = Math.pow(2.2, dd.ascension || 0);
    var eliteHp = dd.eliteNext ? 1.50 : 1.0;
    var hpScale = (1 + (dd.depth - 1) * 0.46 + (dd.stage - 1) * 0.15) * ascMult * eliteHp;
    var atkScale = (1 + (dd.depth - 1) * 0.30) * Math.pow(1.75, dd.ascension || 0) * (dd.eliteNext ? 1.18 : 1.0);

    // Dawnward Plate starts every wave with a 30% golden barrier (boosted by Deepforge 2pc)!
    if (hasTrait("aegis_ward")) {
      hero.barrier = Math.max(hero.barrier, Math.round(heroStats().maxHp * 0.30 * wardMult()));
    }
    triggerBiomeTransition(biome);
    stageTrans = { t: 0.68, dur: 0.68 };

    if (isBoss) {
      var bTrait = biome.boss.trait;
      var bHp = Math.round(235 * hpScale * (flags.blood_moon ? 1.2 : 1));
      var bx = Math.round(w * 0.71);
      var by = Math.round(floorY + 6);
      bossIntroT = 1.6;
      addShake(5.0, 0.28);
      enemies.push({
        name: biome.boss.name, boss: true, bossTrait: bTrait, arch: "boss",
        sprite: biome.boss.sprite || (D.ENEMY_SPRITES && D.ENEMY_SPRITES.boss),
        x: bx, y: by, homeX: bx, homeY: by, depthScale: 1.08,
        spawnT: 0.62, spawnDur: 0.62, spawnMode: (bTrait === "arcane" ? "portal" : "stride"),
        hp: bHp, maxHp: bHp,
        atk: Math.round(17 * atkScale), atkCd: 1.45, hurtT: 0, sz: 50,
        chargeT: 0, chargeCd: 4.8, stunT: 0, kbX: 0, lungeX: 0, lungeY: 0,
        guardT: 0, guardCd: 99, burnT: 0, chillT: 0, shredT: 0, curseT: 0, witherT: 0,
        freezeStacks: 0, enraged: false, jumpY: 0, jumpVy: 0, phase: Math.random() * 6.28
      });
    } else {
      bossIntroT = 0;
      var cnt = Math.min(3, 1 + (dd.stage >= 2 ? 1 : 0) + (dd.depth >= 2 ? 1 : 0));
      var archs = ["swarmer", "brute", "cultist"];
      var pickedArchs = [];
      for (var p = 0; p < cnt; p++) pickedArchs.push(archs[(dd.depth + dd.stage + p) % archs.length]);
      // Tactically sort formation: Brutes frontline (slot 0), Swarmers mid/flank, Cultists backline!
      var rankOf = function (a) { return a === "brute" ? 0 : (a === "swarmer" ? 1 : 2); };
      pickedArchs.sort(function (a, b) { return rankOf(a) - rankOf(b); });

      var slots = cnt === 1
        ? [{ x: Math.round(w * 0.68), y: Math.round(floorY + 6), sc: 1.03 }]
        : (cnt === 2
          ? [
              { x: Math.round(w * 0.63), y: Math.round(floorY + 8), sc: 1.02 },
              { x: Math.round(w * 0.76), y: Math.round(floorY - 26), sc: 0.89 }
            ]
          : [
              { x: Math.round(w * 0.61), y: Math.round(floorY + 10), sc: 1.03 },
              { x: Math.round(w * 0.72), y: Math.round(floorY - 30), sc: 0.87 },
              { x: Math.round(w * 0.82), y: Math.round(floorY - 4), sc: 0.94 }
            ]);

      for (var i = 0; i < cnt; i++) {
        var arch = pickedArchs[i];
        var sl = slots[i];
        var eHp = Math.round((arch === "brute" ? 56 : (arch === "cultist" ? 34 : 40)) * hpScale);
        var nm = biome.enemies[arch === "brute" ? 0 : (arch === "swarmer" ? 1 : 2)] || biome.enemies[0];
        var eSpr = (biome.enemySprites && biome.enemySprites[arch]) || (D.ENEMY_SPRITES && D.ENEMY_SPRITES[arch]);
        var sMode = arch === "cultist" ? "portal" : (arch === "swarmer" ? "drop" : "stride");
        enemies.push({
          name: nm, boss: false, arch: arch, sprite: eSpr,
          x: sl.x, y: sl.y, homeX: sl.x, homeY: sl.y, depthScale: sl.sc,
          spawnT: 0.50 + i * 0.11, spawnDur: 0.50, spawnMode: sMode,
          hp: eHp, maxHp: eHp,
          atk: Math.round((arch === "cultist" ? 8.5 : 7) * atkScale),
          atkCd: 1.15 + i * 0.35, hurtT: 0, sz: arch === "brute" ? 30 : (arch === "swarmer" ? 22 : 25),
          chargeT: 0, chargeCd: 99, stunT: 0, kbX: 0, lungeX: 0, lungeY: 0,
          guardT: 0, guardCd: arch === "brute" ? 2.8 : 99,
          burnT: 0, chillT: 0, shredT: 0, curseT: 0, witherT: 0,
          freezeStacks: 0, enraged: false, jumpY: sMode === "drop" ? 135 : 0, jumpVy: 0, phase: Math.random() * 6.28
        });
      }
    }
  }

  function dropLoot(x, y, isBoss) {
    var flags = (host && host.getLife().flags) || {};
    var compass = hasTrait("gilded_compass") ? 0.25 : 0;
    var roll = Math.random() + (isBoss ? 0.55 : 0) + compass + (flags.blood_moon ? 0.16 : 0);
    var rIdx = roll > 1.42 ? 4 : (roll > 1.08 ? 3 : (roll > 0.78 ? 2 : (roll > 0.42 ? 1 : 0)));
    var rar = D.RARITIES[rIdx];

    // Auto-salvage plain IRON drops so satchel stays strictly meaningful choices!
    if (rIdx === 0 && !isBoss) {
      var sg = Math.round(14 * (1 + dd.depth * 0.4));
      var ss = 1 + (hasTrait("gilded_compass") ? 1 : 0);
      dd.gold += sg; dd.shards += ss;
      pushPop(x, y - 34, "+" + sg + "G · +" + ss + " SHARD", "#d4af37", 1.25, false);
      return;
    }

    var slot = D.GEAR_SLOTS[Math.floor(Math.random() * D.GEAR_SLOTS.length)];
    var traitList = D.TRAITS[slot];
    var tr = traitList[Math.floor(Math.random() * traitList.length)];
    var nouns = D.SLOT_NOUNS[slot];
    var name = tr.name.split(" ")[0] + " " + nouns[Math.floor(Math.random() * nouns.length)];
    var ascScale = Math.pow(1.65, dd.ascension || 0);
    var pwr = Math.round((8 + dd.depth * 4.8) * rar.mult * ascScale * (0.94 + Math.random() * 0.16));
    var biome = activeBiome();
    var actSet = getActSet((biome && biome.act) || 1);
    var rolledSetId = (actSet && (isBoss || dd.eliteNext || Math.random() < 0.48)) ? actSet.id : null;
    var item = defaultItem(slot, name, pwr, rIdx, tr.id, rolledSetId);
    if (rolledSetId && unlockTransmog(rolledSetId)) {
      pushPop(x, y - 92, "✦ TRANSMOG UNLOCKED: " + actSet.short + "!", actSet.col, 2.6, true);
    }

    var beamLbl = rar.name + " · " + tr.short + (rolledSetId ? (" · " + actSet.short) : "");
    beams.push({ x: x, y: y, col: rolledSetId ? actSet.col : rar.col, label: beamLbl, ttl: isBoss ? 4.2 : 2.8, tall: rIdx >= 2 || !!rolledSetId });

    addSatchelItem(item);
    sfx("loot", rIdx);
    if (isBoss || rolledSetId) {
      pushPop(x, y - 56, (rolledSetId ? ("✦ " + actSet.short + ": ") : "") + tr.name.toUpperCase(), rolledSetId ? actSet.col : rar.col, 1.9, true);
    }
    if (drawerOpen && drawerTab === "armory") renderDrawer();
  }

  function triggerThermalShatter(en, floorY) {
    var st = heroStats();
    var ey = en.y || floorY;
    var synMult = (hasTrait("synergy_std") ? 1.65 : 1.0) * synBoonMult();
    var burst = st.atk * 2.1 * synMult;
    en.chillT = 0;
    en.burnT = 0;
    sfx("shatter");
    trackBounty("synergies", 1);
    addShake(4.2, 0.18);
    hitStopT = Math.max(hitStopT, 0.045);
    fx.push({ kind: "burst", x: en.x, y: ey - en.sz, col: "#38bdf8", ttl: 0.42 });
    spawnSparks(en.x, ey - en.sz, "#38bdf8", 8, 0);
    spawnSparks(en.x, ey - en.sz, "#ff5733", 8, 0);
    pushPop(en.x, ey - en.sz * 2.3 - 20, "❄🔥 THERMAL SHATTER!", "#38bdf8", 1.5, true);
    for (var i = 0; i < enemies.length; i++) {
      if (Math.abs(enemies[i].x - en.x) < 220) {
        damageEnemy(enemies[i], burst, true, "#38bdf8", floorY, { pierce: true, noSyn: true, src: "synergy" });
      }
    }
    // Wilds Warden (4pc): Thermal Shatter launches 3 Frost-Fire shards!
    if (hasSetBonus("wilds_warden", 4) && enemies.length) {
      pushPop(en.x, ey - en.sz * 2.3 - 42, "✦ WILDS VOLLEY!", "#34d399", 1.25, false);
      for (var ws = 0; ws < 3; ws++) {
        var wt = enemies[ws % enemies.length];
        var wv = aimProjVel(hero.x + 20, hero.y - 48, wt.x, (wt.y || floorY) - 42, 740 + ws * 35);
        spawnProj({
          kind: "arrow", fromEnemy: false, x: hero.x + 20, y: hero.y - 48 + (ws - 1) * 10,
          vx: wv.vx, vy: wv.vy, dmg: st.atk * 0.95, col: ws === 1 ? "#ff5733" : "#38bdf8",
          crit: true, chill: 4.0 * statusMult(), pierce: true, noUlt: true, src: "set", ttl: 1.4
        });
      }
    }
  }

  function damageEnemy(en, dmg, isCrit, col, floorY, opts) {
    opts = opts || {};
    var ey = en.y || floorY;
    var st = heroStats();

    // Boss IRONCLAD armor blocks 72% damage until SHATTERED
    if (en.boss && en.bossTrait === "armored") {
      var counteredArmor = en.shredT > 0 || opts.pierce || hasTrait("siegebreaker");
      if (!counteredArmor) {
        dmg *= 0.28;
      } else if (!en.counterPopped) {
        en.counterPopped = true;
        dmg *= 1.45;
        hitStopT = Math.max(hitStopT, 0.048);
        fx.push({ kind: "burst", x: en.x, y: ey - 55, col: "#fde047", ttl: 0.45 });
        pushPop(en.x, ey - 155, "✦ COUNTERED! ARMOR SHATTERED", "#fde047", 1.8, true);
      }
    }
    if (en.boss && en.bossTrait === "regenerating" && en.witherT > 0 && !en.counterPopped) {
      en.counterPopped = true;
      fx.push({ kind: "burst", x: en.x, y: ey - 55, col: "#34d399", ttl: 0.45 });
      pushPop(en.x, ey - 155, "✦ COUNTERED! HEAL BROKEN", "#34d399", 1.8, true);
    }
    if (en.boss && en.bossTrait === "berserker" && en.chillT > 0 && !en.counterPopped) {
      en.counterPopped = true;
      fx.push({ kind: "burst", x: en.x, y: ey - 55, col: "#38bdf8", ttl: 0.45 });
      pushPop(en.x, ey - 155, "✦ COUNTERED! WRATH CHILLED", "#38bdf8", 1.8, true);
    }
    if (en.stunT > 0) dmg *= 1.35;
    if (en.shredT > 0) dmg *= 1.28;
    if (en.boss && en.curseT > 0 && hasCompanion("duskhexer")) dmg *= 1.30;

    var dpsSrc = opts.src || "hero";
    // Executioner & Soul Execute synergy below 35% HP
    if (en.hp < en.maxHp * 0.35) {
      if (hasTrait("executioner")) dmg *= 1.90;
      if (en.curseT > 0 && !opts.noSyn) {
        var synMult = hasTrait("synergy_std") ? 1.45 : 1.0;
        dmg *= 1.55 * synMult;
        col = "#c084fc";
        trackBounty("synergies", 1);
        dpsSrc = "synergy";
      }
    }

    // Wither Reliquary cuts boss healing on every hero hit
    if (hasTrait("wither_orb")) en.witherT = Math.max(en.witherT || 0, 5.0);

    // Brute Iron Shield guard
    var breaksShield = opts.pierce || hasTrait("siegebreaker");
    if (en.guardT > 0 && !breaksShield) {
      dmg *= 0.50;
      spawnSparks(en.x - en.sz * 0.6, ey - en.sz * 0.9, "#94a3b8", 4, -1);
    } else if (en.guardT > 0 && breaksShield) {
      en.guardT = 0;
      en.stunT = Math.max(en.stunT, 1.4);
      en.shredT = Math.max(en.shredT || 0, 5.0);
      dmg *= 1.35;
      sfx("shatter");
      pushPop(en.x, ey - en.sz * 2.3 - 26, "SHIELD SHATTER!", "#fb923c", 1.35, true);
      spawnSparks(en.x, ey - en.sz, "#fb923c", 9, 1);
      addShake(3.2, 0.16);
      hitStopT = Math.max(hitStopT, 0.045);
    }

    en.hp -= dmg;
    recordDps(dpsSrc, dmg);
    if (!opts.noSfx) sfx(isCrit ? "crit" : "hit");
    en.hurtT = 0.16;
    // Fallen Sovereign (2pc): Hitting Cursed foes grants +10% Lifesteal
    if (en.curseT > 0 && hasSetBonus("fallen_sovereign", 2) && !opts.noSyn) {
      hero.hp = Math.min(hero.maxHp, hero.hp + Math.min(hero.maxHp * 0.08, dmg * 0.10));
    }
    if (!opts.noKb) {
      var kb = (isCrit ? 15 : 7) * (en.boss ? 0.30 : 1.0);
      en.kbX = Math.min(32, (en.kbX || 0) + kb);
    }
    if (!opts.noUlt) {
      var ultGain = (isCrit ? 12 : 7) * (hasTrait("chrono_shard") ? 1.35 : 1.0) * (getStance().ultMult || 1.0);
      hero.ult = Math.min(100, hero.ult + ultGain);
    }

    // Thermal Shatter combo check (Chill + Burn!)
    if (!opts.noSyn && en.hp > 0 && en.chillT > 0 && en.burnT > 0) {
      triggerThermalShatter(en, floorY);
    }

    var hitCol = col || (isCrit ? "#facc15" : "#fff6e5");
    if (!opts.noSparks) spawnSparks(en.x - en.sz * 0.2, ey - en.sz * 0.95, hitCol, isCrit ? 4 : 2, 1);

    pushPop(
      en.x + (Math.random() - 0.5) * 18,
      ey - en.sz * 1.9 - 12,
      (isCrit ? "★ " : "") + fmtNum(dmg),
      hitCol, isCrit ? 0.95 : 0.65, !!isCrit
    );
  }

  function handleKills(cw, floorY) {
    var flags = (host && host.getLife().flags) || {};
    var biome = activeBiome();
    var codexGoldMult = 1 + completedBestiaryActs() * 0.05;
    var lootMult = (flags.blood_moon ? 2 : 1) * (flags.golden_hour ? 1.25 : 1) * codexGoldMult;

    for (var i = enemies.length - 1; i >= 0; i--) {
      if (enemies[i].hp <= 0) {
        var dead = enemies.splice(i, 1)[0];
        recordBestiaryKill(dead);
        trackBounty("kills", 1);
        var dy = dead.y || floorY;
        var g = Math.round((dead.boss ? 110 : 18) * (1 + dd.depth * 0.5) * lootMult);
        var xp = Math.round((dead.boss ? 120 : 22) * (1 + dd.depth * 0.35));
        dd.gold += g; dd.xp += xp;
        if (dead.boss) {
          var bossShards = Math.round((8 + (hasTrait("gilded_compass") ? 2 : 0)) * (dd.eliteNext ? 2 : 1) * (flags.weekend_raid ? 1.5 : 1));
          dd.shards += bossShards;
        }

        // Crimson Oath heal on kill + Reaper Pennant Ult on kill
        if (hasTrait("bloodforge")) hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * 0.12);
        if (hasTrait("harvest_std")) hero.ult = Math.min(100, hero.ult + 18);

        // Wildfire Signet spreads Burn on death!
        if (hasTrait("pyro_seal") && dead.burnT > 0 && enemies.length) {
          fx.push({ kind: "meteor", x: dead.x, y: dy - 12, ttl: 0.38 });
          pushPop(dead.x, dy - 78, "🔥 WILDFIRE SPREAD!", "#ff5733", 1.2, false);
          for (var w = 0; w < enemies.length; w++) enemies[w].burnT = Math.max(enemies[w].burnT || 0, 5.0 * statusMult());
        }
        // Fallen Sovereign (4pc): Cursed kills reset Hero swing CD & erupt in Shadowfire!
        if (dead.curseT > 0 && hasSetBonus("fallen_sovereign", 4)) {
          hero.atkCd = 0;
          sfx("nova");
          fx.push({ kind: "burst", x: dead.x, y: dy - dead.sz, col: "#c084fc", ttl: 0.45 });
          pushPop(dead.x, dy - 94, "☠ SOVEREIGN REAP!", "#c084fc", 1.35, true);
          for (var sr = 0; sr < enemies.length; sr++) {
            if (Math.abs(enemies[sr].x - dead.x) < 220) {
              enemies[sr].curseT = Math.max(enemies[sr].curseT || 0, 5.0);
              damageEnemy(enemies[sr], heroStats().atk * 1.4, true, "#c084fc", floorY, { pierce: true, noSyn: true, src: "set" });
            }
          }
        }

        fx.push({ kind: "burst", x: dead.x, y: dy - dead.sz, col: dead.boss ? "#f5d07a" : biome.palette.accent, ttl: 0.40 });
        spawnSparks(dead.x, dy - dead.sz, dead.boss ? "#fde047" : biome.palette.accent, dead.boss ? 18 : 9, 0);
        if (dead.boss) addShake(6.5, 0.35);

        if (dead.boss || Math.random() < (hasTrait("gilded_compass") ? 0.52 : 0.36)) {
          dropLoot(dead.x, dy, dead.boss);
        }
        if (dead.boss) {
          dd.bosses++;
          sfx("bossKill");
          trackBounty("bosses", 1);
          if (dd.eliteNext) trackBounty("elite", 1);
          dd.farmingGate = false;
          dd.lastWipeHint = "";
          var actM = null;
          var curAct = (biome && biome.act) || 1;
          for (var mi0 = 0; mi0 < (D.MOUNTS || []).length; mi0++) if (D.MOUNTS[mi0].act === curAct) actM = D.MOUNTS[mi0];
          if (actM && (!dd.collection || dd.collection.mounts.indexOf(actM.id) === -1)) {
            var mChance = (curAct === 1 && (!dd.collection || dd.collection.mounts.length === 0)) ? 1.0 : (dd.eliteNext ? 0.55 : 0.35);
            if (Math.random() < mChance && unlockMount(actM.id)) {
              pushPop(cw * 0.5, floorY - 165, "✦ MOUNT COLLECTED: " + actM.name.toUpperCase() + "!", actM.col, 3.6, true);
            }
          }
          dd.eliteNext = false;
          dd.activeBoon = null;
          var boonPool = D.BOONS || [];
          var offerBoon = boonPool[Math.floor(Math.random() * boonPool.length)] || null;
          crossroads = { ttl: 25.0, maxT: 25.0, boon: offerBoon };
          renderCrossroads();
          host.emitEvent("boss_slain", 1);
          pushPop(cw * 0.5, floorY - 130, "GATEKEEPER SLAIN!", "#fde047", 2.4, true);
        }

        var needXp = dd.lvl * 85;
        while (dd.xp >= needXp) {
          dd.xp -= needXp; dd.lvl++;
          hero.hp = heroStats().maxHp;
          sfx("levelUp");
          pushPop(hero.x, floorY - 96, "LEVEL UP · LV." + dd.lvl, "#34d399", 2.0, true);
          needXp = dd.lvl * 85;
        }
      }
    }

    if (!enemies.length && wavePauseT <= 0) {
      if (dd.farmingGate) {
        dd.stage = 2;
      } else {
        dd.stage++;
        if (dd.stage > 3) {
          dd.stage = 1;
          dd.depth++;
          if (dd.depth > dd.maxDepth) dd.maxDepth = dd.depth;
          if (dd.depth > D.BIOMES.length * 5) {
            dd.ascension++;
            dd.depth = 1;
            pushPop(cw * 0.5, floorY - 140, "★ ASCENSION TIER " + dd.ascension + " UNLOCKED! ★", "#fde047", 3.2, true);
          }
          host.emitEvent("dungeon_floor", dd.depth);
        }
      }
      hero.hp = Math.min(heroStats().maxHp, hero.hp + heroStats().maxHp * 0.32);
      // Cozy 1.2s breathing pause between waves before the next encounter enters calmly
      wavePauseT = 1.20;
      persist();
      updateHud();
    }
  }

  function onHeroWipe(cw, floorY, killer) {
    hero.hp = heroStats().maxHp;
    hero.barrier = 0;
    if (killer && killer.boss) {
      dd.farmingGate = true;
      dd.stage = 2;
      dd.lastWipeBoss = killer.name;
      var bt = D.BOSS_TRAITS[killer.bossTrait] || D.BOSS_TRAITS.berserker;
      dd.lastWipeHint = bt.hint;
      pushPop(cw * 0.5, floorY - 125, "CAMPED AT BOSS GATE · AUTO-FARMING LOOT", "#f5d07a", 2.8, true);
    } else {
      dd.stage = 1;
      pushPop(cw * 0.5, floorY - 125, "REGROUPED AT CAMP · HEALED!", "#f5d07a", 2.0, true);
    }
    spawnWave(cw);
    persist();
    updateHud();
  }

  function applyDamageToHero(rawDmg, floorY, cw, attacker, isSlam) {
    // Gilded Veil dodges every 4th enemy hit with an instant counter-crit!
    hero.hitsTaken++;
    if (hasTrait("phase") && (hero.hitsTaken % 4 === 0)) {
      pushPop(hero.x, floorY - 96, "✨ DODGE COUNTER!", "#34d399", 1.2, false);
      if (attacker) damageEnemy(attacker, heroStats().atk * 1.6, true, "#34d399", floorY, { pierce: true });
      return;
    }

    var stanceTaken = getStance().takenMult || 1.0;
    var dmg = rawDmg * stanceTaken * (hasTrait("bulwark_std") && attacker && attacker.boss ? 0.78 : 1.0);
    var blocked = 0;
    if (hero.barrier > 0) {
      blocked = Math.min(hero.barrier, dmg);
      hero.barrier -= blocked;
      dmg -= blocked;
      if (isSlam && attacker && attacker.boss && !attacker.counterPopped) {
        attacker.counterPopped = true;
        pushPop(hero.x + 12, hero.y - 125, "✦ COUNTERED! SLAM BLOCKED", "#fde047", 1.7, true);
      }
    }

    // Aegis Counter synergy whenever Barrier or Thorns absorbs a hit!
    if ((blocked > 0 || hasTrait("thorns")) && attacker) {
      var synMult = (hasTrait("synergy_std") ? 1.65 : 1.0) * synBoonMult();
      if (hasTrait("thorns")) {
        damageEnemy(attacker, rawDmg * 0.45 * synMult * wardMult(), false, "#f59e0b", floorY, { pierce: true, noKb: true });
        attacker.stunT = Math.max(attacker.stunT || 0, 0.75);
      }
      if (blocked > 0 && (dd.heroClass === "sunblade" || hasTrait("thorns"))) {
        sfx("nova");
        trackBounty("synergies", 1);
        fx.push({ kind: "wave", x: hero.x + 26, y: floorY - 30, col: "#fde047", ttl: 0.38 });
        pushPop(hero.x + 12, floorY - 105, "🛡 AEGIS COUNTER!", "#fde047", 1.25, false);
        for (var c = 0; c < enemies.length; c++) {
          damageEnemy(enemies[c], heroStats().atk * 1.15 * synMult * wardMult(), true, "#fde047", floorY, { pierce: true, src: "synergy" });
        }
      }
    }

    if (hasTrait("ember_mail") && attacker && !attacker.boss) {
      attacker.burnT = Math.max(attacker.burnT || 0, 4.0 * statusMult());
    }

    if (dmg > 0) {
      hero.hp -= dmg;
      hero.hurtT = isSlam ? 0.28 : 0.18;
      if (isSlam) {
        hitStopT = Math.max(hitStopT, 0.048);
        sfx("slamHit");
      }
      hero.ult = Math.min(100, hero.ult + (isSlam ? 18 : 8));
      spawnSparks(hero.x + 8, floorY - 34, "#dc2626", isSlam ? 10 : 4, -1);
      pushPop(hero.x - 10, floorY - 82, (isSlam ? "SLAM -" : "-") + Math.round(dmg), "#ff453a", isSlam ? 1.25 : 0.75, !!isSlam);
    } else if (blocked > 0) {
      pushPop(hero.x - 10, floorY - 82, "BLOCKED!", "#fde047", 0.9, false);
    }

    // Deepforge Iron (4pc): Absorbing/surviving a Boss Slam unleashes a Molten Quake 2s stun!
    if (isSlam && hero.hp > 0 && hasSetBonus("deepforge_iron", 4)) {
      sfx("nova");
      addShake(6.0, 0.28);
      hitStopT = Math.max(hitStopT, 0.048);
      fx.push({ kind: "meteor", x: hero.x + 70, y: floorY - 10, ttl: 0.45 });
      pushPop(hero.x + 40, floorY - 122, "🌋 MOLTEN QUAKE!", "#fb923c", 1.5, true);
      for (var mq = 0; mq < enemies.length; mq++) {
        enemies[mq].stunT = Math.max(enemies[mq].stunT || 0, 2.0);
        enemies[mq].burnT = Math.max(enemies[mq].burnT || 0, 5.0 * statusMult());
        damageEnemy(enemies[mq], heroStats().atk * 1.8, true, "#fb923c", floorY, { pierce: true, noSyn: true, src: "set" });
      }
    }

    if (hero.hp <= 0) onHeroWipe(cw, floorY, attacker);
  }

  function spawnProj(p) {
    if (projs.length >= 24) projs.shift();
    projs.push(p);
  }

  function triggerClassFinisher(cls, st, floorY) {
    if (!enemies.length) return;
    var tgt = enemies[0];
    var ty = tgt.y || floorY;
    if (cls.id !== "grovewarden") {
      hero.dashX = 32;
      hero.dashY = (ty - hero.y) * 0.14;
    } else {
      hero.dashX = -8;
      hero.dashY = 0;
    }
    hero.finisherCount++;
    if (cls.id === "sunblade") {
      fx.push({ kind: "wave", x: hero.x + hero.dashX + 26, y: hero.y + hero.dashY - 40, col: "#d4af37", ttl: 0.38 });
      pushPop(hero.x + hero.dashX + 12, hero.y + hero.dashY - 112, cls.finisher + "!", "#f5d07a", 1.1, false);
      for (var i = 0; i < enemies.length; i++) {
        enemies[i].shredT = Math.max(enemies[i].shredT || 0, 6.0);
        damageEnemy(enemies[i], st.atk * 1.5, true, "#f5d07a", floorY, { pierce: true });
      }
    } else if (cls.id === "dawnweaver") {
      pushPop(hero.x + 24, hero.y - 112, cls.finisher + "!", "#34d399", 1.1, false);
      var px = hero.x + 26, py = hero.y - 48;
      for (var j = 0; j < Math.min(3, enemies.length); j++) {
        var ejy = enemies[j].y || floorY;
        fx.push({ kind: "chain", x1: px, y1: py, x2: enemies[j].x, y2: ejy - enemies[j].sz, col: "#34d399", ttl: 0.28 });
        damageEnemy(enemies[j], st.atk * (1.58 - j * 0.22), true, "#34d399", floorY, { pierce: true });
        px = enemies[j].x; py = ejy - enemies[j].sz;
      }
    } else if (cls.id === "grovewarden") {
      pushPop(hero.x + 24, hero.y - 112, cls.finisher + "!", "#d4af37", 1.1, false);
      for (var k = 0; k < 3; k++) {
        var tk = enemies[k % enemies.length];
        var kv = aimProjVel(hero.x + 22, hero.y - 46, tk.x, (tk.y || floorY) - 42, 740 + k * 35);
        spawnProj({
          kind: "arrow", fromEnemy: false, x: hero.x + 22 - k * 10, y: hero.y - 46 + (k - 1) * 7,
          vx: kv.vx, vy: kv.vy, dmg: st.atk * 0.74, col: "#34d399", crit: k === 0,
          chill: 5.0 * statusMult(), pierce: true, ttl: 1.4
        });
      }
    } else {
      pushPop(hero.x + hero.dashX + 12, hero.y - 112, cls.finisher + "!", "#f59e0b", 1.1, false);
      for (var s = 0; s < 2; s++) {
        var ts = enemies[s % enemies.length];
        var sv = aimProjVel(hero.x + 20, hero.y - 48, ts.x, (ts.y || floorY) - 42, 580);
        spawnProj({
          kind: "soul", fromEnemy: false, x: hero.x + 20, y: hero.y - 48 + s * 14,
          vx: sv.vx, vy: sv.vy + (s === 0 ? -45 : 45), ty: (ts.y || floorY) - 40,
          dmg: st.atk * 0.94, col: "#c084fc", crit: true,
          curse: 6.0, leech: 0.16, pierce: true, ttl: 1.6
        });
      }
    }
    // Sunspire Regalia (2pc): Every 3rd Combo Finisher erupts in a golden Solar Nova!
    if (hasSetBonus("sunspire_regalia", 2) && (hero.finisherCount % 3 === 0)) {
      sfx("nova");
      var nx = tgt.x - 16, ny = ty - 42;
      fx.push({ kind: "wave", x: nx, y: ny, col: "#fde047", ttl: 0.46 });
      fx.push({ kind: "burst", x: nx, y: ny, col: "#fde047", ttl: 0.42 });
      pushPop(nx, ny - 70, "✦ SOLAR NOVA!", "#fde047", 1.45, true);
      for (var sn = 0; sn < enemies.length; sn++) {
        damageEnemy(enemies[sn], st.atk * 1.9, true, "#fde047", floorY, { pierce: true, noSyn: true, src: "set" });
      }
    }
  }

  function triggerHeroUltimate(cls, st, floorY, cw) {
    if (!enemies.length) return;
    var tgt = enemies[0];
    hero.ult = 0;
    sfx("nova");
    trackBounty("ults", 1);
    hero.dashX = cls.id === "grovewarden" ? -10 : 38;
    hero.dashY = cls.id === "grovewarden" ? 0 : ((tgt.y || floorY) - hero.y) * 0.16;
    hero.swingDur = 0.42;
    hero.swingT = 0.42;
    addShake(4.2, 0.20);
    pushPop(cw * 0.48, floorY - 145, "✦ " + cls.ult + "!", cls.trim, 1.8, true);

    if (cls.id === "sunblade") {
      hero.barrier = Math.max(hero.barrier, Math.round(hero.maxHp * 0.45 * wardMult()));
      fx.push({ kind: "wave", x: hero.x + hero.dashX + 24, y: hero.y + hero.dashY - 36, col: "#fde047", ttl: 0.48 });
      for (var i = 0; i < enemies.length; i++) {
        enemies[i].stunT = Math.max(enemies[i].stunT, 2.0);
        enemies[i].shredT = Math.max(enemies[i].shredT, 7.0);
        damageEnemy(enemies[i], st.atk * 3.1, true, "#fde047", floorY, { pierce: true, noUlt: true });
      }
    } else if (cls.id === "dawnweaver") {
      for (var j = 0; j < enemies.length; j++) {
        fx.push({ kind: "smite", x: enemies[j].x, y: enemies[j].y || floorY, col: "#34d399", ttl: 0.38 });
        damageEnemy(enemies[j], st.atk * 3.4, true, "#34d399", floorY, { pierce: true, noUlt: true });
      }
    } else if (cls.id === "grovewarden") {
      for (var k = 0; k < 6; k++) {
        var tk = enemies[k % enemies.length];
        var kv = aimProjVel(hero.x + 16, hero.y - 50, tk.x, (tk.y || floorY) - 42, 780);
        spawnProj({
          kind: "arrow", fromEnemy: false, x: hero.x + 14 - k * 14, y: hero.y - 50 + (k % 3) * 10,
          vx: kv.vx, vy: kv.vy, dmg: st.atk * 0.96, col: "#fde047", crit: true,
          chill: 6.0 * statusMult(), pierce: true, noUlt: true, ttl: 1.5
        });
      }
    } else {
      for (var m = 0; m < enemies.length; m++) {
        enemies[m].curseT = Math.max(enemies[m].curseT, 7.0);
        enemies[m].burnT = Math.max(enemies[m].burnT, 5.0 * statusMult());
        damageEnemy(enemies[m], st.atk * 2.9, true, "#f59e0b", floorY, { pierce: true, noUlt: true });
        fx.push({ kind: "burst", x: enemies[m].x, y: (enemies[m].y || floorY) - enemies[m].sz, col: "#c084fc", ttl: 0.45 });
      }
      hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * 0.30);
    }
    // Sunspire Regalia (4pc): Hero Ultimate triggers both Companions immediately!
    if (hasSetBonus("sunspire_regalia", 4) && enemies.length) {
      pushPop(hero.x - 40, hero.y - 124, "✦ REGALIA CALL!", "#fde047", 1.35, false);
      for (var rc = 0; rc < Math.min(2, dd.companions.length); rc++) {
        compAnim[rc] = 0.55;
        var ca = getCompAnchor(cw, floorY, rc);
        triggerCompanionSkill(getCompanion(dd.companions[rc]), ca.x, ca.y, floorY, st);
      }
    }
  }

  function triggerCompanionSkill(comp, ax, ay, floorY, st) {
    if (!enemies.length) return;
    var target = enemies[0];
    var ty = target.y || floorY;
    if (comp.id === "dawnpriestess") {
      var heal = Math.round(hero.maxHp * 0.18);
      hero.hp = Math.min(hero.maxHp, hero.hp + heal);
      hero.barrier = Math.max(hero.barrier, Math.round(hero.maxHp * 0.30 * wardMult()));
      fx.push({ kind: "burst", x: hero.x, y: hero.y - 44, col: "#fde047", ttl: 0.36 });
    } else if (comp.id === "ironwright") {
      var kDur = 0.74;
      var kvx = (target.x - (ax + 14)) / kDur;
      var kvy = ((ty - 14) - (ay - 36) - 0.5 * 520 * kDur * kDur) / kDur;
      spawnProj({
        kind: "keg", fromEnemy: false, x: ax + 14, y: ay - 36, ty: ty - 10,
        vx: kvx, vy: kvy, dmg: st.atk * 0.95, col: "#fb923c",
        burn: 6.0 * statusMult(), shred: 6.0, pierce: true, noUlt: true, src: "comp", ttl: 1.8
      });
    } else if (comp.id === "frostbow") {
      for (var r = 0; r < 2; r++) {
        var rt = enemies[r % enemies.length];
        var rv = aimProjVel(ax + 10, ay - 38, rt.x, (rt.y || floorY) - 42, 620);
        spawnProj({
          kind: "arrow", fromEnemy: false, x: ax + 10, y: ay - 38 + r * 8,
          vx: rv.vx, vy: rv.vy, dmg: st.atk * 0.58, col: "#38bdf8", crit: r === 0,
          chill: 5.5 * statusMult(), freezeSwarmer: true, pierce: true, noUlt: true, src: "comp", ttl: 1.5
        });
      }
    } else {
      target.witherT = Math.max(target.witherT || 0, 7.0);
      target.curseT = Math.max(target.curseT || 0, 7.0);
      var vv = aimProjVel(ax + 10, ay - 40, target.x, ty - 42, 500);
      spawnProj({
        kind: "soul", fromEnemy: false, x: ax + 10, y: ay - 40, ty: ty - 40,
        vx: vv.vx, vy: vv.vy, dmg: st.atk * 0.85, col: "#c084fc", crit: false,
        curse: 7.0, pierce: true, noUlt: true, src: "comp", ttl: 1.6
      });
    }
  }

  function castAction(act) {
    var sz = host.getSize();
    var floorY = sz.h - 82;
    var st = heroStats();
    var cdScale = (hasSetBonus("celestial_crown", 2) ? 0.70 : 1.0) * (dd.stance === "arcane" ? 0.80 : 1.0);

    if (act === "sunfire" && sunfireCd <= 0 && enemies.length) {
      sunfireCd = 24.0 * cdScale;
      if (hasSetBonus("celestial_crown", 4)) hero.astralCharges = 3;
      for (var i = 0; i < enemies.length; i++) {
        var mty = (enemies[i].y || floorY) - 10;
        spawnProj({
          kind: "meteor_rock", fromEnemy: false,
          x: enemies[i].x - 150, y: 18 - i * 24,
          tx: enemies[i].x, ty: mty,
          vx: 360, vy: (mty - 18) / 0.44,
          dmg: st.atk * 2.4, col: "#ff5733", burn: 6.0 * statusMult(), pierce: true, ttl: 0.80
        });
      }
    } else if (act === "orbital" && orbitalCd <= 0 && enemies.length) {
      var sfEra = (host.getLife().profile && host.getLife().profile.starforge_era) || 0;
      orbitalCd = 32.0 * cdScale;
      if (hasSetBonus("celestial_crown", 4)) hero.astralCharges = 3;
      var dmg = st.atk * (3.0 + sfEra * 0.9);
      addShake(4.0, 0.20);
      for (var j = 0; j < enemies.length; j++) {
        enemies[j].shredT = Math.max(enemies[j].shredT || 0, 6.0);
        enemies[j].stunT = Math.max(enemies[j].stunT || 0, 1.3);
        damageEnemy(enemies[j], dmg, true, "#34d399", floorY, { pierce: true });
        fx.push({ kind: "orbital", x: enemies[j].x, y: enemies[j].y || floorY, ttl: 0.65 });
        spawnSparks(enemies[j].x, (enemies[j].y || floorY) - 14, "#34d399", 6, 0);
      }
      handleKills(sz.w, floorY);
    } else if (act === "camp") {
      toggleScout(false);
      toggleDrawer(!drawerOpen);
      return;
    } else if (act === "stance") {
      var list = D.STANCES || [];
      var curI = 0;
      for (var si0 = 0; si0 < list.length; si0++) if (list[si0].id === dd.stance) curI = si0;
      var nxt = list[(curI + 1) % list.length];
      dd.stance = nxt.id;
      sfx("click");
      pushPop(hero.x, hero.y - 128, nxt.ico + " STANCE: " + nxt.name + "!", nxt.col, 1.5, true);
      persist();
      updateHud();
      return;
    } else if (act === "scout") {
      toggleDrawer(false);
      toggleScout(!scoutOpen);
      return;
    } else if (act === "biomes") {
      toggleScout(false);
      drawerTab = "chronicle";
      realmAct = (activeBiome() && activeBiome().act) || 1;
      toggleDrawer(true);
      return;
    } else if (act === "challenge_boss") {
      dd.farmingGate = false;
      dd.stage = 3;
      hero.hp = heroStats().maxHp;
      spawnWave(sz.w);
      pushPop(sz.w * 0.5, floorY - 135, "⚔ CHALLENGING GATEKEEPER!", "#fde047", 1.8, true);
      persist();
    }
    updateHud();
  }

  function toggleScout(show) {
    scoutOpen = !!show;
    if (!scoutEl) return;
    scoutEl.classList.toggle("hidden", !scoutOpen);
    if (scoutOpen) renderScout();
  }

  function applyAutoCounter() {
    var info = getBossCounterInfo();
    var bt = info.bt;
    var swapped = [];
    if (bt && bt.counterComps && bt.counterComps.length) {
      var want = bt.counterComps[0];
      if (!hasCompanion(want)) {
        if (dd.companions.length >= 2) dd.companions.shift();
        dd.companions.push(want);
        swapped.push(getCompanion(want).shortName);
      }
    }
    if (info.biome && info.biome.boss && info.biome.boss.trait === "berserker" && dd.stance === "fury") {
      dd.stance = "bastion";
      swapped.push("BASTION");
    }
    sfx("click");
    pushPop(480, 175, swapped.length ? ("⚡ AUTO-COUNTER: " + swapped.join(" + ")) : "✓ ALREADY COUNTERED!", "#34d399", 2.0, true);
    persist();
    updateHud();
    renderScout();
    if (drawerOpen && drawerTab === "party") renderDrawer();
  }

  function renderScout() {
    if (!scoutEl || !scoutOpen) return;
    var info = getBossCounterInfo();
    var bm = info.biome;
    var bt = info.bt;
    var bossSpr = (bm && bm.boss && bm.boss.sprite) || (D.ENEMY_SPRITES && D.ENEMY_SPRITES.boss);
    var statusHtml = info.countered
      ? '<span class="dd-scout-ok">✓ COUNTERED BY YOUR CURRENT BUILD</span>'
      : '<span class="dd-scout-warn">⚠ NO COUNTER EQUIPPED — TAP BELOW TO SWAP</span>';
    scoutEl.innerHTML =
      '<div class="dd-scout-card">' +
        '<div class="dd-scout-art"><img src="' + bossSpr + '" alt="" /></div>' +
        '<div class="dd-scout-info">' +
          '<div class="dd-scout-head">' +
            '<span class="dd-scout-name">' + host.escapeHtml(bm.boss.name) + '</span>' +
            '<span class="dd-scout-trait" style="border-color:' + bt.col + ';color:' + bt.col + '">' + bt.ico + ' ' + bt.label + '</span>' +
          '</div>' +
          '<div class="dd-scout-rule">' + host.escapeHtml(bt.shortRule) + '</div>' +
          '<div class="dd-scout-how"><b>BEST COUNTERS:</b> ' + host.escapeHtml(bt.counterLabel) + '</div>' +
          '<div class="dd-scout-foot">' +
            statusHtml +
            '<div class="dd-scout-btns">' +
              '<button class="dd-act-btn gold" data-sc="autocounter">⚡ AUTO-COUNTER</button>' +
              '<button class="dd-act-btn" data-sc="party">OPEN PARTY</button>' +
              '<button class="dd-act-btn ghost" data-sc="close">✕</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    scoutEl.querySelector("[data-sc='autocounter']").addEventListener("click", function (e) {
      e.stopPropagation();
      applyAutoCounter();
    });
    scoutEl.querySelector("[data-sc='party']").addEventListener("click", function (e) {
      e.stopPropagation();
      toggleScout(false);
      drawerTab = "party";
      toggleDrawer(true);
    });
    scoutEl.querySelector("[data-sc='close']").addEventListener("click", function (e) {
      e.stopPropagation();
      toggleScout(false);
    });
  }

  function pickCrossroads(choice) {
    if (!crossroads) return;
    if (choice === "elite") {
      dd.eliteNext = true;
      dd.activeBoon = null;
      pushPop(480, 175, "⚔ ELITE GAUNTLET ACTIVE · 2x SHARDS + SET DROP!", "#ef4444", 2.4, true);
    } else if (crossroads.boon) {
      dd.eliteNext = false;
      dd.activeBoon = crossroads.boon.id;
      pushPop(480, 175, crossroads.boon.ico + " BOON: " + crossroads.boon.name.toUpperCase() + "!", crossroads.boon.col, 2.4, true);
    }
    crossroads = null;
    if (crossEl) crossEl.classList.add("hidden");
    persist();
    updateHud();
  }

  function renderCrossroads() {
    if (!crossEl) return;
    if (!crossroads) { crossEl.classList.add("hidden"); return; }
    var bn = crossroads.boon || D.BOONS[0];
    crossEl.classList.remove("hidden");
    crossEl.innerHTML =
      '<div class="dd-cross-head"><span>CROSSROADS · CHOOSE NEXT BIOME ROUTE</span><small class="dd-cross-cd">AUTO-PICKS BOON IN ' + Math.ceil(crossroads.ttl) + 'S</small></div>' +
      '<div class="dd-cross-bar"><div class="dd-cross-fill" style="width:100%"></div></div>' +
      '<div class="dd-cross-opts">' +
        '<button class="dd-cross-btn elite" data-cr="elite"><b>⚔ ELITE GAUNTLET</b><span>+50% Enemy HP · Guaranteed Set Piece & 2x Boss Shards</span></button>' +
        '<button class="dd-cross-btn boon" data-cr="boon"><b>' + bn.ico + ' ' + bn.name.toUpperCase() + '</b><span>' + host.escapeHtml(bn.desc) + '</span></button>' +
      '</div>';
    crossEl.querySelector("[data-cr='elite']").addEventListener("click", function (e) { e.stopPropagation(); pickCrossroads("elite"); });
    crossEl.querySelector("[data-cr='boon']").addEventListener("click", function (e) { e.stopPropagation(); pickCrossroads("boon"); });
  }

  function toggleDrawer(show) {
    drawerOpen = !!show;
    if (!drawerEl) return;
    drawerEl.classList.toggle("hidden", !drawerOpen);
    if (drawerOpen) {
      if (drawerTab === "armory") unseenLoot = 0;
      renderDrawer();
      updateHud();
    }
  }

  function renderDrawer() {
    if (!drawerEl || !drawerOpen) return;
    var tabs = drawerEl.querySelectorAll(".dd-dtab");
    for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("active", tabs[i].getAttribute("data-tab") === drawerTab);
    var body = drawerEl.querySelector(".dd-drawer-scroll");
    body.innerHTML = "";

    if (drawerTab === "armory") {
      unseenLoot = 0;
      // Ensure selection stays valid; auto-highlight newest satchel item if none selected
      if (selGear.kind === "sat" && !dd.satchel[selGear.key]) {
        selGear = dd.satchel.length ? { kind: "sat", key: 0 } : { kind: "eq", key: "weapon" };
      }
      var cls = getHeroClass(dd.heroClass);
      var st = heroStats();
      var wrap = document.createElement("div");
      wrap.className = "dd-armory";

      // ---- LEFT: LIVING HERO PAPERDOLL + 4 CIRCULAR ICON MEDALLIONS (ZERO TEXT IN SLOTS) ----
      var pd = document.createElement("div");
      pd.className = "dd-paperdoll";
      var stage = document.createElement("div");
      stage.className = "dd-pd-stage";
      var pdTmog = activeHeroTransmog();
      var pdSpr = (pdTmog && getImg(pdTmog.sprite)) ? pdTmog.sprite : cls.sprite;
      stage.innerHTML = '<div class="dd-pd-glow"></div><img class="dd-pd-hero" src="' + pdSpr + '" alt="' + cls.name + '" />';

      var setCounts = getSetCounts();
      for (var gi = 0; gi < D.GEAR_SLOTS.length; gi++) {
        (function (slot) {
          var it = dd.gear[slot];
          var rar = D.RARITIES[it.rarity || 0] || D.RARITIES[0];
          var itSet = it.setId ? getSetById(it.setId) : null;
          var isCtr = isTraitBossCounter(it.trait);
          var isSel = selGear.kind === "eq" && selGear.key === slot;
          var btn = document.createElement("button");
          btn.className = "dd-medallion pos-" + slot + (isSel ? " selected" : "") + (isCtr ? " boss-ctr" : "");
          btn.style.borderColor = rar.col;
          btn.innerHTML = itemIconHtml(it, rar.col) +
            (itSet ? '<span class="dd-set-pip" style="background:' + itSet.col + '" title="' + itSet.name + '"></span>' : '') +
            (it.temper ? '<span class="dd-med-pip">+' + it.temper + '</span>' : '');
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            selGear = { kind: "eq", key: slot };
            renderDrawer();
          });
          stage.appendChild(btn);
        })(D.GEAR_SLOTS[gi]);
      }
      pd.appendChild(stage);
      var nm = document.createElement("div");
      nm.className = "dd-pd-name";
      nm.innerHTML = '<span>' + cls.name + '</span><span class="dd-pd-stats">ATK ' + fmtNum(st.atk) + ' · HP ' + fmtNum(st.maxHp) + '</span>';
      pd.appendChild(nm);

      // Compact Active Set Badges under Hero Paperdoll
      var setKeys = Object.keys(setCounts);
      if (setKeys.length) {
        var sbWrap = document.createElement("div");
        sbWrap.className = "dd-pd-sets";
        for (var sk = 0; sk < setKeys.length; sk++) {
          var sObj = getSetById(setKeys[sk]);
          var sCnt = setCounts[setKeys[sk]];
          if (!sObj) continue;
          var pill = document.createElement("span");
          pill.className = "dd-set-badge" + (sCnt >= 2 ? " active" : "");
          pill.style.borderColor = sObj.col;
          if (sCnt >= 2) pill.style.color = sObj.col;
          pill.textContent = "✦ " + sObj.short + " " + sCnt + "/4";
          sbWrap.appendChild(pill);
        }
        pd.appendChild(sbWrap);
      }
      wrap.appendChild(pd);

      // ---- RIGHT: 6 ICON-ONLY SATCHEL SOCKETS (▲/▼) + GOLD FORGE BAR + SINGLE INSPECTOR ----
      var rcol = document.createElement("div");
      rcol.className = "dd-loot-col";

      var satRow = document.createElement("div");
      satRow.className = "dd-satchel-row";
      for (var si = 0; si < 6; si++) {
        (function (idx) {
          var it = dd.satchel[idx];
          var btn = document.createElement("button");
          if (!it) {
            btn.className = "dd-sat-slot empty";
            satRow.appendChild(btn);
            return;
          }
          var rar = D.RARITIES[it.rarity || 1] || D.RARITIES[1];
          var itSet = it.setId ? getSetById(it.setId) : null;
          var diff = itemEffPower(it) - itemEffPower(dd.gear[it.slot]);
          var dCls = diff > 0 ? "up" : (diff < 0 ? "down" : "even");
          var dSym = diff > 0 ? "▲" : (diff < 0 ? "▼" : "•");
          var isSel = selGear.kind === "sat" && selGear.key === idx;
          var isCtr2 = isTraitBossCounter(it.trait);
          btn.className = "dd-sat-slot" + (isSel ? " selected" : "") + (isCtr2 ? " boss-ctr" : "");
          btn.style.borderColor = rar.col;
          btn.innerHTML = itemIconHtml(it, rar.col) +
            (itSet ? '<span class="dd-set-pip sat" style="background:' + itSet.col + '"></span>' : '') +
            '<span class="dd-delta-arrow ' + dCls + '">' + dSym + '</span>';
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            selGear = { kind: "sat", key: idx };
            renderDrawer();
          });
          satRow.appendChild(btn);
        })(si);
      }
      rcol.appendChild(satRow);

      // Slim Gold Forge Bar: craft guaranteed Set Piece for current Act!
      var curBm = activeBiome();
      var curActSet = getActSet((curBm && curBm.act) || 1);
      var fCost = forgeSetCost();
      var canForge = dd.gold >= fCost;
      var forgeBtn = document.createElement("button");
      forgeBtn.className = "dd-forge-bar" + (canForge ? "" : " muted");
      forgeBtn.innerHTML =
        '<span>⚒ FORGE <b style="color:' + (curActSet ? curActSet.col : "#fde047") + '">' + (curActSet ? curActSet.name.toUpperCase() : "SET PIECE") + '</b></span>' +
        '<span class="dd-forge-cost">' + fCost.toLocaleString() + 'G</span>';
      forgeBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (dd.gold < fCost || !curActSet) return;
        dd.gold -= fCost;
        var slot = D.GEAR_SLOTS[Math.floor(Math.random() * D.GEAR_SLOTS.length)];
        var tList = D.TRAITS[slot];
        var tr = tList[Math.floor(Math.random() * tList.length)];
        var nouns = D.SLOT_NOUNS[slot];
        var nm2 = tr.name.split(" ")[0] + " " + nouns[Math.floor(Math.random() * nouns.length)];
        var rRoll = Math.random();
        var rIdx = rRoll > 0.86 ? 4 : (rRoll > 0.45 ? 3 : 2);
        var ascScale = Math.pow(1.65, dd.ascension || 0);
        var pwr2 = Math.round((8 + dd.depth * 4.8) * D.RARITIES[rIdx].mult * ascScale * (0.98 + Math.random() * 0.14));
        var crafted = defaultItem(slot, nm2, pwr2, rIdx, tr.id, curActSet.id);
        unlockTransmog(curActSet.id);
        addSatchelItem(crafted);
        selGear = { kind: "sat", key: dd.satchel.length - 1 };
        persist(); renderDrawer(); updateHud();
      });
      rcol.appendChild(forgeBtn);

      // Single Clean Inspector Panel (ONLY text on the screen!)
      var insp = document.createElement("div");
      insp.className = "dd-inspector";
      var curIt = selGear.kind === "sat" ? dd.satchel[selGear.key] : dd.gear[selGear.key];
      if (curIt) {
        var cRar = D.RARITIES[curIt.rarity || 0] || D.RARITIES[0];
        var cTr = getTrait(curIt.slot, curIt.trait);
        var cSet = curIt.setId ? getSetById(curIt.setId) : null;
        var pwr = itemEffPower(curIt);
        var pwrHtml = '<span>PWR ' + pwr + '</span>';
        if (selGear.kind === "sat") {
          var delta = pwr - itemEffPower(dd.gear[curIt.slot]);
          if (delta !== 0) {
            pwrHtml += '<span class="' + (delta > 0 ? "up" : "down") + '">' + (delta > 0 ? ("+" + delta + " ▲") : (delta + " ▼")) + '</span>';
          }
        }
        var setLineHtml = "";
        if (cSet) {
          var eqCnt = setCounts[cSet.id] || 0;
          setLineHtml =
            '<div class="dd-insp-set">' +
              '<b style="color:' + cSet.col + '">✦ ' + cSet.name + ' (' + eqCnt + '/4)</b>' +
              '<span class="' + (eqCnt >= 2 ? "lit" : "") + '">(2) ' + cSet.bonus2 + '</span>' +
              '<span class="' + (eqCnt >= 4 ? "lit" : "") + '">(4) ' + cSet.bonus4 + '</span>' +
            '</div>';
        }
        var ctrBadge = isTraitBossCounter(curIt.trait) ? '<span class="dd-ctr-pill">✓ COUNTERS BOSS</span>' : '';
        insp.innerHTML =
          '<div class="dd-insp-top">' +
            '<span class="dd-insp-title" style="color:' + cRar.col + '">' + host.escapeHtml(curIt.name) + (curIt.temper ? (" +" + curIt.temper) : "") + '</span>' +
            '<span class="dd-insp-pwr">' + ctrBadge + pwrHtml + '</span>' +
          '</div>' +
          '<div class="dd-insp-trait"><b style="color:' + cTr.col + '">✦ ' + cTr.name + '</b><span>' + cTr.desc + '</span></div>' +
          setLineHtml;

        var rfCost = reforgeCost();
        var canRf = dd.gold >= rfCost;
        var acts = document.createElement("div");
        acts.className = "dd-insp-actions";
        if (selGear.kind === "sat") {
          var sIdx = selGear.key;
          var salGain = (curIt.rarity || 1) + 2;
          acts.innerHTML =
            '<button class="dd-act-btn" data-do="eq">EQUIP</button>' +
            '<button class="dd-act-btn gold' + (canRf ? "" : " muted") + '" data-do="rf">REFORGE · ' + rfCost + 'G</button>' +
            '<button class="dd-act-btn ghost" data-do="sal">SALVAGE +' + salGain + '</button>' +
            (dd.satchel.length > 1 ? '<button class="dd-act-btn ghost" data-do="sal_all">CLEAR</button>' : '');
          acts.querySelector("[data-do='eq']").addEventListener("click", function (e) {
            e.stopPropagation();
            var prev = dd.gear[curIt.slot];
            dd.gear[curIt.slot] = curIt;
            if (curIt.setId) unlockTransmog(curIt.setId);
            dd.satchel.splice(sIdx, 1);
            if (prev) dd.satchel.push(prev);
            selGear = { kind: "eq", key: curIt.slot };
            hero.hp = heroStats().maxHp;
            persist(); renderDrawer(); updateHud();
          });
          acts.querySelector("[data-do='sal']").addEventListener("click", function (e) {
            e.stopPropagation();
            dd.shards += salGain;
            dd.satchel.splice(sIdx, 1);
            selGear = dd.satchel.length ? { kind: "sat", key: Math.min(sIdx, dd.satchel.length - 1) } : { kind: "eq", key: "weapon" };
            persist(); renderDrawer(); updateHud();
          });
          var salAllBtn = acts.querySelector("[data-do='sal_all']");
          if (salAllBtn) {
            salAllBtn.addEventListener("click", function (e) {
              e.stopPropagation();
              var totalS = 0;
              for (var k = 0; k < dd.satchel.length; k++) totalS += (dd.satchel[k].rarity || 1) + 2;
              dd.shards += totalS;
              dd.satchel = [];
              unseenLoot = 0;
              selGear = { kind: "eq", key: "weapon" };
              persist(); renderDrawer(); updateHud();
            });
          }
        } else {
          var tCost = 4 + (curIt.temper || 0) * 3;
          var canT = dd.shards >= tCost;
          acts.innerHTML =
            '<button class="dd-act-btn' + (canT ? "" : " muted") + '" data-do="tmp">TEMPER +14% · ' + tCost + ' SHARDS</button>' +
            '<button class="dd-act-btn gold' + (canRf ? "" : " muted") + '" data-do="rf">REFORGE · ' + rfCost + 'G</button>';
          acts.querySelector("[data-do='tmp']").addEventListener("click", function (e) {
            e.stopPropagation();
            if (dd.shards < tCost) return;
            dd.shards -= tCost;
            curIt.temper = (curIt.temper || 0) + 1;
            hero.hp = heroStats().maxHp;
            sfx("click");
            trackBounty("forge", 1);
            persist(); renderDrawer(); updateHud();
          });
        }
        var rfBtn = acts.querySelector("[data-do='rf']");
        if (rfBtn) {
          rfBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (dd.gold < rfCost) return;
            var pool = (D.TRAITS[curIt.slot] || []).filter(function (t0) { return t0.id !== curIt.trait; });
            if (!pool.length) return;
            dd.gold -= rfCost;
            var picked = pool[Math.floor(Math.random() * pool.length)];
            curIt.trait = picked.id;
            var parts = (curIt.name || "").split(" ");
            var noun = parts.length > 1 ? parts[parts.length - 1] : (D.SLOT_NOUNS[curIt.slot][0] || "Relic");
            curIt.name = picked.name.split(" ")[0] + " " + noun;
            sfx("click");
            trackBounty("forge", 1);
            persist(); renderDrawer(); updateHud();
          });
        }
        insp.appendChild(acts);
      }
      rcol.appendChild(insp);
      wrap.appendChild(rcol);
      body.appendChild(wrap);
    } else if (drawerTab === "party") {
      var pWrap = document.createElement("div");
      pWrap.className = "dd-party";

      // 1. Frameless Illustrated Hero Portrait Pedestals
      var peds = document.createElement("div");
      peds.className = "dd-hero-pedestals";
      for (var hi = 0; hi < D.HERO_CLASSES.length; hi++) {
        (function (cls) {
          var isAct = dd.heroClass === cls.id;
          var clsCtr = isClassBossCounter(cls.id);
          var btn = document.createElement("button");
          btn.className = "dd-pedestal" + (isAct ? " active" : "");
          btn.innerHTML =
            '<div class="dd-pedestal-art"><img src="' + cls.sprite + '" alt="' + cls.name + '" />' +
              (clsCtr ? '<span class="dd-ctr-float">✓ BOSS</span>' : '') +
            '</div>' +
            '<span class="dd-ped-name">' + cls.name + '</span>' +
            '<span class="dd-ped-sub">' + cls.finisher + '</span>';
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            dd.heroClass = cls.id;
            hero.hp = heroStats().maxHp;
            persist(); renderDrawer(); updateHud();
          });
          peds.appendChild(btn);
        })(D.HERO_CLASSES[hi]);
      }
      pWrap.appendChild(peds);

      // 2. Synergy Crest Strip + Auto-Cast Toggle
      var syns = activeSynergies();
      var sStrip = document.createElement("div");
      sStrip.className = "dd-syn-strip";
      var synHtml = syns.length
        ? syns.map(function (s) { return '<span class="dd-syn-pill">✦ ' + s.name + '</span>'; }).join("")
        : '<span style="color:#9e8a72;font-size:11px">Pair Chill+Burn, Barrier+Thorns, or Curse+Execute for Synergies</span>';
      sStrip.innerHTML = '<div class="dd-syn-list">' + synHtml + '</div><button class="dd-auto-pill' + (dd.autoCast ? " on" : "") + '">AUTO-CAST: ' + (dd.autoCast ? "ON" : "OFF") + '</button>';
      sStrip.querySelector(".dd-auto-pill").addEventListener("click", function (e) {
        e.stopPropagation();
        dd.autoCast = !dd.autoCast;
        persist(); renderDrawer(); updateHud();
      });
      pWrap.appendChild(sStrip);

      // 2b. Saved Party Loadouts (3 1-tap presets for Hero + Companions + Stance)
      if (!Array.isArray(dd.loadouts) || dd.loadouts.length < 3) dd.loadouts = [null, null, null];
      var lStrip = document.createElement("div");
      lStrip.className = "dd-loadout-strip";
      var roman = ["I", "II", "III"];
      for (var li = 0; li < 3; li++) {
        (function (slotIdx) {
          var lo = dd.loadouts[slotIdx];
          var cell = document.createElement("div");
          cell.className = "dd-loadout-cell" + (lo ? " saved" : "");
          var lbl = lo
            ? (getHeroClass(lo.heroClass).name.slice(0, 6) + " · " + (lo.companions || []).map(function (c) { return getCompanion(c).shortName; }).join("+") + " · " + String(lo.stance || "fury").slice(0, 3).toUpperCase())
            : ("LOADOUT " + roman[slotIdx] + " (EMPTY)");
          cell.innerHTML =
            '<button class="dd-lo-apply" type="button" title="' + (lo ? "Load Preset " + roman[slotIdx] : "Save current setup first") + '">' +
              '<b>PRESET ' + roman[slotIdx] + '</b><span>' + host.escapeHtml(lbl) + '</span>' +
            '</button>' +
            '<button class="dd-lo-save" type="button" title="Save current Hero, Companions & Stance">💾</button>';
          cell.querySelector(".dd-lo-apply").addEventListener("click", function (e) {
            e.stopPropagation();
            var cur = dd.loadouts[slotIdx];
            if (!cur) return;
            dd.heroClass = cur.heroClass || dd.heroClass;
            dd.companions = Array.isArray(cur.companions) && cur.companions.length ? cur.companions.slice(0, 2) : dd.companions;
            dd.stance = cur.stance || dd.stance;
            hero.hp = heroStats().maxHp;
            sfx("click");
            pushPop(480, 175, "✦ LOADED PRESET " + roman[slotIdx] + "!", "#fde047", 1.8, true);
            persist(); renderDrawer(); updateHud();
          });
          cell.querySelector(".dd-lo-save").addEventListener("click", function (e) {
            e.stopPropagation();
            dd.loadouts[slotIdx] = {
              heroClass: dd.heroClass,
              companions: dd.companions.slice(0, 2),
              stance: dd.stance
            };
            sfx("click");
            pushPop(480, 175, "💾 SAVED PRESET " + roman[slotIdx] + "!", "#34d399", 1.6, true);
            persist(); renderDrawer();
          });
          lStrip.appendChild(cell);
        })(li);
      }
      pWrap.appendChild(lStrip);

      // 3. Circular Illustrated Companion Medallions (Tap any 2 to slot!)
      var cRow = document.createElement("div");
      cRow.className = "dd-comp-row";
      for (var ci = 0; ci < D.COMPANIONS.length; ci++) {
        (function (cp) {
          var slotted = hasCompanion(cp.id);
          var compCtr = isCompBossCounter(cp.id);
          var btn = document.createElement("button");
          btn.className = "dd-comp-med" + (slotted ? " active" : "") + (compCtr ? " boss-ctr" : "");
          btn.innerHTML =
            '<div class="dd-comp-ring"><img src="' + cp.sprite + '" alt="' + cp.name + '" />' +
              (slotted ? '<span class="dd-comp-check">✓</span>' : '') +
            '</div>' +
            '<span class="dd-comp-name">' + cp.name + (compCtr ? ' <em class="dd-ctr-mini">✓ BOSS</em>' : '') + '</span>' +
            '<span class="dd-comp-tag">' + cp.shortTag + '</span>';
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (slotted) {
              if (dd.companions.length > 1) dd.companions = dd.companions.filter(function (x) { return x !== cp.id; });
            } else {
              if (dd.companions.length >= 2) dd.companions.shift();
              dd.companions.push(cp.id);
            }
            persist(); renderDrawer(); updateHud();
          });
          cRow.appendChild(btn);
        })(D.COMPANIONS[ci]);
      }
      pWrap.appendChild(cRow);
      body.appendChild(pWrap);
    } else if (drawerTab === "vault") {
      // COLLECTOR VAULT: WoW-style Collectible Mounts, Full Act Set Transmogs & Legacy Relics!
      if (!dd.collection) dd.collection = { mounts: [], transmogs: [] };
      var vWrap = document.createElement("div");
      vWrap.className = "dd-vault-wrap";
      var totalCol = (D.MOUNTS.length + D.TRANSMOGS.length + (dd.legacyRelic ? 1 : 0));
      var ownedCol = dd.collection.mounts.length + dd.collection.transmogs.length + (dd.legacyRelic ? 1 : 0);

      var vHead = document.createElement("div");
      vHead.className = "dd-vault-head";
      vHead.innerHTML =
        '<span>✦ COLLECTION VAULT · <b>' + ownedCol + ' / ' + totalCol + '</b> UNLOCKED</span>' +
        (dd.legacyRelic ? '<button class="dd-auto-pill' + (dd.legacyRelic.active ? " on" : "") + '">👑 CROWN: ' + (dd.legacyRelic.active ? "ON" : "OFF") + '</button>' : '');
      var crBtn = vHead.querySelector("button");
      if (crBtn) {
        crBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          dd.legacyRelic.active = !dd.legacyRelic.active;
          persist(); renderDrawer(); updateHud();
        });
      }
      vWrap.appendChild(vHead);

      var mRow = document.createElement("div");
      mRow.className = "dd-vault-grid";
      for (var mi = 0; mi < D.MOUNTS.length; mi++) {
        (function (mt) {
          var owned = dd.collection.mounts.indexOf(mt.id) !== -1;
          var active = dd.equippedMount === mt.id;
          var card = document.createElement("button");
          card.className = "dd-vault-card" + (owned ? "" : " locked") + (active ? " active" : "");
          card.style.borderColor = active ? mt.col : "";
          var artHtml = '<img src="' + mt.sprite + '" alt="' + mt.name + '" />';
          card.innerHTML =
            '<div class="dd-vault-art">' + artHtml + (active ? '<span class="dd-comp-check">✓</span>' : '') + '</div>' +
            '<b style="color:' + (owned ? mt.col : "#78716c") + '">' + mt.name + '</b>' +
            '<span>' + (owned ? (active ? "SUMMONED" : "TAP TO MOUNT") : ("🔒 " + mt.source)) + '</span>';
          card.addEventListener("click", function (e) {
            e.stopPropagation();
            if (!owned) return;
            dd.equippedMount = active ? null : mt.id;
            persist(); renderDrawer(); updateHud();
          });
          mRow.appendChild(card);
        })(D.MOUNTS[mi]);
      }
      vWrap.appendChild(mRow);

      var tRow = document.createElement("div");
      tRow.className = "dd-vault-grid";
      for (var ti2 = 0; ti2 < D.TRANSMOGS.length; ti2++) {
        (function (tm) {
          var owned = dd.collection.transmogs.indexOf(tm.id) !== -1;
          var active = dd.equippedTransmog === tm.id;
          var card = document.createElement("button");
          card.className = "dd-vault-card" + (owned ? "" : " locked") + (active ? " active" : "");
          card.style.borderColor = active ? tm.col : "";
          var artHtml = '<img src="' + tm.sprite + '" alt="' + tm.name + '" />';
          card.innerHTML =
            '<div class="dd-vault-art">' + artHtml + (active ? '<span class="dd-comp-check">✓</span>' : '') + '</div>' +
            '<b style="color:' + (owned ? tm.col : "#78716c") + '">' + tm.name + '</b>' +
            '<span>' + (owned ? (active ? "TRANSMOG ON" : "WEAR LOOK") : ("🔒 " + tm.source)) + '</span>';
          card.addEventListener("click", function (e) {
            e.stopPropagation();
            if (!owned) return;
            dd.equippedTransmog = active ? null : tm.id;
            persist(); renderDrawer(); updateHud();
          });
          tRow.appendChild(card);
        })(D.TRANSMOGS[ti2]);
      }
      vWrap.appendChild(tRow);
      body.appendChild(vWrap);
    } else if (drawerTab === "codex") {
      // CODEX: Daily Bounties + Act I–V Bestiary (50 Gatekeepers + Biome Monsters)
      var cWrap = document.createElement("div");
      cWrap.className = "dd-codex-wrap";

      var bData = ensureBounties();
      var bHead = document.createElement("div");
      bHead.className = "dd-codex-head";
      bHead.innerHTML = '<b>⚔ DAILY BOUNTIES</b><span>' + host.escapeHtml(bData.day) + ' · Resets at local midnight</span>';
      cWrap.appendChild(bHead);

      var bRow = document.createElement("div");
      bRow.className = "dd-bounty-row";
      for (var bi0 = 0; bi0 < bData.list.length; bi0++) {
        (function (bItem) {
          var done = bItem.prog >= bItem.goal;
          var pct = Math.min(100, Math.round((bItem.prog / Math.max(1, bItem.goal)) * 100));
          var card = document.createElement("div");
          card.className = "dd-bounty-card" + (bItem.claimed ? " claimed" : (done ? " ready" : ""));
          card.innerHTML =
            '<div class="dd-bounty-lbl">' + host.escapeHtml(bItem.label) + '</div>' +
            '<div class="dd-bounty-bar"><div class="dd-bounty-fill" style="width:' + pct + '%"></div></div>' +
            '<div class="dd-bounty-foot">' +
              '<span>' + bItem.prog + '/' + bItem.goal + ' · ' + bItem.gold + 'G + ' + bItem.shards + '✦</span>' +
              (bItem.claimed
                ? '<span class="dd-bounty-done">✓ CLAIMED</span>'
                : (done
                  ? '<button class="dd-act-btn gold dd-bounty-claim" type="button">CLAIM</button>'
                  : '<span class="dd-bounty-wip">IN PROGRESS</span>')) +
            '</div>';
          var clBtn = card.querySelector(".dd-bounty-claim");
          if (clBtn) {
            clBtn.addEventListener("click", function (e) {
              e.stopPropagation();
              if (bItem.claimed || bItem.prog < bItem.goal) return;
              bItem.claimed = true;
              dd.gold += bItem.gold;
              dd.shards += bItem.shards;
              sfx("bounty");
              pushPop(480, 170, "✦ BOUNTY CLAIMED: +" + bItem.gold + "G · +" + bItem.shards + " SHARDS!", "#fde047", 2.4, true);
              persist(); renderDrawer(); updateHud();
            });
          }
          bRow.appendChild(card);
        })(bData.list[bi0]);
      }
      cWrap.appendChild(bRow);

      var compActs = completedBestiaryActs();
      var bossesMap = (dd.bestiary && dd.bestiary.bosses) || {};
      var enemiesMap = (dd.bestiary && dd.bestiary.enemies) || {};
      var totalBossesSlain = Object.keys(bossesMap).length;
      var totalEnemiesSlain = Object.keys(enemiesMap).length;

      var bestHead = document.createElement("div");
      bestHead.className = "dd-codex-head";
      bestHead.innerHTML =
        '<b>📖 BESTIARY (' + totalBossesSlain + '/50 BOSSES · ' + totalEnemiesSlain + ' FOES)</b>' +
        '<span style="color:#34d399">ACT BONUS: +' + (compActs * 2) + '% ATK · +' + (compActs * 5) + '% GOLD (' + compActs + '/5 ACTS)</span>';
      cWrap.appendChild(bestHead);

      var cActs = D.ACTS || [{ id: 1, name: "ACT I" }];
      var cActBar = document.createElement("div");
      cActBar.className = "dd-act-bar";
      for (var cai = 0; cai < cActs.length; cai++) {
        (function (ac) {
          var ab = document.createElement("button");
          ab.className = "dd-act-tab" + (codexAct === ac.id ? " active" : "");
          ab.textContent = ac.name;
          ab.addEventListener("click", function (e) {
            e.stopPropagation();
            codexAct = ac.id;
            renderDrawer();
          });
          cActBar.appendChild(ab);
        })(cActs[cai]);
      }
      cWrap.appendChild(cActBar);

      var cGrid = document.createElement("div");
      cGrid.className = "dd-bestiary-grid";
      for (var cbi = 0; cbi < D.BIOMES.length; cbi++) {
        var cbm = D.BIOMES[cbi];
        if ((cbm.act || 1) !== codexAct) continue;
        if (cbm.boss) {
          var bCnt = bossesMap[cbm.boss.name] || 0;
          var bTrait = D.BOSS_TRAITS[cbm.boss.trait] || D.BOSS_TRAITS.armored;
          var bCard = document.createElement("div");
          bCard.className = "dd-best-card boss" + (bCnt > 0 ? " seen" : " unseen");
          bCard.innerHTML =
            '<div class="dd-best-art"><img src="' + cbm.boss.sprite + '" alt="" /></div>' +
            '<div class="dd-best-name">' + (bCnt > 0 ? host.escapeHtml(cbm.boss.name) : "??? (GATEKEEPER)") + '</div>' +
            '<div class="dd-best-sub" style="color:' + bTrait.col + '">' + bTrait.ico + ' ' + bTrait.label + (bCnt > 0 ? (' · ×' + bCnt) : '') + '</div>';
          cGrid.appendChild(bCard);
        }
        var bEn = Array.isArray(cbm.enemies) ? cbm.enemies : [];
        var bSprs = cbm.enemySprites || {};
        var mKeys = ["brute", "swarmer", "cultist"];
        for (var mk = 0; mk < mKeys.length; mk++) {
          var mName = bEn[mk];
          if (!mName) continue;
          var mCnt = enemiesMap[mName] || 0;
          var mCard = document.createElement("div");
          mCard.className = "dd-best-card" + (mCnt > 0 ? " seen" : " unseen");
          mCard.innerHTML =
            '<div class="dd-best-art"><img src="' + (bSprs[mKeys[mk]] || D.ENEMY_SPRITES[mKeys[mk]]) + '" alt="" /></div>' +
            '<div class="dd-best-name">' + (mCnt > 0 ? host.escapeHtml(mName) : "???") + '</div>' +
            '<div class="dd-best-sub">' + (mCnt > 0 ? ('SLAIN ×' + mCnt) : host.escapeHtml(cbm.name)) + '</div>';
          cGrid.appendChild(mCard);
        }
      }
      cWrap.appendChild(cGrid);
      body.appendChild(cWrap);
    } else {
      // REALMS: Compact Crown Toggle + 2x4 Painted Biome Banners
      var rWrap = document.createElement("div");
      rWrap.className = "dd-realms-wrap";

      if (dd.legacyRelic) {
        var lr = dd.legacyRelic;
        var leg = document.createElement("div");
        leg.className = "dd-legacy-strip";
        leg.innerHTML =
          '<span>👑 <b>' + D.LEGACY_RELIC.name + '</b> · Old Spire Floor ' + lr.oldFloor + ' · ' + lr.oldBosses + ' Bosses</span>' +
          '<button class="dd-auto-pill' + (lr.active ? " on" : "") + '">' + (lr.active ? "CROWN ON" : "CROWN OFF") + '</button>';
        leg.querySelector("button").addEventListener("click", function (e) {
          e.stopPropagation();
          lr.active = !lr.active;
          persist(); renderDrawer();
        });
        rWrap.appendChild(leg);
      }

      // Act I–V filter strip (10 Realms per Act = 50 Realms total!)
      var acts = D.ACTS || [{ id: 1, name: "ACT I" }];
      var actBar = document.createElement("div");
      actBar.className = "dd-act-bar";
      for (var ai = 0; ai < acts.length; ai++) {
        (function (ac) {
          var ab = document.createElement("button");
          ab.className = "dd-act-tab" + (realmAct === ac.id ? " active" : "");
          ab.textContent = ac.name;
          ab.addEventListener("click", function (e) {
            e.stopPropagation();
            realmAct = ac.id;
            renderDrawer();
          });
          actBar.appendChild(ab);
        })(acts[ai]);
      }
      rWrap.appendChild(actBar);

      var actSetInfo = getActSet(realmAct);
      if (actSetInfo) {
        var asStrip = document.createElement("div");
        asStrip.className = "dd-act-set-hint";
        asStrip.innerHTML =
          '<b style="color:' + actSetInfo.col + '">✦ ' + actSetInfo.name.toUpperCase() + ' SET</b>' +
          '<span>(2) ' + actSetInfo.bonus2 + ' · (4) ' + actSetInfo.bonus4 + '</span>';
        rWrap.appendChild(asStrip);
      }

      var rGrid = document.createElement("div");
      rGrid.className = "dd-realms-grid";
      var curBiomeId = activeBiome().id;
      for (var bi = 0; bi < D.BIOMES.length; bi++) {
        (function (idx, bm) {
          if ((bm.act || 1) !== realmAct) return;
          var startD = idx * 5 + 1;
          var unlocked = dd.maxDepth >= startD || (dd.ascension > 0) || idx <= 1;
          var bt = D.BOSS_TRAITS[bm.boss.trait] || D.BOSS_TRAITS.armored;
          var isCur = bm.id === curBiomeId;
          var btn = document.createElement("button");
          btn.className = "dd-realm-banner" + (isCur ? " active" : "") + (unlocked ? "" : " locked");
          btn.style.backgroundImage = "url('" + bm.bg + "'), linear-gradient(120deg, " + bm.palette.sky + ", " + bm.palette.mid + ")";
          btn.innerHTML =
            '<div><div class="dd-rb-name">' + bm.name + '</div>' +
            '<div class="dd-rb-boss" style="color:' + bt.col + '">' + bm.boss.name + ' · ' + bt.label + '</div></div>' +
            '<span class="dd-rb-depth">' + (isCur ? "HERE" : (unlocked ? ("D" + startD + "–" + (startD + 4)) : "🔒")) + '</span>';
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (!unlocked || isCur) return;
            dd.depth = startD;
            dd.stage = 1;
            dd.farmingGate = false;
            spawnWave(host.getSize().w);
            toggleDrawer(false);
            persist(); updateHud();
          });
          rGrid.appendChild(btn);
        })(bi, D.BIOMES[bi]);
      }
      rWrap.appendChild(rGrid);
      body.appendChild(rWrap);
    }
  }

  function applyLoaded(d) {
    if (!d) return;
    if (d.v === 3 && d.gear && d.gear.weapon) {
      dd.depth = Math.max(1, d.depth || 1);
      dd.maxDepth = Math.max(dd.depth, d.maxDepth || dd.depth);
      dd.stage = Math.max(1, Math.min(3, d.stage || 1));
      dd.ascension = d.ascension || 0;
      dd.farmingGate = !!d.farmingGate;
      dd.lastWipeHint = d.lastWipeHint || "";
      dd.lastWipeBoss = d.lastWipeBoss || "";
      dd.gold = d.gold || 120;
      dd.shards = typeof d.shards === "number" ? d.shards : 25;
      dd.xp = d.xp || 0;
      dd.lvl = Math.max(1, d.lvl || 1);
      dd.bosses = d.bosses || 0;
      dd.heroClass = d.heroClass || "sunblade";
      dd.companions = Array.isArray(d.companions) && d.companions.length ? d.companions.slice(0, 2) : ["dawnpriestess", "ironwright"];
      dd.autoCast = d.autoCast !== false;
      dd.stance = d.stance || "fury";
      dd.activeBoon = d.activeBoon || null;
      dd.eliteNext = !!d.eliteNext;
      dd.collection = d.collection && Array.isArray(d.collection.mounts)
        ? { mounts: d.collection.mounts.slice(), transmogs: Array.isArray(d.collection.transmogs) ? d.collection.transmogs.slice() : [] }
        : { mounts: [], transmogs: [] };
      dd.equippedMount = d.equippedMount || null;
      dd.equippedTransmog = d.equippedTransmog || null;
      dd.gear = d.gear;
      dd.satchel = Array.isArray(d.satchel) ? d.satchel.slice(0, 6) : [];
      dd.combatSpeed = d.combatSpeed === 2 ? 2 : 1;
      dd.loadouts = (Array.isArray(d.loadouts) && d.loadouts.length === 3) ? d.loadouts.slice(0, 3) : [null, null, null];
      dd.bestiary = (d.bestiary && typeof d.bestiary === "object")
        ? { bosses: d.bestiary.bosses || {}, enemies: d.bestiary.enemies || {} }
        : { bosses: {}, enemies: {} };
      dd.bounties = (d.bounties && typeof d.bounties === "object") ? d.bounties : { day: "", list: [] };
      ensureBounties();
      if (d.legacyRelic) dd.legacyRelic = d.legacyRelic;
      if ((dd.ascension > 0 || dd.maxDepth >= 50) && dd.collection.mounts.length === 0) {
        unlockMount("hawkstrider");
      }
      for (var gs = 0; gs < D.GEAR_SLOTS.length; gs++) {
        var gIt = dd.gear[D.GEAR_SLOTS[gs]];
        if (gIt && gIt.setId) unlockTransmog(gIt.setId);
      }

      // Offline Expedition Chest (up to 12h away)
      if (d.lastSaveTs && (Date.now() - d.lastSaveTs) > 90000) {
        var minsAway = Math.min(720, (Date.now() - d.lastSaveTs) / 60000);
        var offG = Math.round(minsAway * (18 + dd.depth * 8));
        var offS = Math.max(1, Math.round(minsAway * 0.16));
        dd.gold += offG; dd.shards += offS;
        persist();
        pushPop(480, 175, "EXPEDITION CHEST: +" + offG.toLocaleString() + "G · +" + offS + " SHARDS", "#fde047", 3.4, true);
      }
    } else if (typeof d.floor === "number") {
      // Clean fresh start into SUNSPIRE v3 while awarding Ben's permanent Legacy Cosmetic Relic!
      dd.legacyRelic = {
        id: D.LEGACY_RELIC.id,
        active: true,
        oldFloor: d.floor || 246,
        oldLvl: d.lvl || 182,
        oldBosses: d.bosses || 49
      };
      persist();
      pushPop(480, 165, "✦ GRANTED: CROWN OF THE FIRST SPIRE (COSMETIC)", "#fde047", 3.8, true);
    }
    hero.hp = heroStats().maxHp;
    updateHud();
  }

  function persist() {
    dd.lastSaveTs = Date.now();
    host.saveGame("desk_dungeon", dd);
  }

  function showRuneTooltip(id, title, body) {
    if (!tipEl) return;
    if (activeTipId === id) {
      activeTipId = null;
      tipEl.classList.add("hidden");
      return;
    }
    activeTipId = id;
    tipEl.innerHTML = "<b>" + host.escapeHtml(title) + "</b>" + host.escapeHtml(body);
    tipEl.classList.remove("hidden");
  }

  function updateHud() {
    if (!hudEl) return;
    var bm = activeBiome();
    var cls = getHeroClass(dd.heroClass);
    var flags = (host && host.getLife().flags) || {};
    var sfEra = (host && host.getLife().profile && host.getLife().profile.starforge_era) || 0;
    var q = function (sel) { return hudEl.querySelector(sel); };

    q(".dd-biome-title").textContent = bm.name;
    q(".dd-depth-tag").textContent = "DEPTH " + dd.depth + "-" + dd.stage + (dd.ascension > 0 ? (" · T" + dd.ascension) : "");
    q(".dd-val-hero").textContent = cls.name + " LV." + dd.lvl;
    q(".dd-val-gold").textContent = Math.floor(dd.gold).toLocaleString();
    q(".dd-val-shards").textContent = String(dd.shards || 0);

    // Compact Etched Rune Medallions (replace wide neon pills!)
    var runes = q(".dd-runes");
    var activeRunes = [];
    if (flags.blood_moon) activeRunes.push({ id: "blood", ico: "☽", cls: "blood", title: "BLOOD MOON (12 AM – 5 AM)", desc: "Late-night event active right now: 2x Gold, higher Trait Gear rarity, and +20% Boss HP." });
    if (flags.solar_noon) activeRunes.push({ id: "solar", ico: "☀", cls: "active", title: "SOLAR ZENITH (11 AM – 2 PM)", desc: "Midday sun empowers your party: +15% Hero Crit Chance." });
    if (flags.golden_hour) activeRunes.push({ id: "golden", ico: "🌅", cls: "active", title: "GOLDEN HOUR (5 PM – 8 PM)", desc: "Evening blaze boosts fortune & tempo: +25% Gold and +10% Hero Attack Speed." });
    if (flags.weekend_raid) activeRunes.push({ id: "wknd", ico: "⚔", cls: "active", title: "WEEKEND CRUSADE (SAT–SUN)", desc: "Weekend bounty active: +50% Bonus Shards from every Gatekeeper Boss." });
    if (flags.coding_overclock) activeRunes.push({ id: "code", ico: "✦", cls: "active", title: "TECHNOMANCER FOCUS", desc: "IDE/Coding detected on Hyperion: +10% Hero Crit Chance." });
    if (flags.gpu_overdrive) activeRunes.push({ id: "gpu", ico: "⚔", cls: "active", title: "COMBAT FOCUS", desc: "Active game detected on Hyperion: +15% Hero Attack Speed." });
    if (flags.discord_party) activeRunes.push({ id: "disc", ico: "🛡", cls: "active", title: "SQUAD VOICE ACTIVE", desc: "Active Discord voice session detected on Hyperion." });
    if (dd.activeBoon) {
      var bn0 = getBoonById(dd.activeBoon);
      if (bn0) activeRunes.push({ id: "boon", ico: bn0.ico, cls: "active", title: "SUNWELL BOON: " + bn0.name.toUpperCase(), desc: bn0.desc });
    }
    if (dd.eliteNext) {
      activeRunes.push({ id: "elite", ico: "☠", cls: "blood", title: "ELITE GAUNTLET ACTIVE", desc: "Foes have +50% HP this Biome, but drop guaranteed Set Pieces & 2x Boss Shards!" });
    }
    if (dd.legacyRelic && dd.legacyRelic.active) activeRunes.push({ id: "crown", ico: "👑", cls: "active", title: D.LEGACY_RELIC.name, desc: "Cosmetic relic honoring your archived Phase 1 run (Floor " + dd.legacyRelic.oldFloor + " · " + dd.legacyRelic.oldBosses + " Bosses)." });

    var rKey = activeRunes.map(function (r) { return r.id; }).join(",");
    if (runes.getAttribute("data-key") !== rKey) {
      runes.setAttribute("data-key", rKey);
      runes.innerHTML = "";
      for (var ri = 0; ri < activeRunes.length; ri++) {
        (function (rn) {
          var b = document.createElement("button");
          b.className = "dd-rune-btn " + rn.cls;
          b.textContent = rn.ico;
          b.title = rn.title;
          b.addEventListener("click", function (e) { e.stopPropagation(); showRuneTooltip(rn.id, rn.title, rn.desc); });
          runes.appendChild(b);
        })(activeRunes[ri]);
      }
    }

    // Boss Gatekeeper Farm Bar
    if (gateEl) {
      gateEl.classList.toggle("hidden", !dd.farmingGate);
      if (dd.farmingGate) {
        gateEl.querySelector(".dd-gate-txt").innerHTML =
          "<b>CAMPED AT GATEKEEPER: " + host.escapeHtml(dd.lastWipeBoss || bm.boss.name) + "</b>" +
          "<small>" + host.escapeHtml(dd.lastWipeHint || "Farming loot & shards safely. Swap gear or companions in Camp, then challenge!") + "</small>";
      }
    }

    // Diablo Health & Ultimate Orbs
    var hpPct = Math.max(0, Math.min(100, (hero.hp / Math.max(1, hero.maxHp)) * 100));
    var ultPct = Math.max(0, Math.min(100, hero.ult));
    q(".dd-orb-fill.hp").style.height = hpPct.toFixed(1) + "%";
    q(".dd-orb-hp-txt").textContent = fmtNum(Math.max(0, hero.hp));
    q(".dd-orb-fill.ult").style.height = ultPct.toFixed(1) + "%";
    q(".dd-orb-fill.ult").classList.toggle("full", ultPct >= 90);
    q(".dd-orb-ult-txt").textContent = Math.round(ultPct) + "%";

    // Bottom Stone Bar Slots: Camp, Live 3-Way Stance, Boss Scout, Realms!
    var readyBounties = unclaimedBounties();
    var pip = q(".dd-loot-pip");
    var totalPip = unseenLoot + readyBounties;
    pip.textContent = "+" + totalPip;
    pip.classList.toggle("hidden", totalPip <= 0);
    if (drawerEl) {
      var codexBtn = drawerEl.querySelector("[data-tab='codex']");
      if (codexBtn) codexBtn.textContent = readyBounties > 0 ? ("CODEX (" + readyBounties + ")") : "CODEX";
    }
    renderDpsPanel();

    var bSt = q("[data-act='stance']"), bSc = q("[data-act='scout']"), bBio = q("[data-act='biomes']");
    var stObj = getStance();
    if (bSt) {
      bSt.querySelector("b").textContent = stObj.ico + " " + stObj.name;
      bSt.querySelector("small").textContent = stObj.short;
      bSt.style.borderColor = stObj.col;
    }
    var bInfo = getBossCounterInfo();
    if (bSc) {
      bSc.querySelector("b").textContent = bInfo.bt.ico + " " + bInfo.bt.label;
      bSc.querySelector("small").textContent = bInfo.countered ? "✓ COUNTERED" : "⚠ SCOUT COUNTER";
      bSc.style.borderColor = bInfo.countered ? "#34d399" : "#f59e0b";
    }
    if (bBio) {
      bBio.querySelector("small").textContent = dd.companions.map(function (c) { return getCompanion(c).shortName; }).join(" + ");
    }
  }

  function buildDom() {
    hudEl = document.createElement("div");
    hudEl.className = "dd-fantasy hidden";
    hudEl.innerHTML =
      '<div class="dd-banner">' +
        '<div class="dd-banner-left">' +
          '<span class="dd-biome-title">THE GILDED CANOPY</span>' +
          '<span class="dd-depth-tag">DEPTH 1-1</span>' +
        '</div>' +
        '<div class="dd-res-strip">' +
          '<span class="dd-res-item"><em>HERO</em><b class="dd-val-hero">SUNBLADE LV.1</b></span>' +
          '<span class="dd-res-item gold"><em>GOLD</em><b class="dd-val-gold">120</b></span>' +
          '<span class="dd-res-item shards"><em>SHARDS</em><b class="dd-val-shards">25</b></span>' +
        '</div>' +
        '<div class="dd-runes" data-key=""></div>' +
      '</div>' +
      '<div class="dd-tooltip hidden"></div>' +
      '<div class="dd-dps-panel hidden"></div>' +
      '<div class="dd-scout-wrap hidden"></div>' +
      '<div class="dd-cross-wrap hidden"></div>' +
      '<div class="dd-gate-bar hidden">' +
        '<div class="dd-gate-txt"></div>' +
        '<button class="dd-gate-btn" data-act="challenge_boss">⚔ CHALLENGE BOSS</button>' +
      '</div>' +
      '<div class="dd-stone-bar">' +
        '<div class="dd-orb-wrap"><div class="dd-orb-fill hp"></div><div class="dd-orb-gloss"></div><div class="dd-orb-lbl"><span class="dd-orb-hp-txt">160</span><small>LIFE</small></div></div>' +
        '<div class="dd-stone-tray">' +
          '<button class="dd-slot-btn ready" data-act="camp"><b>⚔ CAMP & GEAR</b><small>ARMORY · VAULT</small><span class="dd-loot-pip hidden">+0</span></button>' +
          '<button class="dd-slot-btn ready" data-act="stance"><b>⚔ FURY</b><small>+35% DMG · FAST</small></button>' +
          '<button class="dd-slot-btn ready" data-act="scout"><b>🛡 IRONCLAD</b><small>SCOUT COUNTER</small></button>' +
          '<button class="dd-slot-btn ready" data-act="biomes"><b>❖ REALMS</b><small>LYRA + BORIN</small></button>' +
        '</div>' +
        '<div class="dd-orb-wrap"><div class="dd-orb-fill ult"></div><div class="dd-orb-gloss"></div><div class="dd-orb-lbl"><span class="dd-orb-ult-txt">0%</span><small>ULT</small></div></div>' +
      '</div>';

    tipEl = hudEl.querySelector(".dd-tooltip");
    tipEl.addEventListener("click", function (e) { e.stopPropagation(); activeTipId = null; tipEl.classList.add("hidden"); });
    gateEl = hudEl.querySelector(".dd-gate-bar");
    scoutEl = hudEl.querySelector(".dd-scout-wrap");
    crossEl = hudEl.querySelector(".dd-cross-wrap");
    dpsEl = hudEl.querySelector(".dd-dps-panel");

    var btns = hudEl.querySelectorAll("[data-act]");
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener("click", function (e) { e.stopPropagation(); castAction(b.getAttribute("data-act")); });
      })(btns[i]);
    }

    drawerEl = document.createElement("div");
    drawerEl.className = "dd-drawer hidden";
    drawerEl.innerHTML =
      '<div class="dd-drawer-head">' +
        '<div class="dd-drawer-tabs">' +
          '<button class="dd-dtab active" data-tab="armory">ARMORY</button>' +
          '<button class="dd-dtab" data-tab="party">PARTY</button>' +
          '<button class="dd-dtab" data-tab="vault">VAULT</button>' +
          '<button class="dd-dtab" data-tab="codex">CODEX</button>' +
          '<button class="dd-dtab" data-tab="chronicle">REALMS</button>' +
        '</div>' +
        '<button class="dd-close-x dd-drawer-close" aria-label="Close">✕</button>' +
      '</div>' +
      '<div class="dd-drawer-scroll"></div>';

    var dtabs = drawerEl.querySelectorAll(".dd-dtab");
    for (var ti = 0; ti < dtabs.length; ti++) {
      (function (tb) {
        tb.addEventListener("click", function (e) {
          e.stopPropagation();
          drawerTab = tb.getAttribute("data-tab");
          renderDrawer();
        });
      })(dtabs[ti]);
    }
    drawerEl.querySelector(".dd-drawer-close").addEventListener("click", function (e) {
      e.stopPropagation();
      toggleDrawer(false);
    });
    hudEl.appendChild(drawerEl);
    host.getStage().appendChild(hudEl);
  }

  // ---- STAGED 2.5D HERO RENDERER (Darkest Dungeon Planted Stance + Dash-Strike) ----
  function drawHeroPuppet(ctx, x, y, sc, cls, t) {
    var dur = hero.swingDur || 0.28;
    var swingP = hero.swingT > 0 ? Math.max(0, Math.min(1, 1 - hero.swingT / dur)) : 0;
    var windBack = (hero.swingT > 0 && swingP < 0.20) ? (-10 * (swingP / 0.20)) : 0;
    var rx = x + (hero.dashX || 0) + windBack;
    var ry = y + (hero.dashY || 0);
    var dashing = Math.abs(hero.dashX || 0) > 16;

    // Clean grounded 2.5D contact shadow (zero floating geometric circles/banners!)
    ctx.fillStyle = "rgba(0,0,0,0.54)";
    ctx.beginPath(); ctx.ellipse(rx, ry + 3, 36 * sc, 9 * sc, 0, 0, Math.PI * 2); ctx.fill();

    // Soft feathered glow only when wearing an Act Set Transmog or Golden Barrier
    var tmog = activeHeroTransmog();
    if (tmog && sprGold) {
      ctx.globalAlpha = 0.22 + 0.06 * Math.sin(t * 0.0025);
      ctx.drawImage(sprGold, rx - 52 * sc, ry - 102 * sc, 104 * sc, 104 * sc);
      ctx.globalAlpha = 1;
    }

    // Astral Pierce aura when Celestial Crown (4pc) charges are active
    if (hero.astralCharges > 0 && sprEmerald) {
      ctx.globalAlpha = 0.34 + 0.10 * Math.sin(t * 0.006);
      ctx.drawImage(sprEmerald, rx - 50 * sc, ry - 98 * sc, 100 * sc, 100 * sc);
      ctx.globalAlpha = 1;
    }

    // Golden Barrier Dome if active
    if (hero.barrier > 0 && sprGold) {
      ctx.globalAlpha = 0.58;
      ctx.drawImage(sprGold, rx - 58 * sc, ry - 108 * sc, 116 * sc, 116 * sc);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(253,224,71,0.55)"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(rx, ry - 50 * sc, 48 * sc, 0, Math.PI * 2); ctx.stroke();
    }

    // Physical Transmog Armor Sprite swap (uses painted Set Armor .webp when equipped/active!)
    var spr = (tmog && getImg(tmog.sprite)) || getImg(cls.sprite);
    var sprH = 108 * sc;
    if (spr) {
      var sprW = sprH * (spr.naturalWidth / Math.max(1, spr.naturalHeight));
      var tilt = Math.sin(t * 0.0018) * 0.010;
      if (hero.swingT > 0) {
        tilt = swingP < 0.25 ? -0.10 * (swingP / 0.25) : (0.14 * (1 - swingP));
      } else if (hero.hurtT > 0) {
        tilt = -0.08;
      }
      ctx.save();
      ctx.translate(Math.round(rx), Math.round(ry + 2));
      ctx.rotate(tilt);
      var breathe = 1 + Math.sin(t * 0.0022) * 0.014;
      ctx.scale(1 - (breathe - 1) * 0.3, breathe);
      if (hero.hurtT > 0) ctx.globalAlpha = 0.78;
      ctx.drawImage(spr, -sprW * 0.5, -sprH, sprW, sprH);
      ctx.restore();
      if (hero.hurtT > 0 && sprBlood) {
        ctx.globalAlpha = 0.45;
        ctx.drawImage(sprBlood, rx - 46, ry - 94, 92, 92);
        ctx.globalAlpha = 1;
      }
    } else {
      ctx.fillStyle = cls.col;
      ctx.fillRect(rx - 18, ry - 62, 36, 56);
      ctx.fillStyle = cls.trim;
      ctx.fillRect(rx - 14, ry - 82, 28, 20);
    }

    // Tapered Crescent Energy Slash tinted to Equipped Weapon Trait (zero resting dots!)
    var wGear = dd.gear.weapon;
    if (hero.swingT > 0 && swingP >= 0.18) {
      var fade = Math.max(0, 1 - (swingP - 0.18) / 0.82);
      var aStart = -1.25 + swingP * 0.50;
      var aEnd = -0.15 + swingP * 1.30;
      var slashCol = hero.astralCharges > 0 ? "#38bdf8" : (wGear ? getTrait("weapon", wGear.trait).col : cls.trim);
      drawCrescentBlade(ctx, rx + 28 * sc, ry - 50 * sc, 48 * sc, aStart, aEnd, slashCol, fade * 0.82);
    }

    // Legacy Cosmetic Relic: Floating Golden Crown above Hero!
    if (dd.legacyRelic && dd.legacyRelic.active) {
      var cy = ry - sprH - 10 + Math.sin(t * 0.005) * 2.2;
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rx - 10, cy + 6);
      ctx.lineTo(rx - 12, cy - 3);
      ctx.lineTo(rx - 5, cy + 1);
      ctx.lineTo(rx, cy - 6);
      ctx.lineTo(rx + 5, cy + 1);
      ctx.lineTo(rx + 12, cy - 3);
      ctx.lineTo(rx + 10, cy + 6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // Compact 3-hit Combo Pips under Hero anchor
    for (var cp = 0; cp < 3; cp++) {
      ctx.fillStyle = cp < (hero.combo === 0 ? 3 : hero.combo) ? (cp === 2 ? "#fde047" : cls.trim) : "rgba(255,255,255,0.22)";
      ctx.fillRect(x - 16 + cp * 12, y + 11, 9, 3.5);
    }
  }

  // ---- STAGED 2.5D GUILD COMPANION (Planted Terrace Stance + Cast Step) ----
  function drawCompanion(ctx, x, y, sc, comp, animT, t) {
    var castStep = animT > 0 ? Math.sin(Math.min(1, animT * 2.2) * Math.PI) : 0;
    var cx = x + castStep * 14;
    var cy = y;

    if (animT > 0 && sprGold) {
      ctx.globalAlpha = Math.min(0.85, animT * 1.8);
      ctx.drawImage(sprGold, cx - 42 * sc, cy - 84 * sc, 84 * sc, 84 * sc);
      ctx.globalAlpha = 1;
    }

    ctx.fillStyle = "rgba(0,0,0,0.52)";
    ctx.beginPath(); ctx.ellipse(cx, cy + 2, 26 * sc, 6.5 * sc, 0, 0, Math.PI * 2); ctx.fill();

    var spr = getImg(comp.sprite);
    var sprH = (comp.id === "ironwright" ? 76 : 88) * sc;
    if (spr) {
      var sprW = sprH * (spr.naturalWidth / Math.max(1, spr.naturalHeight));
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy + 2));
      ctx.rotate(animT > 0 ? (0.12 * castStep) : (Math.sin(t * 0.0026 + x) * 0.012));
      var breathe = 1 + Math.sin(t * 0.0036 + x * 0.05) * 0.020;
      ctx.scale(1 - (breathe - 1) * 0.3, breathe);
      ctx.drawImage(spr, -sprW * 0.5, -sprH, sprW, sprH);
      ctx.restore();
    } else {
      ctx.fillStyle = comp.col; ctx.fillRect(cx - 10, cy - 36, 20, 28);
      ctx.fillStyle = comp.trim; ctx.fillRect(cx - 8, cy - 48, 16, 12);
    }

    ctx.font = "700 9.5px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillStyle = animT > 0 ? "#fde047" : "#f3e7d0";
    ctx.fillText(comp.shortName, cx, cy + 14);
  }

  // ---- STAGED 2.5D ENEMIES & BOSSES (Portal/Drop/Stride Entrance + Weighted Stance) ----
  function drawEnemy(ctx, en, pal, t) {
    var s = en.sz;
    var sc = en.depthScale || 1.0;
    var ph = en.phase || 0;
    var spFrac = en.spawnT > 0 ? Math.max(0, Math.min(1, en.spawnT / (en.spawnDur || 0.5))) : 0;
    var enterOffX = (en.spawnMode === "stride" && spFrac > 0) ? (spFrac * 62) : 0;
    var enterAlpha = spFrac > 0 ? Math.max(0.05, 1 - spFrac * 0.92) : 1;

    var ex = Math.round(en.x + enterOffX + (en.kbX || 0) - (en.lungeX || 0));
    var ey = Math.round(en.y + (en.lungeY || 0) - (en.jumpY || 0));

    // Arcane Rift Portal Entrance VFX for Cultists & Arcane Bosses!
    if (en.spawnMode === "portal" && spFrac > 0) {
      if (sprVoid) {
        ctx.globalAlpha = spFrac * 0.9;
        ctx.drawImage(sprVoid, ex - 60 * sc, en.y - 110 * sc, 120 * sc, 120 * sc);
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = "rgba(192, 132, 252, " + (spFrac * 0.85).toFixed(2) + ")";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(ex, en.y + 2, (1 - spFrac * 0.4) * 44 * sc, 10 * sc, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (en.boss && en.enraged && sprBlood) {
      ctx.globalAlpha = 0.70 + 0.25 * Math.sin(t * 0.012);
      ctx.drawImage(sprBlood, ex - 96, ey - 150, 192, 160);
      ctx.globalAlpha = 1;
    }

    var shScale = Math.max(0.40, 1 - (en.jumpY || 0) / 150) * sc;
    ctx.globalAlpha = enterAlpha;
    ctx.fillStyle = "rgba(0,0,0,0.52)";
    ctx.beginPath(); ctx.ellipse(ex, en.y + 3, (en.boss ? 50 : 31) * shScale, (en.boss ? 11 : 7.5) * shScale, 0, 0, Math.PI * 2); ctx.fill();

    var spr = getImg(en.sprite) || getImg(D.ENEMY_SPRITES && D.ENEMY_SPRITES[en.boss ? "boss" : en.arch]);
    var sprH = (en.boss ? 150 : (en.arch === "brute" ? 104 : (en.arch === "cultist" ? 98 : 78))) * sc;

    if (spr) {
      var sprW = sprH * (spr.naturalWidth / Math.max(1, spr.naturalHeight));
      // Lunge afterimage on Boss Slams & melee lunges
      if ((en.lungeX || 0) > 18) {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.drawImage(spr, en.x - sprW * 0.5, en.y - sprH + 2, sprW, sprH);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(ex, ey + 2);
      if ((en.jumpY || 0) > 6) ctx.rotate(-0.16);
      else if ((en.lungeX || 0) > 6) ctx.rotate(-0.15);
      else if ((en.kbX || 0) > 3) ctx.rotate(Math.min(0.22, en.kbX * 0.013));
      else ctx.rotate(Math.sin(t * 0.0028 + ph) * 0.014);
      var breathe = 1 + Math.sin(t * 0.0034 + ph) * 0.022;
      ctx.scale(1 - (breathe - 1) * 0.3, breathe);
      ctx.globalAlpha = en.hurtT > 0 ? enterAlpha * 0.68 : enterAlpha;
      ctx.drawImage(spr, -sprW * 0.5, -sprH, sprW, sprH);
      ctx.restore();
      ctx.globalAlpha = 1;
      if (en.hurtT > 0 && sprGold) {
        ctx.globalAlpha = 0.72;
        ctx.drawImage(sprGold, ex - 42, ey - sprH * 0.55 - 42, 84, 84);
        ctx.globalAlpha = 1;
      }
      if (en.chillT > 0) {
        ctx.strokeStyle = "rgba(103, 232, 249, 0.72)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(ex, en.y + 2, (en.boss ? 44 : 28) * sc, 7 * sc, 0, 0, Math.PI * 2); ctx.stroke();
      }
      if (en.arch === "brute" && en.guardT > 0) {
        ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(ex - sprW * 0.24, ey - sprH * 0.48, 36 * sc, Math.PI * 0.65, Math.PI * 1.35); ctx.stroke();
      }
      if (en.arch === "cultist" && en.atkCd < 0.45 && sprVoid) {
        ctx.drawImage(sprVoid, ex - sprW * 0.45 - 24, ey - sprH * 0.55 - 24, 48, 48);
      }
    } else {
      ctx.fillStyle = en.hurtT > 0 ? "#ffffff" : (en.boss ? "#7f1d1d" : pal.enemy);
      ctx.fillRect(ex - s * 0.5, ey - s * 1.5, s, s * 1.5);
    }
    ctx.globalAlpha = 1;

    var topY = ey - sprH;
    // Stun stars
    if (en.stunT > 0) {
      for (var stI = 0; stI < 3; stI++) {
        var sa = t * 0.008 + stI * 2.09;
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(ex + Math.cos(sa) * 28, topY - 4 + Math.sin(sa) * 5, 3, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Boss Slam Charge Gauge
    if (en.boss && en.chargeT > 0) {
      var cwB = 114, chB = 8, cxB = ex - cwB * 0.5, cyB = topY - 34;
      ctx.fillStyle = "rgba(0,0,0,0.82)"; ctx.fillRect(cxB, cyB, cwB, chB);
      ctx.fillStyle = "#dc2626"; ctx.fillRect(cxB + 1, cyB + 1, (cwB - 2) * Math.min(1, en.chargeT / 2.8), chB - 2);
      ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 1; ctx.strokeRect(cxB, cyB, cwB, chB);
    }

    // HP Bar + Boss Trait Tag + Status Pips
    var eFrac = Math.max(0, en.hp / en.maxHp);
    var barW = en.boss ? 104 : 62;
    var barTop = topY - 12;
    ctx.fillStyle = "rgba(0,0,0,0.78)"; ctx.fillRect(ex - barW * 0.5, barTop, barW, 6);
    ctx.fillStyle = en.boss ? "#dc2626" : "#d97706"; ctx.fillRect(ex - barW * 0.5, barTop, barW * eFrac, 6);
    ctx.strokeStyle = "rgba(212,175,55,0.45)"; ctx.lineWidth = 1; ctx.strokeRect(ex - barW * 0.5, barTop, barW, 6);

    var tags = [];
    if (en.burnT > 0) tags.push("#ff5733");
    if (en.chillT > 0) tags.push("#38bdf8");
    if (en.shredT > 0) tags.push("#fde047");
    if (en.curseT > 0) tags.push("#c084fc");
    if (en.witherT > 0) tags.push("#34d399");
    for (var tg = 0; tg < tags.length; tg++) {
      ctx.fillStyle = tags[tg]; ctx.fillRect(ex - barW * 0.5 + tg * 8, barTop + 8, 6, 3.5);
    }

    ctx.textAlign = "center";
    if (en.boss && en.bossTrait) {
      var bt = D.BOSS_TRAITS[en.bossTrait];
      ctx.font = "800 9px Consolas, monospace";
      ctx.fillStyle = bt ? bt.col : "#fde047";
      ctx.fillText("[" + (bt ? bt.label : "BOSS") + "]", ex, barTop - 16);
    }
    ctx.fillStyle = en.boss ? "#fde68a" : "#f3e7d0";
    ctx.font = en.boss ? "700 11px Georgia, serif" : "700 9.5px Georgia, serif";
    ctx.fillText(en.name, ex, barTop - 5);
  }

  window.LiveIdle.registerScene({
    id: "desk_dungeon",
    order: 50,
    tab: "05 SUNSPIRE",
    init: function (h) {
      host = h;
      initSprites();
      buildDom();
      host.loadGame("desk_dungeon", applyLoaded);
      loaded = true;
    },
    onEnter: function () {
      if (hudEl) hudEl.classList.remove("hidden");
      if (!enemies.length) spawnWave(host.getSize().w);
      updateHud();
    },
    onExit: function () {
      toggleDrawer(false);
      if (tipEl) { tipEl.classList.add("hidden"); activeTipId = null; }
      if (hudEl) hudEl.classList.add("hidden");
      persist();
    },
    onLifeUpdate: function () {
      updateHud();
    },
    onTap: function () {
      // Close open rune tooltip on canvas tap (zero timed combat taps required!)
      if (tipEl && activeTipId) { activeTipId = null; tipEl.classList.add("hidden"); }
    },
    onResume: function (elapsedMs) {
      if (!loaded || !elapsedMs || elapsedMs < 90000) return;
      var minsAway = Math.min(720, elapsedMs / 60000);
      var offG = Math.round(minsAway * (18 + dd.depth * 8));
      var offS = Math.max(1, Math.round(minsAway * 0.16));
      dd.gold += offG;
      dd.shards += offS;
      persist();
      updateHud();
      pushPop(480, 175, "EXPEDITION CHEST: +" + offG.toLocaleString() + "G · +" + offS + " SHARDS", "#fde047", 3.6, true);
    },
    forceSave: function () {
      if (loaded) persist();
    },
    getSpeed: function () {
      return dd.combatSpeed === 2 ? 2 : 1;
    },
    toggleSpeed: function () {
      dd.combatSpeed = dd.combatSpeed === 2 ? 1 : 2;
      pushPop(480, 150, dd.combatSpeed === 2 ? "⏩ COMBAT SPEED: 2x" : "▶ COMBAT SPEED: 1x", "#fde047", 1.4, true);
      persist();
      return dd.combatSpeed;
    },
    toggleDps: function () {
      dpsOpen = !dpsOpen;
      if (dpsEl) dpsEl.classList.toggle("hidden", !dpsOpen);
      if (dpsOpen) renderDpsPanel();
      return dpsOpen;
    },
    getSnapshot: function () {
      var bm = activeBiome();
      var cls = getHeroClass(dd.heroClass);
      var gearLines = {};
      for (var gi = 0; gi < D.GEAR_SLOTS.length; gi++) {
        var sl = D.GEAR_SLOTS[gi];
        var it = dd.gear[sl];
        if (it) gearLines[sl] = it.name + " (Pwr " + it.pwr + (it.temper ? " +" + it.temper : "") + ", " + it.trait + ")";
      }
      return {
        depth: dd.depth,
        maxDepth: dd.maxDepth,
        stage: dd.stage,
        ascension: dd.ascension,
        biome: bm ? bm.name : "",
        boss: bm && bm.boss ? bm.boss.name : "",
        farmingGate: !!dd.farmingGate,
        heroClass: cls ? cls.name : dd.heroClass,
        lvl: dd.lvl,
        gold: Math.floor(dd.gold),
        shards: dd.shards,
        bosses: dd.bosses,
        stance: dd.stance,
        companions: dd.companions.slice(),
        gear: gearLines
      };
    },
    tick: function (ctx, cw, ch, t, dt) {
      if (!loaded) return;
      if (wavePauseT > 0) {
        wavePauseT = Math.max(0, wavePauseT - dt);
        if (wavePauseT <= 0 && !enemies.length) spawnWave(cw);
      } else if (!enemies.length) {
        spawnWave(cw);
      }
      var biome = activeBiome();
      var pal = biome.palette;
      var flags = (host && host.getLife().flags) || {};
      var st = heroStats();
      var heroCls = getHeroClass(dd.heroClass);
      hero.maxHp = st.maxHp;
      if (hero.hp > hero.maxHp) hero.hp = hero.maxHp;
      var floorY = ch - 82;
      var hAnc = getHeroAnchor(cw, floorY);
      hero.x = hAnc.x;
      hero.y = hAnc.y;

      if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
      if (bossIntroT > 0) bossIntroT = Math.max(0, bossIntroT - dt);
      if (stageTrans) {
        stageTrans.t -= dt;
        if (stageTrans.t <= 0) stageTrans = null;
      }
      if (biomeTrans) {
        biomeTrans.t -= dt;
        if (biomeTrans.t <= 0) biomeTrans = null;
      }
      if (crossroads) {
        crossroads.ttl -= dt;
        if (crossEl) {
          var cf = crossEl.querySelector(".dd-cross-fill");
          var cc = crossEl.querySelector(".dd-cross-cd");
          if (cf) cf.style.width = Math.max(0, (crossroads.ttl / crossroads.maxT) * 100).toFixed(1) + "%";
          if (cc) cc.textContent = "AUTO-PICKS BOON IN " + Math.max(0, Math.ceil(crossroads.ttl)) + "S";
        }
        if (crossroads.ttl <= 0) pickCrossroads("boon");
      }

      // Cozy calm pacing: no jarring hit-stop freezes (supports 1x / 2x toggle)
      var simDt = dt * (dd.combatSpeed === 2 ? 2.0 : 1.0);
      hitStopT = 0;

      if (sunfireCd > 0) sunfireCd = Math.max(0, sunfireCd - simDt);
      if (orbitalCd > 0) orbitalCd = Math.max(0, orbitalCd - simDt);

      if (hero.swingT > 0) hero.swingT = Math.max(0, hero.swingT - simDt);
      if (hero.hurtT > 0) hero.hurtT = Math.max(0, hero.hurtT - simDt);
      // Smooth elastic spring-back from Darkest-Dungeon dash strike
      var dashDecay = Math.max(0, 1 - simDt * 9.5);
      hero.dashX *= dashDecay;
      hero.dashY *= dashDecay;
      if (Math.abs(hero.dashX) < 0.5) hero.dashX = 0;
      if (Math.abs(hero.dashY) < 0.5) hero.dashY = 0;
      for (var ca = 0; ca < 2; ca++) if (compAnim[ca] > 0) compAnim[ca] = Math.max(0, compAnim[ca] - simDt);

      // ---- ENEMY ENTRANCES, STATUS DoTs & STAGED ARENA AI ----
      var hasBoss = enemies.length > 0 && !!enemies[0].boss;
      var arenaReady = enemies.length > 0 && (enemies[0].spawnT || 0) <= 0.14;
      for (var m = 0; m < enemies.length; m++) {
        var em = enemies[m];
        if (em.spawnT > 0) {
          em.spawnT = Math.max(0, em.spawnT - dt);
          if (em.spawnMode === "drop" && em.jumpY > 0) {
            em.jumpY = Math.max(0, (em.spawnT / (em.spawnDur || 0.5)) * 135);
            if (em.spawnT <= 0) spawnDust(em.x, em.y + 2, "rgba(214, 196, 170, 0.55)", 5, 0);
          } else if (em.spawnMode === "stride" && em.spawnT <= 0) {
            spawnDust(em.x, em.y + 2, "rgba(214, 196, 170, 0.52)", em.boss ? 8 : 4, 1);
            if (em.boss) addShake(4.0, 0.22);
          }
        }
        em.hurtT = Math.max(0, em.hurtT - simDt);
        if (em.kbX > 0) em.kbX = Math.max(0, em.kbX - 95 * simDt);
        var eDecay = Math.max(0, 1 - simDt * 9.0);
        em.lungeX = (em.lungeX || 0) * eDecay;
        em.lungeY = (em.lungeY || 0) * eDecay;
        if (Math.abs(em.lungeX) < 0.5) em.lungeX = 0;
        if (Math.abs(em.lungeY) < 0.5) em.lungeY = 0;
        if (em.shredT > 0) em.shredT = Math.max(0, em.shredT - simDt);
        if (em.chillT > 0) em.chillT = Math.max(0, em.chillT - simDt);
        if (em.guardT > 0) em.guardT = Math.max(0, em.guardT - simDt);
        if (em.witherT > 0) em.witherT = Math.max(0, em.witherT - simDt);

        // Boss UNDYING regeneration (5.5%/sec — genuinely requires Vex or Wither!)
        if (em.boss && em.bossTrait === "regenerating" && em.hp < em.maxHp) {
          var regenRate = em.witherT > 0 ? 0.008 : 0.055;
          em.hp = Math.min(em.maxHp, em.hp + em.maxHp * regenRate * simDt);
        }

        // Burn & Curse DoT ticks
        if (em.burnT > 0) {
          var prevB = Math.floor(em.burnT * 2);
          em.burnT = Math.max(0, em.burnT - simDt);
          if (Math.floor(em.burnT * 2) !== prevB) {
            damageEnemy(em, st.atk * 0.36, false, "#ff5733", floorY, { pierce: true, noKb: true, noShake: true, noUlt: true, noSparks: true, noSyn: true, noSfx: true });
            spawnSparks(em.x, (em.y || floorY) - em.sz, "#ff5733", 2, 0);
          }
        }
        if (em.curseT > 0) {
          var prevC = Math.floor(em.curseT * 2);
          em.curseT = Math.max(0, em.curseT - simDt);
          if (Math.floor(em.curseT * 2) !== prevC) {
            damageEnemy(em, st.atk * 0.32, false, "#c084fc", floorY, { pierce: true, noKb: true, noShake: true, noUlt: true, noSparks: true, noSyn: true, noSfx: true });
          }
        }

        if (em.boss && !em.enraged && em.hp < em.maxHp * 0.40 && em.bossTrait === "berserker") {
          em.enraged = true;
          addShake(4.5, 0.22);
          pushPop(em.x, (em.y || floorY) - 148, "🔥 WRATH ENRAGE!", "#ff2a55", 1.8, true);
        }
      }

      // ---- AUTO-CAST SPELLS (when enabled — true "Let It Cook" mode!) ----
      if (dd.autoCast && arenaReady && enemies.length && simDt > 0) {
        if (sunfireCd <= 0) castAction("sunfire");
        else if (orbitalCd <= 0 && (enemies[0].boss || enemies.length >= 2)) castAction("orbital");
      }

      // ---- GUILD COMPANIONS COMBAT AI (Cozy, deliberate cadence!) ----
      var compSpd = (hasTrait("valor_std") ? 1.25 : 1.0) * (getStance().compMult || 1.0) * 0.68;
      if (arenaReady && enemies.length && simDt > 0) {
        for (var ci = 0; ci < Math.min(2, dd.companions.length); ci++) {
          var comp = getCompanion(dd.companions[ci]);
          var cAnc = getCompAnchor(cw, floorY, ci);
          // Reactive Dawnpriestess Barrier right before a Boss Slam!
          if (comp.id === "dawnpriestess" && enemies[0].boss && enemies[0].chargeT > 1.8 && hero.barrier < hero.maxHp * 0.25) {
            hero.barrier = Math.round(hero.maxHp * 0.65 * wardMult());
            compAnim[ci] = 0.55;
            compCds[ci] = comp.cd;
            pushPop(cAnc.x, cAnc.y - 78, "LYRA: SLAM BARRIER!", "#fde047", 1.4, false);
          } else {
            compCds[ci] -= simDt * compSpd;
            if (compCds[ci] <= 0) {
              compCds[ci] = comp.cd;
              compAnim[ci] = 0.50;
              triggerCompanionSkill(comp, cAnc.x, cAnc.y, floorY, st);
              handleKills(cw, floorY);
            }
          }
        }
      }

      // ---- HERO COMBAT (Snap Dash-Strike to 2.5D Enemy Anchor!) ----
      if (arenaReady && enemies.length && simDt > 0) {
        if (hero.ult >= 100) {
          triggerHeroUltimate(heroCls, st, floorY, cw);
          handleKills(cw, floorY);
        } else {
          hero.atkCd -= simDt * st.spd;
          if (hero.atkCd <= 0 && enemies.length) {
            hero.atkCd = 1.35;
            hero.combo = (hero.combo + 1) % 3;
            hero.swingDur = hero.combo === 0 ? 0.42 : 0.32;
            hero.swingT = hero.swingDur;

            if (hero.combo === 0) {
              triggerClassFinisher(heroCls, st, floorY);
            } else {
              var isCrit = Math.random() < st.crit;
              var dmg = st.atk * (isCrit ? 1.85 : 1.0);
              var astralHit = false;
              if (hero.astralCharges > 0) {
                hero.astralCharges--;
                astralHit = true;
                dmg *= 1.65;
              }
              var frontEn = enemies[0];
              var fEy = frontEn.y || floorY;
              hero.hitCount++;

              if (heroCls.id === "grovewarden") {
                hero.dashX = -10; hero.dashY = 0;
                var av = aimProjVel(hero.x + 26, hero.y - 48, frontEn.x, fEy - 44, 750);
                spawnProj({
                  kind: "arrow", fromEnemy: false, x: hero.x + 26, y: hero.y - 48,
                  vx: av.vx, vy: av.vy, dmg: dmg, col: astralHit ? "#38bdf8" : (isCrit ? "#fde047" : "#34d399"), crit: isCrit || astralHit,
                  chill: (isCrit || hasTrait("frostfang")) ? (3.5 * statusMult()) : 0, pierce: astralHit, ttl: 1.2
                });
              } else {
                // Calm, grounded martial step-forward (zero pinball teleporting!)
                if (heroCls.id !== "dawnweaver") {
                  hero.dashX = 24;
                  hero.dashY = (fEy - hero.y) * 0.12;
                } else {
                  hero.dashX = 14; hero.dashY = 0;
                }
                if (hasTrait("cinderbrand")) frontEn.burnT = Math.max(frontEn.burnT || 0, 5.0 * statusMult());
                if (dd.activeBoon === "frost_strikes" && (hero.hitCount % 3 === 0)) {
                  frontEn.chillT = Math.max(frontEn.chillT || 0, 4.0 * statusMult());
                  frontEn.stunT = Math.max(frontEn.stunT || 0, 1.5);
                  pushPop(frontEn.x, fEy - 96, "❄ RIME FREEZE!", "#38bdf8", 1.1, false);
                }
                if (hasTrait("frostfang")) {
                  frontEn.chillT = Math.max(frontEn.chillT || 0, 4.0 * statusMult());
                  frontEn.freezeStacks = (frontEn.freezeStacks || 0) + 1;
                  if (frontEn.freezeStacks >= 4) {
                    frontEn.freezeStacks = 0;
                    frontEn.stunT = Math.max(frontEn.stunT || 0, 1.8);
                    pushPop(frontEn.x, fEy - 88, "❄ FROZEN!", "#38bdf8", 1.1, false);
                  }
                }
                if (heroCls.id === "dawnweaver" || astralHit) {
                  fx.push({ kind: "chain", x1: hero.x + hero.dashX + 24, y1: hero.y + hero.dashY - 48, x2: frontEn.x, y2: fEy - frontEn.sz, col: astralHit ? "#38bdf8" : "#34d399", ttl: 0.22 });
                }
                damageEnemy(frontEn, dmg, isCrit || astralHit, astralHit ? "#38bdf8" : (isCrit ? "#fde047" : "#fff6e5"), floorY, { pierce: astralHit });
                if (astralHit) pushPop(frontEn.x, fEy - 96, "★ ASTRAL PIERCE!", "#38bdf8", 1.0, false);
                if (hasTrait("cleave") && enemies.length > 1) {
                  for (var cl = 1; cl < enemies.length; cl++) {
                    damageEnemy(enemies[cl], dmg * 0.58, false, "#f5d07a", floorY);
                  }
                }
                if (isCrit && hasTrait("storm_arc") && enemies.length > 1) {
                  fx.push({ kind: "chain", x1: frontEn.x, y1: fEy - 36, x2: enemies[1].x, y2: (enemies[1].y || floorY) - 36, col: "#34d399", ttl: 0.24 });
                  damageEnemy(enemies[1], dmg * 0.65, false, "#34d399", floorY, { pierce: true });
                }
              }
              if (st.lifesteal > 0) hero.hp = Math.min(hero.maxHp, hero.hp + dmg * st.lifesteal);
            }
            handleKills(cw, floorY);
          }
        }

        // ---- ENEMY ATTACKS (2.5D Lunge or Aimed Arcane Orbs!) ----
        for (var ea = 0; ea < enemies.length; ea++) {
          var foe = enemies[ea];
          if ((foe.spawnT || 0) > 0.14) continue;
          if (foe.arch !== "cultist" && ea > 0 && !foe.boss) continue;
          if (foe.stunT > 0) { foe.stunT = Math.max(0, foe.stunT - simDt); continue; }
          var atkRate = (foe.chillT > 0 ? 0.65 : 1.0) * (foe.enraged ? 1.35 : 1.0);
          var foeY = foe.y || floorY;

          if (foe.arch === "brute" && foe.guardT <= 0) {
            foe.guardCd -= simDt;
            if (foe.guardCd <= 0) {
              foe.guardT = 3.2; foe.guardCd = 7.5;
              pushPop(foe.x, foeY - 76, "🛡 IRON GUARD", "#94a3b8", 1.0, false);
            }
          }

          if (foe.boss) {
            if (foe.chargeT > 0) {
              foe.chargeT += simDt * (foe.enraged ? 1.2 : 1.0);
              if (foe.chargeT >= 2.8) {
                foe.chargeT = 0; foe.chargeCd = 6.0;
                foe.lungeX = Math.max(85, Math.min(240, foe.x - hero.x - 95));
                foe.lungeY = (hero.y - foeY) * 0.65;
                addShake(6.0, 0.28);
                if (foe.bossTrait === "arcane") {
                  foe.lungeX = 28; foe.lungeY = 0;
                  for (var ao = 0; ao < 2; ao++) {
                    var aov = aimProjVel(foe.x - 24, foeY - 62 + ao * 18, hero.x + 12, hero.y - 46, 255 + ao * 35);
                    spawnProj({
                      kind: "enemy_orb", fromEnemy: true,
                      x: foe.x - 24, y: foeY - 62 + ao * 18,
                      vx: aov.vx, vy: aov.vy, dmg: foe.atk * 1.35, col: "#e879f9", ttl: 3.0
                    });
                  }
                } else {
                  applyDamageToHero(foe.atk * 2.25, floorY, cw, foe, true);
                }
              }
            } else {
              foe.chargeCd -= simDt;
              if (foe.chargeCd <= 0) {
                foe.chargeT = 0.01;
                sfx("slamWarn");
              }
            }
          }

          foe.atkCd -= simDt * atkRate;
          if (foe.atkCd <= 0) {
            foe.atkCd = foe.boss ? 2.5 : (foe.arch === "cultist" ? 3.4 : 2.3);
            if (foe.arch === "cultist") {
              var cov = aimProjVel(foe.x - 18, foeY - 46, hero.x + 12, hero.y - 46, 185);
              spawnProj({
                kind: "enemy_orb", fromEnemy: true,
                x: foe.x - 18, y: foeY - 46,
                vx: cov.vx, vy: cov.vy, dmg: foe.atk * 1.25, col: "#e879f9", ttl: 3.6
              });
            } else {
              foe.lungeX = 26;
              foe.lungeY = (hero.y - foeY) * 0.14;
              applyDamageToHero(foe.atk, floorY, cw, foe, false);
            }
          }
        }
      }

      // ---- PROJECTILES UPDATE (2.5D Trajectories + Auto Mirror Prism Deflection!) ----
      for (var pj = projs.length - 1; pj >= 0; pj--) {
        var pr = projs[pj];
        if (!pr) continue;
        pr.ttl -= simDt;
        pr.x += pr.vx * simDt;
        pr.y += pr.vy * simDt;
        if (pr.kind === "soul") pr.vy += ((pr.ty || (floorY - 34)) - pr.y) * 6 * simDt;
        if (pr.kind === "keg") pr.vy += 520 * simDt;

        var hitDone = false;
        if (pr.kind === "meteor_rock") {
          if (pr.y >= pr.ty || pr.ttl <= 0) {
            hitDone = true;
            addShake(5.0, 0.24);
            fx.push({ kind: "meteor", x: pr.x, y: pr.ty, ttl: 0.45 });
            spawnSparks(pr.x, pr.ty, "#ff5733", 10, 0);
            for (var mi = 0; mi < enemies.length; mi++) {
              if (Math.abs(enemies[mi].x - pr.x) < 150) {
                enemies[mi].burnT = Math.max(enemies[mi].burnT || 0, pr.burn || 6.0);
                damageEnemy(enemies[mi], pr.dmg, true, "#ff5733", floorY, { pierce: true });
              }
            }
            handleKills(cw, floorY);
          }
        } else if (pr.kind === "keg") {
          var kegGround = pr.ty || (floorY - 10);
          if (pr.y >= kegGround || (enemies.length && Math.abs(pr.x - enemies[0].x) < 34 && Math.abs(pr.y - (enemies[0].y || floorY) + 28) < 42)) {
            hitDone = true;
            fx.push({ kind: "meteor", x: pr.x, y: kegGround, ttl: 0.36 });
            spawnSparks(pr.x, kegGround - 6, "#fb923c", 9, 0);
            for (var ki = 0; ki < enemies.length; ki++) {
              if (Math.abs(enemies[ki].x - pr.x) < 160) {
                enemies[ki].burnT = Math.max(enemies[ki].burnT || 0, pr.burn || 6.0);
                enemies[ki].shredT = Math.max(enemies[ki].shredT || 0, pr.shred || 6.0);
                damageEnemy(enemies[ki], pr.dmg, false, "#fb923c", floorY, { pierce: true, noUlt: true, src: pr.src || "comp" });
              }
            }
            handleKills(cw, floorY);
          }
        } else if (pr.fromEnemy) {
          // Mirror Prism auto-deflects enemy Arcane Orbs right in front of the Hero!
          if (hasTrait("mirror_charm") && pr.x <= hero.x + 62) {
            pr.fromEnemy = false;
            pr.kind = "deflected";
            var dtgt = enemies[0];
            var dv = dtgt ? aimProjVel(pr.x, pr.y, dtgt.x, (dtgt.y || floorY) - 44, 660) : { vx: 660, vy: 0 };
            pr.vx = dv.vx; pr.vy = dv.vy;
            pr.col = "#fde047";
            pr.dmg = st.atk * 2.5;
            pr.pierce = true;
            pr.ttl = 1.5;
            spawnSparks(pr.x, pr.y, "#fde047", 9, 1);
            pushPop(pr.x, pr.y - 26, "✦ MIRROR DEFLECT!", "#fde047", 1.25, true);
          } else if (pr.x <= hero.x + 22) {
            hitDone = true;
            applyDamageToHero(pr.dmg, floorY, cw, enemies[0], false);
          }
        } else {
          for (var te = 0; te < enemies.length; te++) {
            var trg = enemies[te];
            var trgY = (trg.y || floorY) - 42;
            if (Math.abs(pr.x - trg.x) < trg.sz + 18 && Math.abs(pr.y - trgY) < 58) {
              if (pr.chill) trg.chillT = Math.max(trg.chillT || 0, pr.chill);
              if (pr.freezeSwarmer && trg.arch === "swarmer") trg.stunT = Math.max(trg.stunT || 0, 1.5);
              if (pr.curse) trg.curseT = Math.max(trg.curseT || 0, pr.curse);
              if (pr.leech) hero.hp = Math.min(hero.maxHp, hero.hp + pr.dmg * pr.leech);
              damageEnemy(trg, pr.dmg, !!pr.crit, pr.col, floorY, { pierce: !!pr.pierce, noUlt: !!pr.noUlt, src: pr.src || "hero" });
              handleKills(cw, floorY);
              hitDone = true;
              break;
            }
          }
        }
        if (hitDone || pr.ttl <= 0 || pr.x > cw + 60 || pr.x < -60) projs.splice(pj, 1);
      }

      // Sparks, Dust, Beams, FX & Pops
      for (var sk = sparks.length - 1; sk >= 0; sk--) {
        var sp = sparks[sk];
        sp.ttl -= simDt; sp.x += sp.vx * simDt; sp.y += sp.vy * simDt; sp.vy += 480 * simDt;
        if (sp.y >= floorY + 12) { sp.y = floorY + 12; sp.vy *= -0.42; sp.vx *= 0.72; }
        if (sp.ttl <= 0) sparks.splice(sk, 1);
      }
      for (var du = dust.length - 1; du >= 0; du--) {
        var dp0 = dust[du];
        dp0.ttl -= dt; dp0.x += dp0.vx * dt; dp0.y += dp0.vy * dt; dp0.r = Math.max(0.5, dp0.r + 10 * dt);
        if (dp0.ttl <= 0) dust.splice(du, 1);
      }
      for (var bi = beams.length - 1; bi >= 0; bi--) { beams[bi].ttl -= dt; if (beams[bi].ttl <= 0) beams.splice(bi, 1); }
      for (var fi = fx.length - 1; fi >= 0; fi--) { fx[fi].ttl -= dt; if (fx[fi].ttl <= 0) fx.splice(fi, 1); }
      for (var pIdx = pops.length - 1; pIdx >= 0; pIdx--) {
        var pp = pops[pIdx];
        pp.ttl -= dt; pp.x += (pp.vx || 0) * dt; pp.y += (pp.vy != null ? pp.vy : -22) * dt;
        if (pp.vy != null) pp.vy += 72 * dt;
        if (pp.ttl <= 0) pops.splice(pIdx, 1);
      }
      handleKills(cw, floorY);

      // ---- RENDER STAGED 2.5D LIVING DIORAMA (Full-Frame Painting, Zero Conveyor Belt!) ----
      ctx.save();
      if (shakeT > 0) {
        var sm = shakeMag * Math.min(1, shakeT * 5);
        ctx.translate((Math.random() - 0.5) * sm * 2, (Math.random() - 0.5) * sm * 2);
      }

      // Calm, cozy painting framing (barely perceptible slow drift — zero zoom-pumping!)
      var camZoom = 1.02;
      var camPanX = Math.sin(t * 0.00018) * 4;
      var camPanY = Math.cos(t * 0.00022) * 2;

      var bgImg = getImg(biome.bg);
      if (bgImg) {
        drawCoverBg(ctx, bgImg, cw, ch, camZoom, camPanX, camPanY);
        // Gentle, silky cross-fade when entering a new Biome (zero harsh black wipes!)
        if (biomeTrans && biomeTrans.prevBg) {
          var pImg = getImg(biomeTrans.prevBg);
          var fadePrev = Math.max(0, biomeTrans.t / biomeTrans.dur);
          if (pImg && fadePrev > 0) {
            ctx.globalAlpha = fadePrev;
            drawCoverBg(ctx, pImg, cw, ch, camZoom, camPanX, camPanY);
            ctx.globalAlpha = 1;
          }
        }
        // Subtle vignette & real-time Blood Moon crimson atmosphere wash
        if (flags.blood_moon) {
          ctx.fillStyle = "rgba(120, 12, 24, 0.24)";
          ctx.fillRect(0, 0, cw, ch);
        }
      } else {
        ctx.fillStyle = pal.sky; ctx.fillRect(-10, -10, cw + 20, ch + 20);
        if (flags.blood_moon && sprBlood) ctx.drawImage(sprBlood, cw * 0.72, ch * 0.14, 160, 160);
      }

      // Feathered bottom shadow ONLY under the HUD tray (so painted Biome floors stay 100% visible!)
      var hudGrad = ctx.createLinearGradient(0, ch - 92, 0, ch);
      hudGrad.addColorStop(0, "rgba(8, 5, 7, 0)");
      hudGrad.addColorStop(0.55, "rgba(8, 5, 7, 0.62)");
      hudGrad.addColorStop(1, "rgba(6, 4, 6, 0.92)");
      ctx.fillStyle = hudGrad;
      ctx.fillRect(0, ch - 92, cw, 92);

      // Ambient drifting autumn leaves / glowing embers / soft mist motes
      for (var pk = 0; pk < particles.length; pk++) {
        var pt = particles[pk];
        pt.y += (biome.ambient === "embers" ? -pt.vy : pt.vy) * dt;
        pt.x += pt.vx * dt;
        if (pt.y > 1) pt.y = 0; if (pt.y < 0) pt.y = 1; if (pt.x < 0) pt.x = 1;
        var px0 = pt.x * cw, py0 = pt.y * floorY;
        if (biome.ambient === "leaves") {
          ctx.fillStyle = (pk % 2 === 0) ? "rgba(217, 119, 6, 0.72)" : "rgba(185, 28, 28, 0.72)";
          ctx.beginPath(); ctx.ellipse(px0, py0, pt.s * 1.1, pt.s * 0.5, Math.sin(t * 0.004 + pt.ph), 0, Math.PI * 2); ctx.fill();
        } else if (biome.ambient === "mist") {
          ctx.fillStyle = "rgba(186, 230, 253, 0.22)";
          ctx.beginPath(); ctx.arc(px0, py0, pt.s * 1.1, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = "rgba(251, 146, 60, 0.68)";
          ctx.beginPath(); ctx.arc(px0, py0, pt.s * 0.55, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Feathered Radiant Loot Shafts + Floating Reliquary Gem
      for (var lb = 0; lb < beams.length; lb++) {
        var bm = beams[lb];
        var bAlpha = Math.min(0.85, bm.ttl * 0.45);
        if (sprLootShaft) {
          ctx.globalAlpha = bAlpha;
          var sw = bm.tall ? 52 : 30;
          var sh = bm.tall ? (floorY - 40) : 165;
          ctx.drawImage(sprLootShaft, bm.x - sw * 0.5, bm.y - sh, sw, sh);
          ctx.globalAlpha = 1;
        }
        var gy = bm.y - 22 + Math.sin(t * 0.008 + lb) * 4;
        ctx.fillStyle = bm.col;
        ctx.beginPath();
        ctx.moveTo(bm.x, gy - 8); ctx.lineTo(bm.x + 6, gy); ctx.lineTo(bm.x, gy + 8); ctx.lineTo(bm.x - 6, gy);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fffbeb";
        ctx.beginPath(); ctx.arc(bm.x, gy, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.font = "700 10px Georgia, serif"; ctx.textAlign = "center";
        ctx.fillStyle = "rgba(0,0,0,0.8)"; ctx.fillText(bm.label, bm.x + 1, bm.y - 147);
        ctx.fillStyle = bm.col; ctx.fillText(bm.label, bm.x, bm.y - 148);
      }

      // Entrance & Landing Dust Puffs
      for (var d2 = 0; d2 < dust.length; d2++) {
        var dp2 = dust[d2];
        ctx.globalAlpha = Math.max(0, (dp2.ttl / dp2.maxT) * 0.55);
        ctx.fillStyle = dp2.col;
        ctx.beginPath(); ctx.arc(dp2.x, dp2.y, dp2.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // ---- 2.5D DEPTH-SORTED UNITS (Mount + Companions + Hero + Enemies!) ----
      var drawUnits = [];
      if (dd.equippedMount) {
        var mtObj = getMountById(dd.equippedMount);
        if (mtObj) drawUnits.push({ kind: "mount", mt: mtObj, x: Math.round(cw * 0.22), y: Math.round(floorY - 46), sc: 0.84 });
      }
      drawUnits.push({ kind: "hero", y: hero.y + (hero.dashY || 0), sc: hAnc.scale });
      for (var dci = 0; dci < Math.min(2, dd.companions.length); dci++) {
        var ca0 = getCompAnchor(cw, floorY, dci);
        drawUnits.push({ kind: "comp", idx: dci, x: ca0.x, y: ca0.y, sc: ca0.scale });
      }
      for (var e2 = 0; e2 < enemies.length; e2++) {
        drawUnits.push({ kind: "enemy", en: enemies[e2], y: (enemies[e2].y || floorY) + (enemies[e2].lungeY || 0) });
      }
      drawUnits.sort(function (a, b) { return a.y - b.y; });
      for (var u = 0; u < drawUnits.length; u++) {
        var du0 = drawUnits[u];
        if (du0.kind === "mount") {
          var mSpr = getImg(du0.mt.sprite);
          ctx.fillStyle = "rgba(0,0,0,0.46)";
          ctx.beginPath(); ctx.ellipse(du0.x, du0.y + 2, 34 * du0.sc, 7 * du0.sc, 0, 0, Math.PI * 2); ctx.fill();
          if (mSpr) {
            var mh = 96 * du0.sc;
            var mw = mh * (mSpr.naturalWidth / Math.max(1, mSpr.naturalHeight));
            var mb = 1 + Math.sin(t * 0.003 + 1.2) * 0.018;
            ctx.save();
            ctx.translate(du0.x, du0.y + 2);
            ctx.scale(1, mb);
            ctx.drawImage(mSpr, -mw * 0.5, -mh, mw, mh);
            ctx.restore();
          } else {
            if (sprGold) {
              ctx.globalAlpha = 0.42;
              ctx.drawImage(sprGold, du0.x - 36, du0.y - 68, 72, 72);
              ctx.globalAlpha = 1;
            }
            ctx.strokeStyle = du0.mt.col; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(du0.x, du0.y + 2, 26, 6, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.font = "700 9px Georgia, serif"; ctx.textAlign = "center";
            ctx.fillStyle = du0.mt.col;
            ctx.fillText("✦ " + du0.mt.name, du0.x, du0.y + 14);
          }
        } else if (du0.kind === "hero") drawHeroPuppet(ctx, hero.x, hero.y, du0.sc, heroCls, t);
        else if (du0.kind === "comp") drawCompanion(ctx, du0.x, du0.y, du0.sc, getCompanion(dd.companions[du0.idx]), compAnim[du0.idx], t);
        else drawEnemy(ctx, du0.en, pal, t);
      }

      // High-Fantasy 2.5D Projectiles (Angled along true 2D flight path!)
      for (var dr = 0; dr < projs.length; dr++) {
        var dp = projs[dr];
        if (dp.kind === "meteor_rock") {
          if (Math.random() < 0.65) spawnSparks(dp.x - 8, dp.y - 8, "#fb923c", 1, 0);
          var mAng = Math.atan2(dp.vy, dp.vx);
          if (sprFire) ctx.drawImage(sprFire, dp.x - 42, dp.y - 42, 84, 84);
          ctx.save();
          ctx.translate(dp.x, dp.y);
          ctx.rotate(mAng);
          ctx.fillStyle = "rgba(255, 110, 30, 0.82)";
          ctx.beginPath();
          ctx.moveTo(12, 0); ctx.quadraticCurveTo(0, -10, -48, 0); ctx.quadraticCurveTo(0, 10, 12, 0);
          ctx.fill();
          ctx.fillStyle = "#fef08a";
          ctx.beginPath();
          ctx.moveTo(8, 0); ctx.quadraticCurveTo(-2, -5, -24, 0); ctx.quadraticCurveTo(-2, 5, 8, 0);
          ctx.fill();
          ctx.restore();
        } else if (dp.kind === "keg") {
          ctx.save();
          ctx.translate(dp.x, dp.y);
          ctx.rotate(t * 0.015);
          ctx.fillStyle = "#7c2d12"; ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 1.6;
          ctx.fillRect(-7, -6, 14, 12); ctx.strokeRect(-7, -6, 14, 12);
          ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(0, -8, 3, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (dp.kind === "enemy_orb" || dp.kind === "soul" || dp.kind === "deflected") {
          var orbSpr = dp.kind === "deflected" ? sprGold : sprVoid;
          if (orbSpr) ctx.drawImage(orbSpr, dp.x - 28, dp.y - 28, 56, 56);
          var dirSign = dp.vx >= 0 ? -1 : 1;
          for (var w = 1; w <= 3; w++) {
            ctx.globalAlpha = 0.55 - w * 0.14;
            ctx.fillStyle = dp.col;
            ctx.beginPath(); ctx.arc(dp.x + dirSign * w * 9, dp.y + Math.sin(t * 0.02 + w) * 3, 5.5 - w, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.arc(dp.x, dp.y, 5, 0, Math.PI * 2); ctx.fill();
        } else {
          // Feathered Elven Arrow / Frost Lance rotated along 2.5D flight angle!
          var aAng = Math.atan2(dp.vy || 0, dp.vx || 1);
          ctx.save();
          ctx.translate(dp.x, dp.y);
          ctx.rotate(aAng);
          ctx.fillStyle = dp.col || "#34d399";
          ctx.globalAlpha = 0.35;
          ctx.beginPath();
          ctx.moveTo(8, 0); ctx.lineTo(-36, -3.5); ctx.lineTo(-36, 3.5);
          ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(6, 0); ctx.stroke();
          ctx.fillStyle = dp.col || "#34d399";
          ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(3, -3.5); ctx.lineTo(3, 3.5); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-19, -3.5); ctx.moveTo(-14, 0); ctx.lineTo(-19, 3.5); ctx.stroke();
          ctx.restore();
        }
      }

      // High-Fantasy Combat VFX
      for (var f2 = 0; f2 < fx.length; f2++) {
        var ef = fx[f2];
        if (ef.kind === "meteor") {
          var mr = Math.max(6, (0.48 - ef.ttl) * 125);
          if (sprFire) ctx.drawImage(sprFire, ef.x - mr, ef.y - 16 - mr, mr * 2, mr * 2);
          ctx.strokeStyle = "rgba(253,224,71,0.75)"; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(ef.x, ef.y + 4, mr * 0.9, mr * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (ef.kind === "orbital") {
          var oFade = Math.min(1, ef.ttl * 2.2);
          var bw = 64 + (0.55 - ef.ttl) * 48;
          if (sprBeam) {
            ctx.globalAlpha = oFade;
            ctx.drawImage(sprBeam, ef.x - bw * 0.5, 24, bw, ef.y - 16);
            ctx.globalAlpha = 1;
          }
          if (sprEmerald) {
            ctx.globalAlpha = oFade * 0.9;
            ctx.drawImage(sprEmerald, ef.x - 65, ef.y - 52, 130, 96);
            ctx.globalAlpha = 1;
          }
          var rr = 24 + (0.55 - ef.ttl) * 75;
          ctx.strokeStyle = "rgba(253,224,71," + (oFade * 0.85).toFixed(2) + ")";
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.ellipse(ef.x, ef.y + 2, rr, rr * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (ef.kind === "smite") {
          drawJaggedBolt(ctx, ef.x + (Math.random() - 0.5) * 14, 42, ef.x, ef.y - 12, ef.col || "#fde047", 4.0);
          if (sprGold) ctx.drawImage(sprGold, ef.x - 36, ef.y - 44, 72, 72);
        } else if (ef.kind === "chain") {
          drawJaggedBolt(ctx, ef.x1, ef.y1, ef.x2, ef.y2, ef.col || "#34d399", 3.0);
          if (sprEmerald) ctx.drawImage(sprEmerald, ef.x2 - 26, ef.y2 - 26, 52, 52);
        } else if (ef.kind === "wave") {
          var wProg = Math.max(0.05, 1 - ef.ttl / 0.48);
          var wR = 32 + wProg * 125;
          drawCrescentBlade(ctx, ef.x + wProg * 28, ef.y, wR, -0.78, 0.78, ef.col || "#d4af37", Math.max(0, 1 - wProg) * 0.92);
        } else if (ef.kind === "burst") {
          var bProg = Math.max(0.05, 1 - ef.ttl / 0.45);
          if (sprGold) {
            ctx.globalAlpha = (1 - bProg) * 0.7;
            ctx.drawImage(sprGold, ef.x - 44, ef.y - 44, 88, 88);
            ctx.globalAlpha = 1;
          }
          ctx.strokeStyle = ef.col || "#fde047"; ctx.lineWidth = 2.5 * (1 - bProg);
          ctx.beginPath(); ctx.arc(ef.x, ef.y, bProg * 58, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // Glowing Round Sparks
      for (var s2 = 0; s2 < sparks.length; s2++) {
        var sk2 = sparks[s2];
        ctx.globalAlpha = Math.max(0, Math.min(1, sk2.ttl / 0.35));
        ctx.fillStyle = sk2.col;
        ctx.beginPath(); ctx.arc(sk2.x, sk2.y, sk2.sz * 0.55, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Slim 3-Node Chamber Progress Ribbon (I — II — III / BOSS) cleanly below top banner
      var isBossD = (dd.depth % 5 === 0);
      var chY = 66;
      var chCx = cw * 0.5;
      var nodeGap = 54;
      ctx.save();
      ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(chCx - nodeGap, chY);
      ctx.lineTo(chCx + nodeGap, chY);
      ctx.stroke();
      for (var cn = 1; cn <= 3; cn++) {
        var nx0 = chCx + (cn - 2) * nodeGap;
        var activeN = dd.stage === cn;
        var doneN = dd.stage > cn;
        var bossN = (cn === 3 && isBossD);
        ctx.fillStyle = activeN ? (bossN ? "#dc2626" : "#fde047") : (doneN ? "#b48a2c" : "rgba(18, 12, 14, 0.85)");
        ctx.strokeStyle = activeN ? "#fffbeb" : (bossN ? "#ef4444" : "rgba(212, 175, 55, 0.65)");
        ctx.lineWidth = activeN ? 1.8 : 1.2;
        ctx.beginPath();
        var nr = activeN ? 6.5 : 4.5;
        ctx.moveTo(nx0, chY - nr); ctx.lineTo(nx0 + nr, chY); ctx.lineTo(nx0, chY + nr); ctx.lineTo(nx0 - nr, chY);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Boss Arena Cinematic Framing & Gatekeeper Title Card
      if (hasBoss) {
        var bVig = ctx.createLinearGradient(0, 0, 0, 78);
        bVig.addColorStop(0, "rgba(70, 8, 16, 0.42)");
        bVig.addColorStop(1, "rgba(70, 8, 16, 0)");
        ctx.fillStyle = bVig;
        ctx.fillRect(0, 0, cw, 78);
        if (bossIntroT > 0) {
          var bAl = Math.min(1, bossIntroT * 1.4, (1.6 - bossIntroT) * 4.5);
          var bossEn = enemies[0];
          var btInfo = D.BOSS_TRAITS[bossEn.bossTrait] || D.BOSS_TRAITS.armored;
          ctx.save();
          ctx.globalAlpha = Math.max(0, bAl);
          ctx.fillStyle = "rgba(12, 6, 8, 0.72)";
          ctx.fillRect(cw * 0.22, ch * 0.24, cw * 0.56, 62);
          ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cw * 0.22, ch * 0.24); ctx.lineTo(cw * 0.78, ch * 0.24);
          ctx.moveTo(cw * 0.22, ch * 0.24 + 62); ctx.lineTo(cw * 0.78, ch * 0.24 + 62);
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.font = "700 20px Georgia, serif";
          ctx.fillStyle = "#fde68a";
          ctx.fillText(bossEn.name.toUpperCase(), cw * 0.5, ch * 0.24 + 28);
          ctx.font = "800 11px Consolas, monospace";
          ctx.fillStyle = btInfo.col;
          ctx.fillText("GATEKEEPER · " + btInfo.label, cw * 0.5, ch * 0.24 + 48);
          ctx.restore();
        }
      }

      // Quiet Realm Entry Whisper on Biome change (pure cross-fade, zero harsh black wipe!)
      if (biomeTrans) {
        var prog = 1 - (biomeTrans.t / biomeTrans.dur);
        var cAl = Math.min(1, prog * 3.5, (1 - prog) * 2.5);
        if (cAl > 0.02) {
          ctx.save();
          ctx.globalAlpha = cAl * 0.90;
          ctx.fillStyle = "rgba(14, 9, 10, 0.72)";
          ctx.fillRect(cw * 0.27, ch * 0.20, cw * 0.46, 52);
          ctx.strokeStyle = biomeTrans.accent || "#d4af37"; ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cw * 0.29, ch * 0.20); ctx.lineTo(cw * 0.71, ch * 0.20);
          ctx.moveTo(cw * 0.29, ch * 0.20 + 52); ctx.lineTo(cw * 0.71, ch * 0.20 + 52);
          ctx.stroke();
          ctx.textAlign = "center";
          ctx.font = "800 9.5px Consolas, monospace";
          ctx.fillStyle = biomeTrans.accent || "#f5d07a";
          ctx.fillText(biomeTrans.actName, cw * 0.5, ch * 0.20 + 18);
          ctx.font = "700 17px Georgia, serif";
          ctx.fillStyle = "#fff6e5";
          ctx.fillText(biomeTrans.name.toUpperCase(), cw * 0.5, ch * 0.20 + 41);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;

      ctx.textAlign = "center";
      for (var p2 = 0; p2 < pops.length; p2++) {
        var po = pops[p2];
        ctx.globalAlpha = Math.max(0, Math.min(1, po.ttl * 2.2));
        ctx.font = po.big ? "700 13.5px Georgia, serif" : "800 11px Consolas, monospace";
        ctx.fillStyle = "rgba(0,0,0,0.75)";
        ctx.fillText(po.txt, po.x + 1, po.y + 1);
        ctx.fillStyle = po.col;
        ctx.fillText(po.txt, po.x, po.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      saveAccum += dt;
      if (saveAccum > 20) { saveAccum = 0; persist(); }
      hudTick += dt;
      if (hudTick > 0.25) { hudTick = 0; updateHud(); }
    }
  });
})();
