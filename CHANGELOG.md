# Sunspire Changelog

## v0.2.1 (2026-12-27) — Streamlined 3-Tab Camp, Auto-Equip & Interactive Quick Guide
- **3-Tab Camp Declutter (`HERO` | `PARTY` | `WORLD`):** Collapsed 6 top-level Camp tabs into 3 clean spaces. Talent swapping, Gold Rank-Up infusion, Slot Tempering/Masterworking, and the 8 Chase Uber Talents now live directly inside `HERO`, while `WORLD` groups `REALMS`, `BOUNTIES`, `VAULT`, and `BESTIARY` under one compact sub-bar.
- **Smart Auto-Equip Toggle (Default ON):** Automatically equips higher-power drops (while preserving Slot Temper and never breaking active 2pc/4pc Set bonuses) and salvages pure downgrades into Shards; toggle `AUTO-EQUIP: OFF` in `HERO` anytime for manual bag sorting.
- **4-Step Interactive Quick Guide:** Auto-opens once for new & returning players to explain the idle loop, Boss Gatekeepers + Auto-Counter, Hero Temper/Talents, and Weather/Audio/World controls, and is always replayable via the `?` button in the top bar.
- **Plain-English Tab Hints:** Added concise 1-line guidance bars in `HERO` and `PARTY` so every resource (Gold vs. Shards) and counter badge is immediately clear.

## v0.2.0 (2026-12-26) — Immersion, Talent Codex & Endgame Rebalance
- **Collectible Talent Codex & 8 Chase Uber Talents:** All 20 traits unlock & rank up (R1–R5) via drops or Gold Infusion and can be freely slotted into 4 Talent sockets without sacrificing gear power; 8 rule-breaking Uber Talents unlock via rare Boss drops, achievements, or the 1M Gold Dragonhoard prestige sink.
- **Slot-Bound Tempering + Masterworking:** Tempering now lives on the gear slot (upgrading gear keeps your `+N` temper!) with +25% Masterwork surge milestones every 4th level.
- **Audio Engine Overhaul:** Added Master Volume slider, independent SFX & Music toggles, procedural dark-fantasy lute/harp + boss war-drum combat music, and enemy/incoming hit, block, dodge, orb, and Uber drop SFX.
- **Real-World Local Weather:** Heatwave, Rain & Storm, Winter Frost, Gale Winds, and Clear Skies now alter combat damage/healing/speed, tilt loot drop pools, and render live weather overlays (with optional zero-API-key Open-Meteo local sync + preset selector).
- **Visual Talent Feedback:** Equipped Weapon/Armor/Trinket/Uber talents render distinct hero auras, orbiting Mirror Prism crystals, double cleave arcs, fire embers, frost rings, and lightning slashes.
- **Endgame & Combat Fixes:** Rebalanced T0–T25 scaling curve & multiplicative Hero Level scaling, added Double-Trait Gatekeeper Bosses at Ascension T3+, Juiced Crossroads gold sink + AFK Standing Orders, fixed Ironclad armor bypass, Grovewarden weapon procs, Lyra Slam Barrier threshold, Cinder Mail on bosses, Thorns scaling, manual spell buttons when Auto-Cast is off, and `B`/`T` number formatting.

## v0.1.0 (2026-12-23) — Standalone Playtest Launch
- Extracted standalone Sunspire PWA build from `shield-deck` (50 Biomes, 5 Acts, 4 Heroes, 4 Companions, 20 Gear Traits, 5 Item Sets, Mounts & Transmogs).
- Added responsive 16:9 Retina stage scaling for Windows desktop/corner windows and iPhone (landscape + portrait).
- Added localStorage saves, automatic Offline Expedition Chest catch-up on app/tab resume (up to 12 hours), and local midnight–5 AM Blood Moon event.
- Added Playtest Menu (`⚙`) with one-tap Playtest Report copy/email and `SUNSPIRE1:` Save Transfer codes (Windows ↔ iPhone).
- Added PWA manifest, custom icons, and offline art caching Service Worker with network-first code auto-updates.
