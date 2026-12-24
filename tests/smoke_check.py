"""Automated smoke checks for standalone Sunspire PWA."""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

errors = []

def check(cond, msg):
    if not cond:
        errors.append(msg)

# 1. Required files exist
required = [
    "index.html", "manifest.json", "sw.js", "styles.css", "sunspire_core.css",
    "host.js", "README.md",
    "games/sfx.js", "games/qrcode.js",
    "games/dungeon_atlas.js", "games/dungeon_data.js", "games/desk_dungeon.js",
    "assets/icon-192.png", "assets/icon-512.png", "assets/apple-touch-icon.png",
]
for rel in required:
    check((ROOT / rel).is_file(), f"Missing required file: {rel}")

# 2. manifest.json valid & icon paths exist
manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
check(manifest.get("display") == "standalone", "manifest display must be standalone")
for ico in manifest.get("icons", []):
    check((ROOT / ico["src"]).is_file(), f"Missing manifest icon: {ico['src']}")

# 3. Scan all JS/HTML/CSS for /static/, /api/, localhost, Tailscale, personal PII
pii_patterns = [
    (r"/static/", "Leaked /static/ path"),
    (r"/api/", "Leaked /api/ backend call"),
    (r"ts\.net", "Leaked Tailscale hostname"),
    (r"192\.168\.", "Leaked LAN IP"),
    (r"100\.\d+\.\d+\.\d+", "Leaked Tailscale IP"),
    (r"benfinkels@gmail", "Leaked personal email"),
    (r"chbrown9999", "Leaked friend email"),
    (r"Vencord|ShieldDeckBridge|discord_bridge", "Leaked local bridge reference"),
]
text_files = [
    ROOT / "index.html", ROOT / "styles.css", ROOT / "sunspire_core.css",
    ROOT / "host.js", ROOT / "sw.js", ROOT / "manifest.json", ROOT / "README.md",
    ROOT / "games/sfx.js", ROOT / "games/qrcode.js",
    ROOT / "games/dungeon_atlas.js", ROOT / "games/dungeon_data.js", ROOT / "games/desk_dungeon.js",
]
for tf in text_files:
    txt = tf.read_text(encoding="utf-8")
    for pat, label in pii_patterns:
        if re.search(pat, txt, re.IGNORECASE):
            errors.append(f"{label} in {tf.relative_to(ROOT)}")

# 4. Verify every referenced assets/dungeon/... file actually exists on disk
asset_refs = set()
for jf in [ROOT / "games/dungeon_atlas.js", ROOT / "games/dungeon_data.js", ROOT / "games/desk_dungeon.js"]:
    txt = jf.read_text(encoding="utf-8")
    for m in re.findall(r'assets/dungeon/[a-zA-Z0-9_./-]+\.webp', txt):
        asset_refs.add(m)
check(len(asset_refs) >= 200, f"Expected >=200 dungeon asset refs, found {len(asset_refs)}")
missing_assets = [a for a in sorted(asset_refs) if not (ROOT / a).is_file()]
check(not missing_assets, f"Missing {len(missing_assets)} referenced assets: {missing_assets[:5]}")

# 5. Check every trait icon referenced dynamically by itemIconHtml exists
dd_data = (ROOT / "games/dungeon_data.js").read_text(encoding="utf-8")
traits_section = dd_data.split("var TRAITS =")[1].split("var SLOT_NOUNS")[0]
trait_ids = re.findall(r'id:\s*"([a-z0-9_]+)"', traits_section)
check(len(trait_ids) >= 12, f"Expected >=12 gear traits, found {len(trait_ids)}")
missing_icons = [t for t in trait_ids if not (ROOT / f"assets/dungeon/icons/{t}.webp").is_file()]
check(not missing_icons, f"Missing trait icons: {missing_icons}")

# 6. Verify desk_dungeon.js starts with legacyRelic: null and has onResume + getSnapshot + QoL hooks
dd_js = (ROOT / "games/desk_dungeon.js").read_text(encoding="utf-8")
check("legacyRelic: null," in dd_js, "desk_dungeon.js should default legacyRelic to null")
check("onResume: function" in dd_js, "desk_dungeon.js missing onResume hook")
check("getSnapshot: function" in dd_js, "desk_dungeon.js missing getSnapshot hook")
check("toggleSpeed: function" in dd_js, "desk_dungeon.js missing toggleSpeed hook")
check("toggleDps: function" in dd_js, "desk_dungeon.js missing toggleDps hook")
check("function applyAutoCounter()" in dd_js, "desk_dungeon.js missing applyAutoCounter")
check("function ensureBounties()" in dd_js, "desk_dungeon.js missing ensureBounties")
check("cbm.monsters" not in dd_js, "desk_dungeon.js Bestiary must read cbm.enemies, not nonexistent cbm.monsters")
check("sunfireCd = Math.max(0, sunfireCd - simDt)" in dd_js, "sunfireCd must scale with simDt at 2x speed")
check("orbitalCd = Math.max(0, orbitalCd - simDt)" in dd_js, "orbitalCd must scale with simDt at 2x speed")

