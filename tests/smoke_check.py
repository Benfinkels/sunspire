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

if errors:
    print("FAIL:")
    for e in errors:
        print(" -", e)
    sys.exit(1)

print(f"PASS: {len(required)} core files, {len(asset_refs)} dungeon sprites/biomes, {len(trait_ids)} trait icons verified, 0 leaks.")
