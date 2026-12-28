# Sunspire Changelog

## v0.2.4 (2026-12-28) — Dynamic Hero Weapon Swings & Dash-Strike Choreography
- **Animated Forged Spectral Weapons:** Added a physically sweeping Greatsword/Runeblade for Sunblade & Ashen Vow (alternating overhead downward chops, upward backhand slashes, and double-arc finisher cleaves), a radiant drawing Elven Longbow + knocked energy arrow & muzzle shock-ring for Grovewarden, and overhead Runic Staff sweeps for Dawnweaver — all tinted to your active Weapon Talent.
- **Full-Arena Melee Dash-Strikes:** Sunblade & Ashen Vow now lunge right into melee range of the enemy with multi-ghost motion afterimages, ground dust kicks, and curved `sword_arc` slashes across the target; Grovewarden performs an agile backstep-hop on finishers/ults with bolder comet-tailed arrows.
- **Readable 2x Swing Cadence:** Tuned Hero swing & dash spring-back decay so every sword arc and bow draw reads cleanly even at 2x Combat Speed.

## v0.2.3 (2026-12-28) — Combat Animation & Signature VFX Overhaul
- **Mirror Prism Deflect Polish:** Added a glowing hexagonal prism barrier flash, refraction ring, and orbiting crystal flare on every reflected orb.
- **Enemy Death Dissolve & Ground Shockwaves:** Slain foes and Bosses now recoil, fade, and shatter with 2.5D perspective ground shockwave rings and embers instead of disappearing in one frame.
- **Signature Skill & Status VFX:** Added bespoke animations for Thermal Shatter & Freeze (`ice_shatter` frost spikes + crystal encasement), Lyra Dawnpriestess (`heal_beam` + rising golden `heal_pillar`), Vex Duskhexer & Soul Execute (`curse_sigil` violet rune circles), Crit/Execute impacts (`slash_x`), Gilded Veil Phase-Blink dodge afterimages, Borin Powder Keg fuse trails, Grovewarden glowing Elven bow arcs, and pulsing Boss Slam ground danger telegraphs.
- **Unique Active Uber Talent Auras:** Equipped Uber Talents now render iconic hero visuals (e.g. rotating golden clockwork ring & sweeping hands for Chronoweaver's Hourglass, Solar Sovereign sun-corona rays, Reaper's Crown shadow wisps, Dragonhoard rising gold embers, Stormcaller arcs).

## v0.2.2 (2026-12-28) — Endgame Gold Sinks & Zero-Clutter Auto-Salvage
- **Gold → Shards Transmute & Direct Gold Tempering:** Added a **Buy Shards** button (`+10✦` to `+100✦` scaling with Ascension) right beside **Forge Set** in `HERO`, and made **Temper / Masterwork** seamlessly spend Gold whenever Shards run low so late-game Gold hoards always convert into real power.
- **AUTO: JUICED Crossroads Standing Order:** Players with surplus Gold can now set Crossroads to auto-spend Gold on Juiced Gauntlets (3x Shards, Mythic Sets, 3x Uber odds) while AFK, safely falling back to Elite if Gold dips.
- **Strict Zero-Flood Auto-Salvage (`AUTO-EQUIP: ON`):** Any non-upgrade drop (including lower-power off-set Act drops once their Transmog & Talent copy are unlocked) now auto-salvages straight into Shards instead of piling up in the 6-slot satchel; existing bag clutter auto-sweeps on load or when toggling Auto-Equip ON.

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