# 7. Behavioral JS check via Node (if available): Bestiary atlas resolution + compressed QR save round-trip
import shutil, subprocess
if shutil.which("node"):
    js_test = r"""
const fs = require("fs");
const vm = require("vm");
const zlib = require("zlib");
const ctx = { window: {}, TextEncoder, Uint8Array };
vm.runInNewContext(fs.readFileSync("games/qrcode.js", "utf8"), ctx);
vm.runInNewContext(fs.readFileSync("games/dungeon_atlas.js", "utf8"), ctx);
vm.runInNewContext(fs.readFileSync("games/dungeon_data.js", "utf8"), ctx);
const D = ctx.window.SUNSPIRE_DATA;
const QR = ctx.window.SUNSPIRE_QR;
const bosses = D.BIOMES.filter(b => b.boss && b.boss.name).length;
const foes = D.BIOMES.reduce((n, b) => n + (Array.isArray(b.enemies) ? b.enemies.filter(Boolean).length : 0), 0);
if (bosses !== 50 || foes !== 150) throw new Error(`Expected 50 bosses & 150 foes, got ${bosses}/${foes}`);
const sampleSave = {
  v: 3, depth: 35, maxDepth: 40, stage: 2, ascension: 0, gold: 45000, shards: 120, xp: 300, lvl: 28, bosses: 14,
  heroClass: "sunblade", companions: ["dawnpriestess", "ironwright"], autoCast: true, stance: "fury",
  gear: {
    weapon: { uid: "w1", slot: "weapon", name: "Executioner Sunblade", pwr: 140, rarity: 3, trait: "executioner", temper: 4, setId: "sunspire_regalia" },
    armor: { uid: "a1", slot: "armor", name: "Dawnward Plate", pwr: 130, rarity: 3, trait: "aegis_ward", temper: 3, setId: "sunspire_regalia" },
    trinket: { uid: "t1", slot: "trinket", name: "Haste Filigree", pwr: 110, rarity: 2, trait: "chrono_shard", temper: 2, setId: null },
    banner: { uid: "b1", slot: "banner", name: "Concord Crest", pwr: 115, rarity: 2, trait: "synergy_std", temper: 2, setId: null }
  },
  satchel: Array.from({ length: 6 }, (_, i) => ({ uid: "s" + i, slot: "weapon", name: "Siegebreaker Glaive", pwr: 120 + i, rarity: 2, trait: "siegebreaker", temper: 0, setId: "wilds_warden" })),
  combatSpeed: 2,
  loadouts: [
    { heroClass: "sunblade", companions: ["dawnpriestess", "ironwright"], stance: "fury" },
    { heroClass: "grovewarden", companions: ["frostbow", "dawnpriestess"], stance: "bastion" },
    null
  ],
  bestiary: {
    bosses: Object.fromEntries(D.BIOMES.slice(0, 15).map(b => [b.boss.name, 2])),
    enemies: Object.fromEntries(D.BIOMES.slice(0, 15).flatMap(b => b.enemies.map(e => [e, 9])))
  },
  bounties: { day: "2026-12-24", list: [{ id: "kills", label: "Slay 25 Spire Foes", goal: 25, prog: 10, gold: 900, shards: 6, claimed: false }] },
  legacyRelic: null, lastSaveTs: Date.now()
};
const z = zlib.deflateRawSync(Buffer.from(JSON.stringify(sampleSave)));
const code = "SUNSPIRE2:" + z.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const url = "https://benfinkels.github.io/sunspire/#save=" + encodeURIComponent(code);
const qr = QR.encode(url);
if (qr.version > 32) throw new Error(`Compressed QR version too dense: v${qr.version} (${url.length}B)`);
const b64 = code.slice("SUNSPIRE2:".length).replace(/-/g, "+").replace(/_/g, "/");
const back = JSON.parse(zlib.inflateRawSync(Buffer.from(b64, "base64")).toString("utf8"));
if (back.depth !== 35 || back.satchel.length !== 6) throw new Error("Compressed save round-trip mismatch");
"""
    res = subprocess.run(["node", "-e", js_test], cwd=str(ROOT), capture_output=True, text=True)
    check(res.returncode == 0, f"Behavioral JS check failed: {res.stderr.strip() or res.stdout.strip()}")

if errors:
    print("FAIL:")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"PASS: {len(required)} core files, {len(asset_refs)} dungeon sprites/biomes, {len(trait_ids)} trait icons verified, 0 leaks.")
