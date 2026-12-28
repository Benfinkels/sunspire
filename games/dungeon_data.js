/* SUNSPIRE — Original High-Fantasy Data Manifest (Standalone)
   Asset-ready for both Phase 1 flagship art and Phase 2 local RTX 4090 batch packs.
   Every biome, hero, companion, boss trait, gear trait, and synergy lives here. */
(function () {
  "use strict";

  var LEGACY_RELIC = {
    id: "crown_of_first_spire",
    name: "CROWN OF THE FIRST SPIRE",
    cosmetic: true,
    note: "Veteran of the Old Spire · Floor 246 · Lv.182 · 49 Bosses Slain",
    desc: "Purely cosmetic golden crest & ember crown honoring your archived Phase 1 expedition."
  };

  var ACTS = [
    { id: 1, name: "ACT I · SUNSPIRE" },
    { id: 2, name: "ACT II · SHROUDED WILDS" },
    { id: 3, name: "ACT III · CINDER & FROST" },
    { id: 4, name: "ACT IV · FALLEN KINGDOMS" },
    { id: 5, name: "ACT V · CELESTIAL CROWN" }
  ];

  // Loaded from dungeon_atlas.js (50 Biomes, 50 Gatekeeper Bosses, 150 Monsters)
  var BIOMES = (window.SUNSPIRE_BIOMES && window.SUNSPIRE_BIOMES.length) ? window.SUNSPIRE_BIOMES : [];

  var HERO_CLASSES = [
    {
      id: "sunblade", name: "SUNBLADE", role: "SPELL-KNIGHT · CLEAVE",
      sprite: "assets/dungeon/hero_sunblade.webp",
      col: "#7f1d1d", trim: "#d4af37",
      perk: "+25% Max HP · Finisher cleaves all foes & shreds Armor",
      finisher: "SUNBURST CLEAVE", ult: "SOLAR AEGIS",
      bonusHp: 1.25, bonusAtk: 1.06, bonusCrit: 0.06, bonusSpd: 0.96
    },
    {
      id: "dawnweaver", name: "DAWNWEAVER", role: "MAGISTER · EMERALD ARC",
      sprite: "assets/dungeon/hero_dawnweaver.webp",
      col: "#6b1525", trim: "#34d399",
      perk: "+18% Spell Crit · Finisher arcs emerald lightning to 3 foes",
      finisher: "EMERALD ARC", ult: "SUNWELL TEMPEST",
      bonusHp: 0.92, bonusAtk: 1.18, bonusCrit: 0.18, bonusSpd: 1.04
    },
    {
      id: "grovewarden", name: "GROVEWARDEN", role: "MARKSMAN · RAPID CHILL",
      sprite: "assets/dungeon/hero_grovewarden.webp",
      col: "#14532d", trim: "#d4af37",
      perk: "+25% Attack Speed · Finisher fires 3 chilling piercing arrows",
      finisher: "AUTUMN VOLLEY", ult: "GILDED HAIL",
      bonusHp: 0.96, bonusAtk: 1.04, bonusCrit: 0.12, bonusSpd: 1.25
    },
    {
      id: "ashen_vow", name: "ASHEN VOW", role: "RUNEBLADE · CURSE DRAIN",
      sprite: "assets/dungeon/hero_ashen_vow.webp",
      col: "#27272a", trim: "#f59e0b",
      perk: "+12% Lifesteal · Finisher launches twin Cursing runeblades",
      finisher: "RUNE HARVEST", ult: "CINDER ECLIPSE",
      bonusHp: 1.10, bonusAtk: 1.12, bonusCrit: 0.08, bonusSpd: 1.02
    }
  ];

  var COMPANIONS = [
    {
      id: "dawnpriestess", name: "Lyra", title: "Dawnpriestess", shortName: "Lyra",
      sprite: "assets/dungeon/comp_dawnpriestess.webp",
      shortTag: "🛡 Blocks Boss Slams", col: "#854d0e", trim: "#fde047",
      desc: "Heals Hero & throws a 65% Golden Barrier before Boss Slams.",
      cd: 4.5
    },
    {
      id: "ironwright", name: "Borin", title: "Ironwright", shortName: "Borin",
      sprite: "assets/dungeon/comp_ironwright.webp",
      shortTag: "💥 Shatters Shields", col: "#7c2d12", trim: "#fb923c",
      desc: "Cinder Kegs auto-shatter Brute shields, shred Armor & Burn.",
      cd: 3.6
    },
    {
      id: "frostbow", name: "Sylva", title: "Frostbow", shortName: "Sylva",
      sprite: "assets/dungeon/comp_frostbow.webp",
      shortTag: "❄ Slows & Freezes", col: "#115e59", trim: "#38bdf8",
      desc: "Frost arrows slow Bosses (-35%) & Freeze leaping Swarmers.",
      cd: 3.0
    },
    {
      id: "duskhexer", name: "Vex", title: "Duskhexer", shortName: "Vex",
      sprite: "assets/dungeon/comp_duskhexer.webp",
      shortTag: "☠ Stops Boss Heal", col: "#4c1d95", trim: "#c084fc",
      desc: "Wither cuts Boss healing 80% & Marks Bosses (+30% dmg).",
      cd: 3.8
    }
  ];

  var ENEMY_SPRITES = {
    swarmer: "assets/dungeon/enemy_swarmer.webp",
    brute: "assets/dungeon/enemy_brute.webp",
    cultist: "assets/dungeon/enemy_cultist.webp",
    boss: "assets/dungeon/enemy_boss.webp"
  };

  var BOSS_TRAITS = {
    armored: {
      label: "IRONCLAD", col: "#f59e0b", ico: "🛡",
      shortRule: "Blocks 72% damage until Armor is SHATTERED.",
      counterLabel: "Borin, Sunblade, or Siegebreaker",
      counterComps: ["ironwright"],
      counterTraits: ["siegebreaker"],
      counterClasses: ["sunblade"],
      desc: "Reduces basic hits by 72% until shattered. Counter with Borin (Ironwright), Siegebreaker, or Sunblade Shred.",
      hint: "Boss armor absorbed your hits — slot Borin (Ironwright) or a Siegebreaker weapon!"
    },
    regenerating: {
      label: "UNDYING", col: "#34d399", ico: "💚",
      shortRule: "Heals rapidly until WITHERED or CURSED.",
      counterLabel: "Vex, Ashen Vow, or Wither Reliquary",
      counterComps: ["duskhexer"],
      counterTraits: ["wither_orb"],
      counterClasses: ["ashen_vow"],
      desc: "Regenerates 5.5% HP/sec. Counter with Vex (Duskhexer), Ashen Vow, or Wither Reliquary.",
      hint: "Boss out-healed your damage — slot Vex (Duskhexer) or a Wither Reliquary!"
    },
    arcane: {
      label: "ARCANE BARRAGE", col: "#c084fc", ico: "🔮",
      shortRule: "Fires heavy dark orbs — REFLECT or BARRIER them.",
      counterLabel: "Lyra, Mirror Prism, or Dawnward Plate",
      counterComps: ["dawnpriestess"],
      counterTraits: ["mirror_charm", "aegis_ward"],
      counterClasses: [],
      desc: "Fires twin dark energy orbs. Counter with Mirror Prism trinket or Lyra's Barrier.",
      hint: "Arcane orbs overwhelmed you — equip a Mirror Prism or slot Lyra (Dawnpriestess)!"
    },
    berserker: {
      label: "WRATHFUL", col: "#ef4444", ico: "🔥",
      shortRule: "Crushing Slams & Enrage — SLOW, FREEZE, or BARRIER.",
      counterLabel: "Sylva, Lyra, Grovewarden, or Thorns",
      counterComps: ["frostbow", "dawnpriestess"],
      counterTraits: ["frostfang", "thorns", "bulwark_std"],
      counterClasses: ["grovewarden"],
      desc: "Crushing Boss Slams & enrages at 40% HP. Counter with Lyra's Barrier, Sylva Chill, or Thorns.",
      hint: "Boss Slam crushed you — slot Lyra (Dawnpriestess) for auto-Barriers or Sylva to slow!"
    }
  };

  var GEAR_SLOTS = ["weapon", "armor", "trinket", "banner"];
  var SLOT_LABELS = { weapon: "WEAPON", armor: "ARMOR", trinket: "TRINKET", banner: "BANNER" };

  var TRAITS = {
    weapon: [
      { id: "cleave", name: "Sun-Cleaver", short: "CLEAVE", col: "#f59e0b", desc: "Cleaves all frontline enemies" },
      { id: "frostfang", name: "Rime-Edge", short: "FREEZE", col: "#38bdf8", desc: "Chills & Freezes every 4th hit" },
      { id: "storm_arc", name: "Arc-Forged", short: "CHAIN", col: "#34d399", desc: "Crits chain lightning to 2 foes" },
      { id: "executioner", name: "Executioner", short: "EXECUTE", col: "#ef4444", desc: "+90% damage under 35% HP" },
      { id: "siegebreaker", name: "Siegebreaker", short: "SHATTER", col: "#fb923c", desc: "Auto-shatters shields & armor" },
      { id: "cinderbrand", name: "Cinderbrand", short: "BURN", col: "#ff5733", desc: "Ignites foes (combos w/ Chill)" }
    ],
    armor: [
      { id: "thorns", name: "Thorns Bulwark", short: "THORNS", col: "#f59e0b", desc: "Reflects 45% melee hits & stuns" },
      { id: "phase", name: "Gilded Veil", short: "DODGE", col: "#34d399", desc: "Dodges every 4th hit → counter-crit" },
      { id: "bloodforge", name: "Crimson Oath", short: "BLOOD", col: "#ef4444", desc: "Heal 12% on kill · +30% low-HP ATK" },
      { id: "aegis_ward", name: "Dawnward Plate", short: "WARD", col: "#fde047", desc: "30% Golden Barrier every wave" },
      { id: "ember_mail", name: "Cinder Mail", short: "IMMOLATE", col: "#fb923c", desc: "Burns melee attackers on hit" }
    ],
    trinket: [
      { id: "mirror_charm", name: "Mirror Prism", short: "DEFLECT", col: "#fde047", desc: "Auto-deflects enemy Arcane Orbs" },
      { id: "pyro_seal", name: "Wildfire Signet", short: "SPREAD", col: "#ff5733", desc: "Burn explodes to all foes on death" },
      { id: "wither_orb", name: "Wither Reliquary", short: "WITHER", col: "#c084fc", desc: "Cuts enemy healing by 75%" },
      { id: "chrono_shard", name: "Haste Filigree", short: "HASTE", col: "#38bdf8", desc: "+35% faster Ultimate charge" },
      { id: "gilded_compass", name: "Gilded Compass", short: "FORTUNE", col: "#d4af37", desc: "+35% Trait Loot & bonus Shards" }
    ],
    banner: [
      { id: "valor_std", name: "Sunspire Standard", short: "COMMAND", col: "#d4af37", desc: "Companions cast 30% faster" },
      { id: "bulwark_std", name: "Bastion Banner", short: "BASTION", col: "#94a3b8", desc: "-22% incoming Boss damage" },
      { id: "harvest_std", name: "Reaper Pennant", short: "FURY", col: "#ef4444", desc: "+18% Ultimate charge per kill" },
      { id: "synergy_std", name: "Concord Crest", short: "SYNERGY", col: "#34d399", desc: "+65% Elemental Synergy burst" }
    ]
  };

  var SLOT_NOUNS = {
    weapon: ["Glaive", "Sunblade", "Halberd", "Runeblade", "Warhammer", "Longbow"],
    armor: ["Plate", "Vestments", "Brigandine", "Mantle", "Aegis Mail"],
    trinket: ["Prism", "Signet", "Reliquary", "Chalice", "Filigree"],
    banner: ["Standard", "Pennant", "Crest", "War-Flag", "Tapestry"]
  };

  var RARITIES = [
    { name: "IRON", col: "#cbd5e1", mult: 1.0 },
    { name: "GILDED", col: "#38bdf8", mult: 1.32 },
    { name: "ARCANE", col: "#c084fc", mult: 1.72 },
    { name: "SUNFORGED", col: "#f59e0b", mult: 2.25 },
    { name: "MYTHIC", col: "#f43f5e", mult: 2.95 }
  ];

  var SYNERGIES = [
    {
      id: "thermal_shatter", name: "THERMAL SHATTER", col: "#38bdf8",
      desc: "Chill + Burn detonates for massive AoE Frost-Fire damage."
    },
    {
      id: "aegis_counter", name: "AEGIS COUNTER", col: "#fde047",
      desc: "Blocking a hit with Barrier or Thorns unleashes a golden shockwave."
    },
    {
      id: "soul_execute", name: "SOUL EXECUTE", col: "#c084fc",
      desc: "Cursed enemies below 35% HP take 2.0x Soul Execution bursts."
    }
  ];

  var ITEM_SETS = [
    {
      act: 1, id: "sunspire_regalia", name: "Sunspire Regalia", short: "SUNSPIRE", col: "#fde047",
      bonus2: "Every 3rd Finisher erupts in a golden Solar Nova",
      bonus4: "Ultimate immediately triggers both Companions"
    },
    {
      act: 2, id: "wilds_warden", name: "Wilds Warden", short: "WILDS", col: "#34d399",
      bonus2: "Chill & Burn durations last +50% longer",
      bonus4: "Thermal Shatter fires 3 homing Frost-Fire shards"
    },
    {
      act: 3, id: "deepforge_iron", name: "Deepforge Iron", short: "DEEPFORGE", col: "#fb923c",
      bonus2: "Barrier & Thorns gain +40% potency",
      bonus4: "Absorbing a Boss Slam unleashes a 2s Molten Quake"
    },
    {
      act: 4, id: "fallen_sovereign", name: "Fallen Sovereign", short: "SOVEREIGN", col: "#c084fc",
      bonus2: "Hitting Cursed foes grants +10% Lifesteal",
      bonus4: "Cursed kills reset swing CD & erupt in Shadowfire"
    },
    {
      act: 5, id: "celestial_crown", name: "Celestial Crown", short: "CELESTIAL", col: "#38bdf8",
      bonus2: "Sunfire & Orbital cool down 30% faster",
      bonus4: "Casting either spell grants 3 Astral Pierce strikes"
    }
  ];

  var STANCES = [
    { id: "fury", name: "FURY", ico: "⚔", col: "#ef4444", short: "+35% DMG · FAST FARM", atkMult: 1.35, takenMult: 1.25, critAdd: 0.08, compMult: 1.0, ultMult: 1.0, wardMult: 1.0 },
    { id: "bastion", name: "BASTION", ico: "🛡", col: "#fde047", short: "-35% DMG · BOSS SAFE", atkMult: 0.95, takenMult: 0.65, critAdd: 0.0, compMult: 1.0, ultMult: 1.0, wardMult: 1.35 },
    { id: "arcane", name: "ARCANE", ico: "✦", col: "#34d399", short: "+50% ULT & SKILLS", atkMult: 1.05, takenMult: 1.0, critAdd: 0.04, compMult: 1.50, ultMult: 1.40, wardMult: 1.0 }
  ];

  var BOONS = [
    { id: "frost_strikes", name: "Rime Blessing", ico: "❄", col: "#38bdf8", desc: "Every 3rd Hero strike Freezes enemies for 1.5s" },
    { id: "syn_surge", name: "Sunwell Surge", ico: "✦", col: "#fde047", desc: "+60% Synergy & Set Bonus burst damage this Biome" },
    { id: "forge_discount", name: "Gilded Favor", ico: "⚒", col: "#f59e0b", desc: "50% off Gold Reforge & Set Forging this Biome" }
  ];

  var MOUNTS = [
    { id: "hawkstrider", act: 1, name: "Gilded Hawkstrider", col: "#f59e0b", sprite: "assets/dungeon/mounts/mount_hawkstrider.webp", source: "Act I Gatekeeper Bosses" },
    { id: "emerald_stag", act: 2, name: "Canopy Spirit Stag", col: "#34d399", sprite: "assets/dungeon/mounts/mount_emerald_stag.webp", source: "Act II Gatekeeper Bosses" },
    { id: "forge_ram", act: 3, name: "Obsidian Forge-Ram", col: "#fb923c", sprite: "assets/dungeon/mounts/mount_forge_ram.webp", source: "Act III Gatekeeper Bosses" },
    { id: "dreadsteed", act: 4, name: "Ashen Dreadsteed", col: "#c084fc", sprite: "assets/dungeon/mounts/mount_dreadsteed.webp", source: "Act IV Gatekeeper Bosses" },
    { id: "sun_drake", act: 5, name: "Astral Sun-Drake", col: "#38bdf8", sprite: "assets/dungeon/mounts/mount_sun_drake.webp", source: "Act V Gatekeeper Bosses" }
  ];

  var TRANSMOGS = [
    { id: "sunspire_regalia", act: 1, name: "Sunspire Regalia", col: "#fde047", sprite: "assets/dungeon/transmog/set_sunspire_regalia.webp", source: "Equip or loot Act I Set" },
    { id: "wilds_warden", act: 2, name: "Wilds Warden", col: "#34d399", sprite: "assets/dungeon/transmog/set_wilds_warden.webp", source: "Equip or loot Act II Set" },
    { id: "deepforge_iron", act: 3, name: "Deepforge Iron", col: "#fb923c", sprite: "assets/dungeon/transmog/set_deepforge_iron.webp", source: "Equip or loot Act III Set" },
    { id: "fallen_sovereign", act: 4, name: "Fallen Sovereign", col: "#c084fc", sprite: "assets/dungeon/transmog/set_fallen_sovereign.webp", source: "Equip or loot Act IV Set" },
    { id: "celestial_crown", act: 5, name: "Celestial Crown", col: "#38bdf8", sprite: "assets/dungeon/transmog/set_celestial_crown.webp", source: "Equip or loot Act V Set" }
  ];

  var WEATHER_MODS = {
    heat: {
      id: "heat", name: "SOLAR HEATWAVE", ico: "🔥", col: "#ff5733",
      short: "+25% Burn & Fire drops",
      desc: "Hot weather flares up Fire attacks (+25% Burn dmg & Wildfire spread) and boosts Cinderbrand/Pyro drops.",
      dropTraits: ["cinderbrand", "pyro_seal", "ember_mail"]
    },
    storm: {
      id: "storm", name: "RAIN & STORM", ico: "⛈", col: "#facc15",
      short: "+25% Heal & +30% Arc",
      desc: "Rain & storms boost Healing (+25% Lyra & lifesteal), Chain Lightning (+30% Storm-Arc dmg), and Storm/Wither drops.",
      dropTraits: ["storm_arc", "wither_orb", "aegis_ward"]
    },
    frost: {
      id: "frost", name: "WINTER FROST", ico: "❄", col: "#38bdf8",
      short: "+25% Freeze & Shatter",
      desc: "Cold & snow extend Chill/Freeze (+25%), supercharge Thermal Shatter (+25%), and boost Frostfang drops.",
      dropTraits: ["frostfang", "bulwark_std", "phase"]
    },
    wind: {
      id: "wind", name: "GALE WINDS", ico: "💨", col: "#34d399",
      short: "+15% SPD & Pierce",
      desc: "High winds grant +15% Attack Speed, faster Companion casts, and boost Haste/Cleave drops.",
      dropTraits: ["chrono_shard", "cleave", "valor_std"]
    },
    clear: {
      id: "clear", name: "CLEAR SKIES", ico: "☀", col: "#fde047",
      short: "+10% Gold & XP",
      desc: "Clear skies grant a steady +10% Gold & XP tailwind across the Spire.",
      dropTraits: []
    }
  };

  var UBER_TALENTS = [
    {
      id: "solar_sovereign", act: 1, name: "Solar Sovereign's Sigil", ico: "☀", col: "#fde047",
      desc: "Thermal Shatter also triggers Soul Execute (+65% burst) & radiates a golden Solar Aura.",
      unlockText: "2% drop from Act I Bosses · OR Slay 15 Bosses",
      achKind: "bosses", achGoal: 15
    },
    {
      id: "heart_of_shroud", act: 2, name: "Heart of the Shroud", ico: "🌿", col: "#34d399",
      desc: "Every Companion cast heals Hero 8% Max HP & fires a homing Emerald Shard.",
      unlockText: "2% drop from Act II Bosses · OR Trigger 40 Synergies",
      achKind: "synergies", achGoal: 40
    },
    {
      id: "deepforge_anvil", act: 3, name: "Anvil of the Deepforge", ico: "⚒", col: "#fb923c",
      desc: "Boss Slams deal -30% dmg & every Masterwork tier grants +10% Crit DMG.",
      unlockText: "2% drop from Act III Bosses · OR Temper any slot to +12",
      achKind: "temper", achGoal: 12
    },
    {
      id: "reapers_crown", act: 4, name: "Crown of the Pale Reaper", ico: "☠", col: "#c084fc",
      desc: "Killing any foe splashes 100% overkill damage as Shadowfire to all enemies.",
      unlockText: "2% drop from Act IV Bosses · OR Reach Hero Lv. 80",
      achKind: "lvl", achGoal: 80
    },
    {
      id: "astral_conduit", act: 5, name: "Astral Conduit", ico: "✦", col: "#38bdf8",
      desc: "Hero Ultimates immediately call down a free Sunfire Meteor on every enemy.",
      unlockText: "2% drop from Act V Bosses · OR Reach Ascension T1",
      achKind: "ascension", achGoal: 1
    },
    {
      id: "chronoweaver_glass", act: 0, name: "Chronoweaver's Hourglass", ico: "⏳", col: "#f5d07a",
      desc: "All Companion skills & Sunfire/Orbital spells recharge 25% faster.",
      unlockText: "Achievement: Claim 3 Daily Bounties",
      achKind: "bounties", achGoal: 3
    },
    {
      id: "dragonhoard_crest", act: 0, name: "Gilded Dragonhoard", ico: "🐉", col: "#f59e0b",
      desc: "+4% ATK per 250K Gold held (up to +40%) + blazing gold Dragon Aura.",
      unlockText: "Vault Prestige Sink · Forge for 1,000,000 Gold",
      goldUnlock: 1000000
    },
    {
      id: "stormcaller_eye", act: 0, name: "Stormcaller's Eye", ico: "⚡", col: "#60a5fa",
      desc: "Doubles active Real-World Weather bonuses & crits spark chain lightning.",
      unlockText: "Achievement: Slay 30 foes under active Weather",
      achKind: "weatherKills", achGoal: 30
    }
  ];

  var CROSSROADS_ORDERS = [
    { id: "boon", label: "AUTO: BOON", desc: "Always pick the safe Sunwell Boon when AFK." },
    { id: "elite_safe", label: "AUTO: ELITE (SAFE)", desc: "Pick Elite Gauntlet unless you wiped this Biome." },
    { id: "elite", label: "AUTO: ELITE", desc: "Always push Elite Gauntlet for 2x Boss Shards & Set drops." },
    { id: "juiced", label: "AUTO: JUICED", desc: "Auto-spend Gold on Juiced Gauntlet (3x Shards & Uber odds) when affordable." }
  ];

  window.SUNSPIRE_DATA = {
    LEGACY_RELIC: LEGACY_RELIC,
    ACTS: ACTS,
    BIOMES: BIOMES,
    HERO_CLASSES: HERO_CLASSES,
    COMPANIONS: COMPANIONS,
    ENEMY_SPRITES: ENEMY_SPRITES,
    BOSS_TRAITS: BOSS_TRAITS,
    GEAR_SLOTS: GEAR_SLOTS,
    SLOT_LABELS: SLOT_LABELS,
    TRAITS: TRAITS,
    SLOT_NOUNS: SLOT_NOUNS,
    RARITIES: RARITIES,
    SYNERGIES: SYNERGIES,
    ITEM_SETS: ITEM_SETS,
    STANCES: STANCES,
    BOONS: BOONS,
    MOUNTS: MOUNTS,
    TRANSMOGS: TRANSMOGS,
    WEATHER_MODS: WEATHER_MODS,
    UBER_TALENTS: UBER_TALENTS,
    CROSSROADS_ORDERS: CROSSROADS_ORDERS
  };
})();
