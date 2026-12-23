window.SUNSPIRE_BIOMES = [
  /* ===================== ACT I (1–10): THE SUNSPIRE REALMS ===================== */
  {
    "id": "gilded_canopy", "act": 1, "name": "THE GILDED CANOPY", "subtitle": "AUTUMN SPIRES OF AURELION",
    "bg": "assets/dungeon/biome_gilded_canopy.webp",
    "palette": {"sky": "#1c0e12", "mid": "#3b1c1f", "floor": "#281b1a", "accent": "#d4af37", "trim": "#c23b22", "enemy": "#e2b887"},
    "ambient": "leaves", "bgPrompt": "enchanted crimson-and-amber autumn elven highland with slender alabaster and gold spires, emerald hanging lanterns, golden waterfall valley",
    "enemies": ["Gilded Construct", "Sunthorn Stalker", "Runebound Acolyte"],
    "enemySprites": {"brute": "assets/dungeon/enemy_brute.webp", "swarmer": "assets/dungeon/enemy_swarmer.webp", "cultist": "assets/dungeon/enemy_cultist.webp"},
    "enemyPrompts": {"brute": "sandstone and tarnished gold construct golem with tower shield", "swarmer": "thorny dark obsidian shadow hound with crimson spines", "cultist": "crimson hooded elven shadow acolyte conjuring violet orb"},
    "boss": {"id": "boss_vaelor", "name": "VAELOR THE SUNBOUND", "trait": "armored", "sprite": "assets/dungeon/enemy_boss.webp", "prompt": "colossal crimson-and-gold horned dread champion with blazing chest core and golden halberd"}
  },
  {
    "id": "deepstone_halls", "act": 1, "name": "HALLS OF DEEPSTONE", "subtitle": "ANCIENT BASALT BRIDGES",
    "bg": "assets/dungeon/biome_deepstone.webp",
    "palette": {"sky": "#0b0f17", "mid": "#1c2433", "floor": "#171a21", "accent": "#e09f3e", "trim": "#d95d39", "enemy": "#9ca3af"},
    "ambient": "embers", "bgPrompt": "colossal subterranean dwarven basalt cathedral bridge with octagonal rune pillars, bronze fire braziers, distant lava fissure",
    "enemies": ["Deepstone Golem", "Basalt Drudge", "Cinder Chanter"],
    "enemySprites": {"brute": "assets/dungeon/enemy_deepstone_golem.webp", "swarmer": "assets/dungeon/enemy_basalt_drudge.webp", "cultist": "assets/dungeon/enemy_cinder_chanter.webp"},
    "enemyPrompts": {"brute": "hulking dark basalt and magma-cracked dwarven stone golem with carved slab shield", "swarmer": "crouched subterranean stone spider-hound with glowing amber eyes", "cultist": "hooded soot-stained dwarven ash-priest holding flaming iron censer staff"},
    "boss": {"id": "boss_khargor", "name": "KHARGOR THE ANVIL KING", "trait": "berserker", "sprite": "assets/dungeon/boss_khargor.webp", "prompt": "colossal subterranean dwarven dread-lord in molten-veined black iron armor with horned crown and twin magma warhammers"}
  },
  {
    "id": "weeping_vale", "act": 1, "name": "THE WEEPING VALE", "subtitle": "MOONLIT SILVER WATERFALLS",
    "bg": "assets/dungeon/biome_weeping_vale.webp",
    "palette": {"sky": "#0b1422", "mid": "#162940", "floor": "#131f2e", "accent": "#93c5fd", "trim": "#60a5fa", "enemy": "#cbd5e1"},
    "ambient": "mist", "bgPrompt": "moonlit high-fantasy elven valley of towering silver waterfalls, delicate white marble bridges, twilight mist and weeping silver willows",
    "enemies": ["Silver Warden", "Vale Hound", "Tidebinder"],
    "enemySprites": {"brute": "assets/dungeon/enemy_silver_warden.webp", "swarmer": "assets/dungeon/enemy_vale_hound.webp", "cultist": "assets/dungeon/enemy_tidebinder.webp"},
    "enemyPrompts": {"brute": "spectral moonlit elven armored knight in tarnished silver plate with crescent tower shield", "swarmer": "sleek misty silver-furred spirit wolf with pale glowing antlers", "cultist": "hovering pale-silver and twilight-blue elven water-mage conjuring luminous water sphere"},
    "boss": {"id": "boss_lyralei", "name": "LYRALEI THE PALE CHOIR", "trait": "regenerating", "sprite": "assets/dungeon/boss_lyralei.webp", "prompt": "towering ethereal moonlit elven wraith queen in silver-white silk with floating fractured halo and crystal scepter"}
  },
  {
    "id": "sunforge_citadel", "act": 1, "name": "SUNFORGE CITADEL", "subtitle": "CRIMSON & GOLD SANCTUARY",
    "bg": "assets/dungeon/biome_sunforge.webp",
    "palette": {"sky": "#200b10", "mid": "#4a151d", "floor": "#291416", "accent": "#f59e0b", "trim": "#ef4444", "enemy": "#fca5a5"},
    "ambient": "embers", "bgPrompt": "colossal crimson and burnished-gold grand elven palace corridor with soaring stained-glass sunbeams, marble arches, golden incense braziers",
    "enemies": ["Crimson Templar", "Sunspire Lynx", "Solar Arcanist"],
    "enemySprites": {"brute": "assets/dungeon/enemy_crimson_templar.webp", "swarmer": "assets/dungeon/enemy_sunspire_lynx.webp", "cultist": "assets/dungeon/enemy_solar_arcanist.webp"},
    "enemyPrompts": {"brute": "imposing gilded crimson cathedral sentinel knight with crested helm and sun kite shield", "swarmer": "armored crimson-maned golden battle lynx with blazing amber eyes", "cultist": "floating gilded crimson-and-ivory masked solar magister conjuring golden flame orb"},
    "boss": {"id": "boss_solarius", "name": "ARCHON SOLARIUS", "trait": "arcane", "sprite": "assets/dungeon/boss_solarius.webp", "prompt": "majestic towering gilded solar seraph in crimson-gold cathedral plate with fiery feathered wings and blazing sun-spear"}
  },
  {
    "id": "amber_orchard", "act": 1, "name": "THE AMBER ORCHARD", "subtitle": "GOLDEN PETAL TERRACES",
    "bg": "assets/dungeon/biome_amber_orchard.webp",
    "palette": {"sky": "#22120a", "mid": "#4a2511", "floor": "#2b190f", "accent": "#fbbf24", "trim": "#ea580c", "enemy": "#fed7aa"},
    "ambient": "leaves", "bgPrompt": "sun-drenched terraced elven orchard of giant golden-leafed trees, ornate brass trellises, carved sandstone pavilions, warm honey dusk light",
    "enemies": ["Orchard Sentinel", "Gilded Hornet", "Petal Weaver"],
    "enemySprites": {"brute": "assets/dungeon/enemy_orchard_sentinel.webp", "swarmer": "assets/dungeon/enemy_gilded_hornet.webp", "cultist": "assets/dungeon/enemy_petal_weaver.webp"},
    "enemyPrompts": {"brute": "ancient brass-and-marble garden statue guardian with leaf-carved shield and halberd", "swarmer": "giant armored bronze-and-amber clockwork hornet beast diving left", "cultist": "robed autumn elven druid channeling swirling golden amber leaf vortex"},
    "boss": {"id": "boss_auriel", "name": "AURIEL THE HARVEST LORD", "trait": "regenerating", "sprite": "assets/dungeon/boss_auriel.webp", "prompt": "regal antlered golden-armored autumn elven sovereign with flowing amber-leaf cloak and radiant golden scythe"}
  },
  {
    "id": "emerald_athenaeum", "act": 1, "name": "EMERALD ATHENAEUM", "subtitle": "TOWERING ARCANE ARCHIVES",
    "bg": "assets/dungeon/biome_athenaeum.webp",
    "palette": {"sky": "#091916", "mid": "#13362d", "floor": "#142420", "accent": "#34d399", "trim": "#d4af37", "enemy": "#a7f3d0"},
    "ambient": "sparks", "bgPrompt": "monumental high-fantasy elven grand library hall with towering gilded bookshelves, floating emerald crystal chandeliers, marble spiral galleries",
    "enemies": ["Tome Golem", "Ink Wisp", "Archivist Shade"],
    "enemySprites": {"brute": "assets/dungeon/enemy_tome_golem.webp", "swarmer": "assets/dungeon/enemy_ink_wisp.webp", "cultist": "assets/dungeon/enemy_archivist_shade.webp"},
    "enemyPrompts": {"brute": "heavy enchanted brass-bound stone library automaton carrying glowing rune tablet shield", "swarmer": "ferocious winged emerald arcane familiar creature with glowing crystal claws", "cultist": "floating gilded emerald-robed elven archivist casting glowing emerald glyph orb"},
    "boss": {"id": "boss_velorin", "name": "MAGISTER VELORIN", "trait": "arcane", "sprite": "assets/dungeon/boss_velorin.webp", "prompt": "towering levitating elven high archmage in emerald-and-gold brocade surrounded by orbiting floating spellbooks and emerald crystal staff"}
  },
  {
    "id": "crimson_viaduct", "act": 1, "name": "CRIMSON VIADUCT", "subtitle": "HIGH BRIDGES OF SUNSTONE",
    "bg": "assets/dungeon/biome_crimson_viaduct.webp",
    "palette": {"sky": "#260f14", "mid": "#521c24", "floor": "#2b1619", "accent": "#f87171", "trim": "#d4af37", "enemy": "#fecaca"},
    "ambient": "leaves", "bgPrompt": "soaring crimson-and-ivory stone aqueduct bridge spanning a deep misty sunset canyon, golden griffon statues lining the parapet, warm scarlet clouds",
    "enemies": ["Bridge Halberdier", "Canyon Drake", "Banner Mage"],
    "enemySprites": {"brute": "assets/dungeon/enemy_bridge_halberdier.webp", "swarmer": "assets/dungeon/enemy_canyon_drake.webp", "cultist": "assets/dungeon/enemy_banner_mage.webp"},
    "enemyPrompts": {"brute": "heavy crimson-plumed elven bridge warden in gilded scale plate with tall tower shield", "swarmer": "sleek scarlet-scaled crested cliff drake beast swooping low left", "cultist": "crimson war-banner mage in scarlet mantle holding glowing ruby lantern staff"},
    "boss": {"id": "boss_kaledor", "name": "GENERAL KALEDOR", "trait": "armored", "sprite": "assets/dungeon/boss_kaledor.webp", "prompt": "colossal winged-helm crimson-and-gold elven warlord in royal dragon-plate wielding massive gilded greatsword and tower shield"}
  },
  {
    "id": "sunlit_catacombs", "act": 1, "name": "SUNLIT CATACOMBS", "subtitle": "GILDED ANCESTOR CRYPTS",
    "bg": "assets/dungeon/biome_sunlit_catacombs.webp",
    "palette": {"sky": "#17110d", "mid": "#302319", "floor": "#211913", "accent": "#eab308", "trim": "#a16207", "enemy": "#e7e5e4"},
    "ambient": "sparks", "bgPrompt": "ancient noble elven marble crypt pierced by dusty golden shafts of sunlight from ceiling grates, gilded sarcophagi, flickering tall wax candles",
    "enemies": ["Tomb Knight", "Crypt Jackal", "Relic Cantor"],
    "enemySprites": {"brute": "assets/dungeon/enemy_tomb_knight.webp", "swarmer": "assets/dungeon/enemy_crypt_jackal.webp", "cultist": "assets/dungeon/enemy_relic_cantor.webp"},
    "enemyPrompts": {"brute": "ancient skeletal elven royal guard in tarnished gold filigree armor and kite shield", "swarmer": "mummified gold-banded crypt jackal hound with glowing amber eyes", "cultist": "hooded ivory-and-gold funerary spirit priest carrying glowing golden incense orb"},
    "boss": {"id": "boss_serephina", "name": "LADY SEREPHINA", "trait": "regenerating", "sprite": "assets/dungeon/boss_serephina.webp", "prompt": "regal ghostly gilded elven empress wraith in ornate golden burial armor and flowing tattered ivory veil wielding radiant claymore"}
  },
  {
    "id": "quartz_sanctuary", "act": 1, "name": "QUARTZ SANCTUARY", "subtitle": "PRISM CRYSTAL GROTTO",
    "bg": "assets/dungeon/biome_quartz_sanctuary.webp",
    "palette": {"sky": "#140e1f", "mid": "#2b1c40", "floor": "#1d1529", "accent": "#e879f9", "trim": "#38bdf8", "enemy": "#f5d0fe"},
    "ambient": "sparks", "bgPrompt": "cathedral-sized crystal cavern filled with colossal rose-quartz and emerald crystal spires refracting rainbow sunbeams across polished white stone",
    "enemies": ["Prism Golem", "Shard Crawler", "Crystal Seer"],
    "enemySprites": {"brute": "assets/dungeon/enemy_prism_golem.webp", "swarmer": "assets/dungeon/enemy_shard_crawler.webp", "cultist": "assets/dungeon/enemy_crystal_seer.webp"},
    "enemyPrompts": {"brute": "massive crystalline rose-quartz and gold-veined golem brute with faceted crystal shield", "swarmer": "agile crystalline four-legged shard beast with glowing amethyst spines", "cultist": "masked crystal-crowned arcane mystic levitating with glowing prismatic sphere"},
    "boss": {"id": "boss_prismatic", "name": "THE PRISM ARCHON", "trait": "arcane", "sprite": "assets/dungeon/boss_prismatic.webp", "prompt": "colossal floating crystalline seraph construct of rose-quartz, emerald, and burnished gold rings radiating prismatic arcane energy"}
  },
  {
    "id": "ivory_bastion", "act": 1, "name": "THE IVORY BASTION", "subtitle": "GREAT GATE OF DAWN",
    "bg": "assets/dungeon/biome_ivory_bastion.webp",
    "palette": {"sky": "#1b1614", "mid": "#3a2e28", "floor": "#241d19", "accent": "#f5d07a", "trim": "#dc2626", "enemy": "#f5f5f4"},
    "ambient": "embers", "bgPrompt": "monumental white-marble and burnished-gold fortress gatehouse at sunrise, colossal arched brass doors, fluttering crimson banners, gleaming spear racks",
    "enemies": ["Dawn Phalanx", "Bastion Griffin", "Sun Cleric"],
    "enemySprites": {"brute": "assets/dungeon/enemy_dawn_phalanx.webp", "swarmer": "assets/dungeon/enemy_bastion_griffin.webp", "cultist": "assets/dungeon/enemy_sun_cleric.webp"},
    "enemyPrompts": {"brute": "towering ivory-and-gold paladin phalanx knight with massive sun-embossed wall shield", "swarmer": "armored golden-feathered war griffin beast lunging fiercely left", "cultist": "crimson-and-ivory dawn battle cleric summoning radiant golden solar sphere"},
    "boss": {"id": "boss_aldric", "name": "HIGH LORD ALDRIC", "trait": "armored", "sprite": "assets/dungeon/boss_aldric.webp", "prompt": "colossal gilded-ivory supreme knight commander in ornate lion-crested plate armor with radiant golden warhammer and fortress shield"}
  },

  /* ===================== ACT II (11–20): THE SHROUDED WILDS ===================== */
  {
    "id": "briarwood_hollow", "act": 2, "name": "BLIGHTED BRIARWOOD", "subtitle": "ANCIENT LANTERN GROVE",
    "bg": "assets/dungeon/biome_briarwood.webp",
    "palette": {"sky": "#091512", "mid": "#152b24", "floor": "#141f1a", "accent": "#34d399", "trim": "#10b981", "enemy": "#86efac"},
    "ambient": "leaves", "bgPrompt": "ancient haunted ironwood forest at dusk, gnarled cathedral dead trees draped with wrought-iron amber lanterns, low emerald mist and mossy cairns",
    "enemies": ["Ironbark Brute", "Briar Hound", "Blight Caller"],
    "enemySprites": {"brute": "assets/dungeon/enemy_ironbark_brute.webp", "swarmer": "assets/dungeon/enemy_briar_hound.webp", "cultist": "assets/dungeon/enemy_blight_caller.webp"},
    "enemyPrompts": {"brute": "massive mossy dark-wood forest golem with gnarled shield-arm and emerald eyes", "swarmer": "feral thorny emerald-eyed forest stalker beast woven from twisted brambles", "cultist": "hunched antlered swamp-witch cultist in mossy robes holding emerald lantern staff"},
    "boss": {"id": "boss_thornmaw", "name": "THORNMAW THE UNDYING", "trait": "regenerating", "sprite": "assets/dungeon/boss_thornmaw.webp", "prompt": "colossal ancient corrupted ironwood treant behemoth with crimson brambles, hanging amber lanterns, and pulsing emerald chest core"}
  },
  {
    "id": "sunken_cloister", "act": 2, "name": "THE SUNKEN CLOISTER", "subtitle": "FLOODED EMERALD AQUEDUCTS",
    "bg": "assets/dungeon/biome_cloister.webp",
    "palette": {"sky": "#06161d", "mid": "#0f2e3a", "floor": "#0c2029", "accent": "#2dd4bf", "trim": "#14b8a6", "enemy": "#99f6e4"},
    "ambient": "mist", "bgPrompt": "flooded subterranean ancient elven marble aqueduct and ruined arches dripping into mirror pools, glowing emerald-teal bioluminescent moss and crystal stalactites",
    "enemies": ["Sunken Warden", "Reef Stalker", "Abyssal Seer"],
    "enemySprites": {"brute": "assets/dungeon/enemy_sunken_warden.webp", "swarmer": "assets/dungeon/enemy_reef_stalker.webp", "cultist": "assets/dungeon/enemy_abyssal_seer.webp"},
    "enemyPrompts": {"brute": "heavy verdigris-bronze temple sentinel covered in glowing teal barnacles with bronze shield", "swarmer": "sleek dark-teal amphibious finned cavern prowler with bioluminescent dorsal spines", "cultist": "floating coral-crowned sunken oracle in sea-silk robes channeling teal pearl orb"},
    "boss": {"id": "boss_seraph", "name": "TIDEWARDEN SERAPH", "trait": "arcane", "sprite": "assets/dungeon/boss_seraph.webp", "prompt": "towering ancient coral-encrusted bronze aquatic guardian boss with kelp cloak and glowing bioluminescent bronze trident"}
  },
  {
    "id": "whispering_fen", "act": 2, "name": "WHISPERING FEN", "subtitle": "LANTERN MARSHLANDS",
    "bg": "assets/dungeon/biome_whispering_fen.webp",
    "palette": {"sky": "#0c1412", "mid": "#1b2e28", "floor": "#15211c", "accent": "#84cc16", "trim": "#a3e635", "enemy": "#bef264"},
    "ambient": "mist", "bgPrompt": "eerie moonlit fantasy cypress swamp with half-sunken stone ruins, glowing pale will-o-wisps drifting over black water, wooden boardwalk bridge",
    "enemies": ["Bog Crusher", "Fen Lurker", "Mire Hag"],
    "enemySprites": {"brute": "assets/dungeon/enemy_bog_crusher.webp", "swarmer": "assets/dungeon/enemy_fen_lurker.webp", "cultist": "assets/dungeon/enemy_mire_hag.webp"},
    "enemyPrompts": {"brute": "hulking peat-moss and weathered stone marsh troll carrying mossy oak slab shield", "swarmer": "lean amphibious swamp stalker reptile with glowing lime-green eyes", "cultist": "floating willow-draped swamp witch holding glowing skull lantern"},
    "boss": {"id": "boss_morvath", "name": "MORVATH OF THE MIRE", "trait": "regenerating", "sprite": "assets/dungeon/boss_morvath.webp", "prompt": "colossal horned bog-king revenant draped in hanging moss, rusted gold crown, and gnarled staff glowing with swamp fire"}
  },
  {
    "id": "mycelial_vault", "act": 2, "name": "MYCELIAL VAULT", "subtitle": "LUMINOUS SPORE CAVERNS",
    "bg": "assets/dungeon/biome_mycelial_vault.webp",
    "palette": {"sky": "#110d1c", "mid": "#261c3d", "floor": "#191326", "accent": "#c084fc", "trim": "#2dd4bf", "enemy": "#e9d5ff"},
    "ambient": "sparks", "bgPrompt": "vast underground fantasy grotto filled with towering glowing violet and teal giant mushrooms, carved ancient stone arches draped in glowing spores",
    "enemies": ["Spore Colossus", "Mycelium Runner", "Cap Weaver"],
    "enemySprites": {"brute": "assets/dungeon/enemy_spore_colossus.webp", "swarmer": "assets/dungeon/enemy_mycelium_runner.webp", "cultist": "assets/dungeon/enemy_cap_weaver.webp"},
    "enemyPrompts": {"brute": "massive armored fungal-cap stone giant with glowing violet spore shield", "swarmer": "fast luminescent purple mushroom-crested cavern beast lunging left", "cultist": "hooded fungal-crowned cavern mystic releasing glowing violet spore orb"},
    "boss": {"id": "boss_sporelorn", "name": "MYCELIA THE BLOOM", "trait": "arcane", "sprite": "assets/dungeon/boss_sporelorn.webp", "prompt": "colossal luminescent fungal sovereign with wide glowing violet-and-teal cap crown and swirling spore tendrils"}
  },
  {
    "id": "silverleaf_glade", "act": 2, "name": "SILVERLEAF GLADE", "subtitle": "STARLIT ANCIENT GROVE",
    "bg": "assets/dungeon/biome_silverleaf_glade.webp",
    "palette": {"sky": "#0c1324", "mid": "#1b2847", "floor": "#141d30", "accent": "#e2e8f0", "trim": "#818cf8", "enemy": "#f1f5f9"},
    "ambient": "leaves", "bgPrompt": "enchanted nocturnal ancient woodland with towering silver-barked trees, shimmering starlight leaves, carved elven moon-shrine arches along a stone path",
    "enemies": ["Starwood Guard", "Moon Panther", "Grove Oracle"],
    "enemySprites": {"brute": "assets/dungeon/enemy_starwood_guard.webp", "swarmer": "assets/dungeon/enemy_moon_panther.webp", "cultist": "assets/dungeon/enemy_grove_oracle.webp"},
    "enemyPrompts": {"brute": "regal silver-armored woodland sentinel knight with leaf-engraved silver tower shield", "swarmer": "sleek midnight-furred astral shadow panther with silver star markings", "cultist": "silver-veiled moonlight elven oracle holding crescent moon crystal staff"},
    "boss": {"id": "boss_celestia", "name": "STAG-KING ORION", "trait": "berserker", "sprite": "assets/dungeon/boss_celestia.webp", "prompt": "colossal spectral armored great stag centaur-knight in silver filigree plate with blazing starlight antlers and greatspear"}
  },
  {
    "id": "barrow_downs", "act": 2, "name": "THE BARROW DOWNS", "subtitle": "FOG-SHROUDED MEGALITHS",
    "bg": "assets/dungeon/biome_barrow_downs.webp",
    "palette": {"sky": "#101417", "mid": "#222b30", "floor": "#181d21", "accent": "#94a3b8", "trim": "#22c55e", "enemy": "#cbd5e1"},
    "ambient": "mist", "bgPrompt": "misty highland burial mounds under a pale moon, towering mossy standing stones etched with faint green runes, ancient broken stone causeway",
    "enemies": ["Barrow Wight", "Grave Wolf", "Rune Necromancer"],
    "enemySprites": {"brute": "assets/dungeon/enemy_barrow_wight.webp", "swarmer": "assets/dungeon/enemy_grave_wolf.webp", "cultist": "assets/dungeon/enemy_rune_necromancer.webp"},
    "enemyPrompts": {"brute": "ancient bronze-armored undead barrow wight lord with rusted round shield and sword", "swarmer": "gaunt ghostly bone-plated dire wolf with eerie pale-green eyes", "cultist": "tattered dark-robed barrow necromancer raising glowing pale-green spirit orb"},
    "boss": {"id": "boss_wightking", "name": "KING OF THE BARROWS", "trait": "armored", "sprite": "assets/dungeon/boss_wightking.webp", "prompt": "colossal ancient crowned undead king in weathered bronze-and-iron burial plate with tattered funeral shroud and cursed runeblade"}
  },
  {
    "id": "rootbound_temple", "act": 2, "name": "ROOTBOUND TEMPLE", "subtitle": "OVERGROWN SANCTUM",
    "bg": "assets/dungeon/biome_rootbound_temple.webp",
    "palette": {"sky": "#0f1710", "mid": "#203322", "floor": "#172118", "accent": "#a3e635", "trim": "#d97706", "enemy": "#d9f99d"},
    "ambient": "leaves", "bgPrompt": "colossal ancient sandstone jungle-forest temple strangled by giant golden-brown tree roots, sunlit mossy columns, carved stone steps and hanging vines",
    "enemies": ["Root Sentinel", "Vine Stalker", "Moss Hierophant"],
    "enemySprites": {"brute": "assets/dungeon/enemy_root_sentinel.webp", "swarmer": "assets/dungeon/enemy_vine_stalker.webp", "cultist": "assets/dungeon/enemy_moss_hierophant.webp"},
    "enemyPrompts": {"brute": "ancient vine-wrapped sandstone temple guardian golem with carved stone shield", "swarmer": "agile moss-covered jaguar temple construct with glowing jade eyes", "cultist": "masked ancient emerald-robed temple hierophant conjuring golden-green rune orb"},
    "boss": {"id": "boss_sylvanus", "name": "THE ROOTBOUND TITAN", "trait": "regenerating", "sprite": "assets/dungeon/boss_sylvanus.webp", "prompt": "colossal mossy temple colossus bound in massive living roots and gilded stone armor wielding giant jade-inlaid club"}
  },
  {
    "id": "amber_hollows", "act": 2, "name": "AMBER-SAP HOLLOWS", "subtitle": "PETRIFIED RESIN FOREST",
    "bg": "assets/dungeon/biome_amber_hollows.webp",
    "palette": {"sky": "#1f1208", "mid": "#42240d", "floor": "#291709", "accent": "#f59e0b", "trim": "#fbbf24", "enemy": "#fde68a"},
    "ambient": "embers", "bgPrompt": "hollow interior of a colossal petrified golden tree filled with glowing translucent amber resin waterfalls, carved amber arches and warm honey light",
    "enemies": ["Amber Golem", "Resin Mantis", "Sap Alchemist"],
    "enemySprites": {"brute": "assets/dungeon/enemy_amber_golem.webp", "swarmer": "assets/dungeon/enemy_resin_mantis.webp", "cultist": "assets/dungeon/enemy_sap_alchemist.webp"},
    "enemyPrompts": {"brute": "heavy translucent golden-amber crystal golem armored in dark bark plates", "swarmer": "ferocious amber-chitin giant scythe mantis creature lunging left", "cultist": "hooded gilded alchemist holding glowing golden resin flask orb"},
    "boss": {"id": "boss_amberqueen", "name": "THE AMBER MATRIARCH", "trait": "armored", "sprite": "assets/dungeon/boss_amberqueen.webp", "prompt": "colossal golden-amber chitinous royal guardian queen with burnished gold crown and glowing amber scythe blades"}
  },
  {
    "id": "mistwood_bridge", "act": 2, "name": "MISTWOOD BRIDGE", "subtitle": "HIGH CANOPY CROSSING",
    "bg": "assets/dungeon/biome_mistwood_bridge.webp",
    "palette": {"sky": "#0f171a", "mid": "#1f3036", "floor": "#162126", "accent": "#67e8f9", "trim": "#34d399", "enemy": "#cffafe"},
    "ambient": "mist", "bgPrompt": "high suspension stone-and-timber elven bridge soaring between colossal mist-shrouded redwood trunks, glowing lantern posts and drifting clouds below",
    "enemies": ["Canopy Knight", "Mist Wyvern", "Wind Caller"],
    "enemySprites": {"brute": "assets/dungeon/enemy_canopy_knight.webp", "swarmer": "assets/dungeon/enemy_mist_wyvern.webp", "cultist": "assets/dungeon/enemy_wind_caller.webp"},
    "enemyPrompts": {"brute": "agile dark-emerald armored elven bridge knight with feathered crest and kite shield", "swarmer": "sleek mist-gray feathered forest wyvern swooping fiercely left", "cultist": "floating wind-swept emerald-and-silver tempest mage conjuring glowing cyclone orb"},
    "boss": {"id": "boss_galewing", "name": "GALEWING SOVEREIGN", "trait": "berserker", "sprite": "assets/dungeon/boss_galewing.webp", "prompt": "colossal armored emerald-and-gold forest wyvern-lord with tattered storm wings and crackling jade-gold lightning"}
  },
  {
    "id": "heart_of_wilds", "act": 2, "name": "HEART OF THE WILDS", "subtitle": "ANCIENT WORLD-TREE SHRINE",
    "bg": "assets/dungeon/biome_heart_wilds.webp",
    "palette": {"sky": "#0a1a14", "mid": "#16382b", "floor": "#11241c", "accent": "#4ade80", "trim": "#fbbf24", "enemy": "#bbf7d0"},
    "ambient": "sparks", "bgPrompt": "sacred heart of an immortal forest, towering luminous golden-emerald world tree trunk ringed by carved stone sanctuary arches and floating spirit motes",
    "enemies": ["World-Tree Warden", "Emerald Stag", "Wilds Avatar"],
    "enemySprites": {"brute": "assets/dungeon/enemy_worldtree_warden.webp", "swarmer": "assets/dungeon/enemy_emerald_stag.webp", "cultist": "assets/dungeon/enemy_wilds_avatar.webp"},
    "enemyPrompts": {"brute": "majestic gold-and-living-wood sacred tree paladin with emerald crystal tower shield", "swarmer": "radiant emerald-maned spirit elk-hound bounding forward left", "cultist": "levitating golden-antlered forest spirit archdruid channeling emerald sun-orb"},
    "boss": {"id": "boss_verdanis", "name": "VERDANIS THE IMMORTAL", "trait": "regenerating", "sprite": "assets/dungeon/boss_verdanis.webp", "prompt": "colossal radiant emerald-and-gold living-bark forest god avatar with towering golden antlers and blazing emerald world-staff"}
  },

  /* ===================== ACT III (21–30): CINDER & FROST MARCHES ===================== */
  {
    "id": "obsidian_keep", "act": 3, "name": "THE OBSIDIAN KEEP", "subtitle": "VOLCANIC BASALT BASTION",
    "bg": "assets/dungeon/biome_obsidian.webp",
    "palette": {"sky": "#120c14", "mid": "#281b2d", "floor": "#1c151e", "accent": "#f97316", "trim": "#dc2626", "enemy": "#d6d3d1"},
    "ambient": "embers", "bgPrompt": "monumental storm-wracked volcanic basalt fortress ramparts, jagged black iron spires against crimson thunderheads with forked lightning and scarlet banners",
    "enemies": ["Obsidian Juggernaut", "Ash Reaver", "Pyre Warlock"],
    "enemySprites": {"brute": "assets/dungeon/enemy_obsidian_juggernaut.webp", "swarmer": "assets/dungeon/enemy_ash_reaver.webp", "cultist": "assets/dungeon/enemy_pyre_warlock.webp"},
    "enemyPrompts": {"brute": "hulking spiked black volcanic-iron armored brute with jagged iron tower shield", "swarmer": "lean charred-iron demonic cinder hound with glowing molten ribs", "cultist": "sinister horned volcanic warlock in charred crimson robes hurling fire orb"},
    "boss": {"id": "boss_malrik", "name": "MALRIK THE IRONCLAD", "trait": "armored", "sprite": "assets/dungeon/boss_malrik.webp", "prompt": "colossal volcanic black-iron dreadnought knight carrying enormous spiked obsidian shield and molten ember greatsword"}
  },
  {
    "id": "magma_foundry", "act": 3, "name": "THE MAGMA FOUNDRY", "subtitle": "CHAINED FORGE CHASM",
    "bg": "assets/dungeon/biome_magma_foundry.webp",
    "palette": {"sky": "#1f0c08", "mid": "#45190f", "floor": "#29120d", "accent": "#fb923c", "trim": "#ef4444", "enemy": "#fed7aa"},
    "ambient": "embers", "bgPrompt": "cavernous dwarven volcanic forge with giant suspended iron chains, pouring rivers of white-hot molten gold and magma, glowing furnace arches",
    "enemies": ["Furnace Automaton", "Slag Hound", "Smelter Priest"],
    "enemySprites": {"brute": "assets/dungeon/enemy_furnace_automaton.webp", "swarmer": "assets/dungeon/enemy_slag_hound.webp", "cultist": "assets/dungeon/enemy_smelter_priest.webp"},
    "enemyPrompts": {"brute": "massive riveted iron furnace-belly construct with glowing grate shield and forge hammer", "swarmer": "molten-cracked volcanic magma hound dripping embers lunging left", "cultist": "iron-masked volcanic forge priest swinging molten gold censer orb"},
    "boss": {"id": "boss_ignis", "name": "IGNIS THE FORGEHEART", "trait": "berserker", "sprite": "assets/dungeon/boss_ignis.webp", "prompt": "colossal molten-iron furnace titan boss with blazing lava chest cavity, iron crown, and twin flaming anvil-hammers"}
  },
  {
    "id": "frostheim_pass", "act": 3, "name": "FROSTHEIM PASS", "subtitle": "GLACIER SPIRE GORGE",
    "bg": "assets/dungeon/biome_frostheim_pass.webp",
    "palette": {"sky": "#081421", "mid": "#132c45", "floor": "#112030", "accent": "#38bdf8", "trim": "#e0f2fe", "enemy": "#bae6fd"},
    "ambient": "mist", "bgPrompt": "epic frozen mountain pass lined with colossal ancient Norse-inspired carved frost pillars, hanging icicles, snow-swept glacier cliffs and icy twilight",
    "enemies": ["Frost Giant-Kin", "Glacier Wolf", "Rime Caller"],
    "enemySprites": {"brute": "assets/dungeon/enemy_frost_giantkin.webp", "swarmer": "assets/dungeon/enemy_glacier_wolf.webp", "cultist": "assets/dungeon/enemy_rime_caller.webp"},
    "enemyPrompts": {"brute": "towering frost-rimmed iron-armored highland warrior with ice-crusted round tower shield", "swarmer": "massive white-furred ice-maned frost wolf beast with icy fangs", "cultist": "fur-cloaked frost shaman holding glowing glacier crystal staff"},
    "boss": {"id": "boss_skadi", "name": "JARL SKADIMIR", "trait": "armored", "sprite": "assets/dungeon/boss_skadi.webp", "prompt": "colossal horned frost-iron warlord giant in frosted steel plate and white wolf pelts wielding massive glacier battleaxe"}
  },
  {
    "id": "aurora_bridge", "act": 3, "name": "THE AURORA BRIDGE", "subtitle": "FROZEN SKY CAUSEWAY",
    "bg": "assets/dungeon/biome_aurora_bridge.webp",
    "palette": {"sky": "#07141f", "mid": "#102b3d", "floor": "#101e2b", "accent": "#34d399", "trim": "#38bdf8", "enemy": "#a7f3d0"},
    "ambient": "sparks", "bgPrompt": "colossal translucent ice-and-stone bridge spanning a frozen abyss beneath sweeping emerald and violet northern lights aurora sky, frosted spire lanterns",
    "enemies": ["Aurora Sentinel", "Ice Lynx", "Boreal Mage"],
    "enemySprites": {"brute": "assets/dungeon/enemy_aurora_sentinel.webp", "swarmer": "assets/dungeon/enemy_ice_lynx.webp", "cultist": "assets/dungeon/enemy_boreal_mage.webp"},
    "enemyPrompts": {"brute": "gleaming frost-crystal and silver armored bridge sentinel with translucent ice shield", "swarmer": "agile crystal-furred winter snow lynx leaping left", "cultist": "floating aurora-cloaked elven winter mage summoning glowing emerald-ice orb"},
    "boss": {"id": "boss_borealis", "name": "VALKYRIE BOREALIS", "trait": "arcane", "sprite": "assets/dungeon/boss_borealis.webp", "prompt": "majestic towering winged frost-silver valkyrie boss with shimmering emerald aurora wings and crystal lance"}
  },
  {
    "id": "sulfur_chasm", "act": 3, "name": "SULFUR CHASM", "subtitle": "VOLCANIC VENT DEPTHS",
    "bg": "assets/dungeon/biome_sulfur_chasm.webp",
    "palette": {"sky": "#171408", "mid": "#332a10", "floor": "#211c0d", "accent": "#eab308", "trim": "#f97316", "enemy": "#fef08a"},
    "ambient": "embers", "bgPrompt": "deep volcanic sulfur canyon with glowing yellow-amber fumarole vents, jagged obsidian bridges, amber crystal clusters and swirling ash haze",
    "enemies": ["Sulfur Hulk", "Brimstone Imp", "Vent Pyromancer"],
    "enemySprites": {"brute": "assets/dungeon/enemy_sulfur_hulk.webp", "swarmer": "assets/dungeon/enemy_brimstone_imp.webp", "cultist": "assets/dungeon/enemy_vent_pyromancer.webp"},
    "enemyPrompts": {"brute": "craggy black-and-sulfur-yellow magma elemental brute carrying jagged basalt shield", "swarmer": "winged clawed brimstone gargoyle imp swooping fiercely left", "cultist": "charred gold-masked sulfur cultist channeling glowing yellow-orange flame orb"},
    "boss": {"id": "boss_pyrax", "name": "PYRAX THE ASH-WYRM", "trait": "berserker", "sprite": "assets/dungeon/boss_pyrax.webp", "prompt": "colossal winged obsidian-and-gold volcanic drake boss with blazing sulfur-amber chest flames and horned skull"}
  },
  {
    "id": "glacier_citadel", "act": 3, "name": "GLACIER CITADEL", "subtitle": "HALL OF FROZEN KINGS",
    "bg": "assets/dungeon/biome_glacier_citadel.webp",
    "palette": {"sky": "#09111f", "mid": "#152540", "floor": "#101a2e", "accent": "#60a5fa", "trim": "#e2e8f0", "enemy": "#dbeafe"},
    "ambient": "mist", "bgPrompt": "cathedral interior carved entirely from glowing sapphire glacier ice and dark steel arches, towering frozen statues, frosty cold shafts of light",
    "enemies": ["Glacier Knight", "Frost Wraith", "Cryo Archon"],
    "enemySprites": {"brute": "assets/dungeon/enemy_glacier_knight.webp", "swarmer": "assets/dungeon/enemy_frost_wraith.webp", "cultist": "assets/dungeon/enemy_cryo_archon.webp"},
    "enemyPrompts": {"brute": "heavy frost-steel dread knight with jagged glacier tower shield and frozen broadsword", "swarmer": "hovering jagged ice-shard banshee spirit lunging fiercely left", "cultist": "crowned ice-robed royal cryomancer conjuring crystalline frost orb"},
    "boss": {"id": "boss_kryon", "name": "EMPEROR KRYON", "trait": "armored", "sprite": "assets/dungeon/boss_kryon.webp", "prompt": "colossal ice-crowned undead frost emperor in dark glacier-steel plate armor wielding monumental frozen runeblade"}
  },
  {
    "id": "steam_works", "act": 3, "name": "THE STEAMFORGE", "subtitle": "GEOTHERMAL ENGINE HALL",
    "bg": "assets/dungeon/biome_steam_works.webp",
    "palette": {"sky": "#17110e", "mid": "#33251d", "floor": "#211914", "accent": "#f59e0b", "trim": "#94a3b8", "enemy": "#e7e5e4"},
    "ambient": "mist", "bgPrompt": "colossal fantasy dwarven geothermal hall of giant turning brass gears, hissing white steam pipes, glowing amber furnace grates and iron walkways",
    "enemies": ["Clockwork Warden", "Steam Skitterer", "Gear Artificer"],
    "enemySprites": {"brute": "assets/dungeon/enemy_clockwork_warden.webp", "swarmer": "assets/dungeon/enemy_steam_skitterer.webp", "cultist": "assets/dungeon/enemy_gear_artificer.webp"},
    "enemyPrompts": {"brute": "massive brass-and-iron steam-powered dwarven automaton with boiler shield", "swarmer": "fast six-legged brass clockwork spider construct with glowing amber lens", "cultist": "goggled bronze-armored dwarven artificer casting crackling amber arc orb"},
    "boss": {"id": "boss_brassking", "name": "THE BRASS COLOSSUS", "trait": "armored", "sprite": "assets/dungeon/boss_brassking.webp", "prompt": "colossal ornate dwarven brass-and-gold clockwork titan boss with glowing furnace core, crown of gears, and giant steam-piston hammer"}
  },
  {
    "id": "dragon_vault", "act": 3, "name": "BASALT DRAGON-VAULT", "subtitle": "HOARD OF SCORCHED GOLD",
    "bg": "assets/dungeon/biome_dragon_vault.webp",
    "palette": {"sky": "#1c1009", "mid": "#3b2110", "floor": "#26160c", "accent": "#fbbf24", "trim": "#dc2626", "enemy": "#fde68a"},
    "ambient": "embers", "bgPrompt": "colossal dark basalt mountain cavern piled high with gleaming mountains of ancient gold coins and jeweled goblets, towering carved pillars, warm firelight",
    "enemies": ["Hoard Guardian", "Gold-Scale Drake", "Wyrm Priest"],
    "enemySprites": {"brute": "assets/dungeon/enemy_hoard_guardian.webp", "swarmer": "assets/dungeon/enemy_goldscale_drake.webp", "cultist": "assets/dungeon/enemy_wyrm_priest.webp"},
    "enemyPrompts": {"brute": "heavy dragon-scale armored vault knight carrying jeweled golden tower shield", "swarmer": "fierce crimson-and-gold winged wyrmling drake swooping left", "cultist": "dragon-horned crimson-and-gold cult priest holding blazing ember chalice"},
    "boss": {"id": "boss_smaugor", "name": "DRAKOR THE GILDED", "trait": "berserker", "sprite": "assets/dungeon/boss_smaugor.webp", "prompt": "colossal crimson-and-gold armored dragon-lord boss with treasure-encrusted chest scales, horned dragon helm, and blazing fire wings"}
  },
  {
    "id": "frostfire_rift", "act": 3, "name": "FROSTFIRE RIFT", "subtitle": "COLLISION OF ICE & MAGMA",
    "bg": "assets/dungeon/biome_frostfire_rift.webp",
    "palette": {"sky": "#12101c", "mid": "#262038", "floor": "#181524", "accent": "#38bdf8", "trim": "#f97316", "enemy": "#e2e8f0"},
    "ambient": "sparks", "bgPrompt": "dramatic fantasy chasm where glowing orange lava waterfalls crash into towering blue glacier cliffs, billowing glowing steam clouds and rune bridge",
    "enemies": ["Rift Colossus", "Vapor Hound", "Twin-Flame Mage"],
    "enemySprites": {"brute": "assets/dungeon/enemy_rift_colossus.webp", "swarmer": "assets/dungeon/enemy_vapor_hound.webp", "cultist": "assets/dungeon/enemy_twinflame_mage.webp"},
    "enemyPrompts": {"brute": "elemental giant half forged of glacier ice and half glowing volcanic magma with rune shield", "swarmer": "elemental frost-and-ember spirit hound crackling with steam sparks", "cultist": "dual-robed frost-and-fire archmage holding twin ice and flame orbs"},
    "boss": {"id": "boss_equinox", "name": "ARCHON OF FROSTFIRE", "trait": "arcane", "sprite": "assets/dungeon/boss_equinox.webp", "prompt": "colossal dual-elemental titan boss half glacier crystal and half molten gold-iron wielding twin frost and fire halberds"}
  },
  {
    "id": "ashen_catacombs", "act": 3, "name": "ASHEN CATACOMBS", "subtitle": "TOMB OF CINDER LORDS",
    "bg": "assets/dungeon/biome_ashen_catacombs.webp",
    "palette": {"sky": "#140e0e", "mid": "#2b1c1c", "floor": "#1c1313", "accent": "#ef4444", "trim": "#f59e0b", "enemy": "#fca5a5"},
    "ambient": "embers", "bgPrompt": "vaulted black-stone subterranean tomb drifting with glowing grey ash and crimson cinders, giant cracked stone king statues and smoldering braziers",
    "enemies": ["Cinder Knight", "Ash Wraith", "Ember Lich"],
    "enemySprites": {"brute": "assets/dungeon/enemy_cinder_knight.webp", "swarmer": "assets/dungeon/enemy_ash_wraith.webp", "cultist": "assets/dungeon/enemy_ember_lich.webp"},
    "enemyPrompts": {"brute": "charred dark-iron undead knight with glowing red ember cracks and burned tower shield", "swarmer": "swirling smoky ash-and-ember phantom hound leaping left", "cultist": "crowned skeletal ember lich in burned crimson mantle casting fiery skull orb"},
    "boss": {"id": "boss_cinderking", "name": "LORD OF CINDERS", "trait": "berserker", "sprite": "assets/dungeon/boss_cinderking.webp", "prompt": "colossal charred crowned ash-lord boss in scorched gothic plate armor with blazing coiled greatsword and trailing ember cloak"}
  },

  /* ===================== ACT IV (31–40): THE FALLEN KINGDOMS ===================== */
  {
    "id": "shattered_arena", "act": 4, "name": "SHATTERED COLOSSEUM", "subtitle": "RUINED GOLDEN AMPHITHEATER",
    "bg": "assets/dungeon/biome_shattered_arena.webp",
    "palette": {"sky": "#1f1410", "mid": "#40281f", "floor": "#291b16", "accent": "#d4af37", "trim": "#dc2626", "enemy": "#fed7aa"},
    "ambient": "leaves", "bgPrompt": "monumental ruined fantasy marble and gold amphitheater at dramatic sunset, broken tiered colonnades, crimson gladiator banners fluttering in golden dust",
    "enemies": ["Arena Champion", "War Lion", "Blood Herald"],
    "enemySprites": {"brute": "assets/dungeon/enemy_arena_champion.webp", "swarmer": "assets/dungeon/enemy_war_lion.webp", "cultist": "assets/dungeon/enemy_blood_herald.webp"},
    "enemyPrompts": {"brute": "massive gilded bronze gladiator champion with horned helm, round shield and trident", "swarmer": "armored golden-maned crimson war lion beast pouncing fiercely left", "cultist": "crimson-veiled arena blood-mage channeling glowing ruby war orb"},
    "boss": {"id": "boss_gladiator", "name": "MAXIMUS THE UNBROKEN", "trait": "berserker", "sprite": "assets/dungeon/boss_gladiator.webp", "prompt": "colossal gilded-bronze crowned arena champion titan with crimson lion-pelt cloak, spiked shield, and gigantic golden cleaver"}
  },
  {
    "id": "clockwork_spire", "act": 4, "name": "ASTRAL OBSERVATORY", "subtitle": "SHATTERED CHRONO SPIRE",
    "bg": "assets/dungeon/biome_clockwork_spire.webp",
    "palette": {"sky": "#0b0e1f", "mid": "#192042", "floor": "#12162e", "accent": "#fbbf24", "trim": "#818cf8", "enemy": "#c7d2fe"},
    "ambient": "sparks", "bgPrompt": "towering ruined fantasy astronomical observatory open to a starry indigo night sky, colossal brass orrery rings, cracked marble floor and golden telescopes",
    "enemies": ["Chrono Guard", "Star Automaton", "Time Weaver"],
    "enemySprites": {"brute": "assets/dungeon/enemy_chrono_guard.webp", "swarmer": "assets/dungeon/enemy_star_automaton.webp", "cultist": "assets/dungeon/enemy_time_weaver.webp"},
    "enemyPrompts": {"brute": "ornate brass-and-indigo clockwork paladin with rotating golden gear shield", "swarmer": "floating winged golden astrolabe sentinel drone diving left", "cultist": "starry-cloaked elven chronomancer holding glowing golden hourglass orb"},
    "boss": {"id": "boss_chronos", "name": "WARDEN OF HOURS", "trait": "arcane", "sprite": "assets/dungeon/boss_chronos.webp", "prompt": "colossal floating gilded-brass celestial clockwork archon surrounded by spinning golden time-rings and radiant pendulum scythe"}
  },
  {
    "id": "bone_ossuary", "act": 4, "name": "BONE OSSUARY", "subtitle": "CATHEDRAL OF CANDLES",
    "bg": "assets/dungeon/biome_bone_ossuary.webp",
    "palette": {"sky": "#141114", "mid": "#2b232b", "floor": "#1c171c", "accent": "#fde68a", "trim": "#a855f7", "enemy": "#e7e5e4"},
    "ambient": "embers", "bgPrompt": "gothic fantasy ossuary cathedral built of intricately carved ivory bone arches and tarnished brass, thousands of warm flickering candles and drifting ash",
    "enemies": ["Bone Praetorian", "Skull Hound", "Candle Lich"],
    "enemySprites": {"brute": "assets/dungeon/enemy_bone_praetorian.webp", "swarmer": "assets/dungeon/enemy_skull_hound.webp", "cultist": "assets/dungeon/enemy_candle_lich.webp"},
    "enemyPrompts": {"brute": "towering ivory-bone and gilded-brass skeletal knight carrying skull-crested tower shield", "swarmer": "ferocious skeletal bone-armored hound with glowing violet eye sockets", "cultist": "wax-dripping brass-crowned cathedral necromancer holding candelabra staff"},
    "boss": {"id": "boss_ossian", "name": "ARCH-LICH OSSIAN", "trait": "regenerating", "sprite": "assets/dungeon/boss_ossian.webp", "prompt": "colossal floating ivory-and-gold skeletal arch-lich sovereign in tattered royal violet vestments holding blazing golden soul-reliquary staff"}
  },
  {
    "id": "storm_cliff", "act": 4, "name": "STORMWATCH CLIFF", "subtitle": "TEMPEST SEA FORTRESS",
    "bg": "assets/dungeon/biome_storm_cliff.webp",
    "palette": {"sky": "#09101a", "mid": "#162438", "floor": "#111b29", "accent": "#38bdf8", "trim": "#facc15", "enemy": "#bae6fd"},
    "ambient": "mist", "bgPrompt": "dramatic dark-stone cliffside medieval fortress battlements overlooking crashing stormy seas, golden lightning bolts splitting dark clouds, wind-whipped banners",
    "enemies": ["Stormbreaker", "Tempest Hawk", "Thunder Priest"],
    "enemySprites": {"brute": "assets/dungeon/enemy_stormbreaker.webp", "swarmer": "assets/dungeon/enemy_tempest_hawk.webp", "cultist": "assets/dungeon/enemy_thunder_priest.webp"},
    "enemyPrompts": {"brute": "heavy storm-steel plated cliffside knight with crackling lightning-etched kite shield", "swarmer": "giant armored silver-feathered storm hawk swooping fiercely left", "cultist": "wind-whipped dark-blue tempest priest holding glowing lightning rod staff"},
    "boss": {"id": "boss_tempest", "name": "LORD THUNDERCREST", "trait": "arcane", "sprite": "assets/dungeon/boss_tempest.webp", "prompt": "colossal winged storm-iron dread knight surrounded by crackling golden-blue lightning wielding giant storm-forged spear"}
  },
  {
    "id": "ghost_cathedral", "act": 4, "name": "STAINED-GLASS ABBEY", "subtitle": "PHANTOM ROSE SANCTUM",
    "bg": "assets/dungeon/biome_ghost_cathedral.webp",
    "palette": {"sky": "#160c1c", "mid": "#2e183b", "floor": "#1c1024", "accent": "#f472b6", "trim": "#fbbf24", "enemy": "#fbcfe8"},
    "ambient": "sparks", "bgPrompt": "ruined gothic high-fantasy abbey with colossal rose stained-glass windows casting ruby, gold, and violet light across cracked marble flagstones",
    "enemies": ["Abbey Templar", "Glass Gargoyle", "Choir Phantom"],
    "enemySprites": {"brute": "assets/dungeon/enemy_abbey_templar.webp", "swarmer": "assets/dungeon/enemy_glass_gargoyle.webp", "cultist": "assets/dungeon/enemy_choir_phantom.webp"},
    "enemyPrompts": {"brute": "ethereal stained-glass and iron cathedral knight carrying radiant rose-window shield", "swarmer": "winged gothic carved stone gargoyle with glowing ruby eyes diving left", "cultist": "floating crimson-and-violet spectral cathedral choir singer conjuring rose-light orb"},
    "boss": {"id": "boss_cathedral", "name": "THE ROSE SERAPH", "trait": "regenerating", "sprite": "assets/dungeon/boss_cathedral.webp", "prompt": "colossal gothic cathedral seraph with stained-glass wings of ruby and gold, iron halo, and glowing crimson greatsword"}
  },
  {
    "id": "sunken_vault", "act": 4, "name": "THE GILDED VAULT", "subtitle": "FALLEN ROYAL TREASURY",
    "bg": "assets/dungeon/biome_sunken_vault.webp",
    "palette": {"sky": "#1a1308", "mid": "#382910", "floor": "#241b0c", "accent": "#facc15", "trim": "#f59e0b", "enemy": "#fef08a"},
    "ambient": "sparks", "bgPrompt": "towering subterranean royal treasury with colossal gold-inlaid pillars, cracked ceiling sunbeams falling onto ancient marble chests and golden chalices",
    "enemies": ["Vault Golem", "Gilded Mimic", "Coin Warlock"],
    "enemySprites": {"brute": "assets/dungeon/enemy_vault_golem.webp", "swarmer": "assets/dungeon/enemy_gilded_mimic.webp", "cultist": "assets/dungeon/enemy_coin_warlock.webp"},
    "enemyPrompts": {"brute": "massive solid-gold and black-marble treasury colossus holding vault-door shield", "swarmer": "ferocious fanged gilded treasure chest mimic beast lunging left", "cultist": "opulent gold-masked royal treasurer mage conjuring swirling golden coin vortex"},
    "boss": {"id": "boss_midas", "name": "AUREUS THE HOARDER", "trait": "armored", "sprite": "assets/dungeon/boss_midas.webp", "prompt": "colossal crowned golden treasury giant in jewel-encrusted royal gold armor wielding giant gilded halberd"}
  },
  {
    "id": "sun_pyramid", "act": 4, "name": "DESERT SUN-TEMPLE", "subtitle": "SAND-BURIED OBELISKS",
    "bg": "assets/dungeon/biome_sun_pyramid.webp",
    "palette": {"sky": "#21150a", "mid": "#472c14", "floor": "#2e1d0e", "accent": "#fbbf24", "trim": "#ea580c", "enemy": "#fde68a"},
    "ambient": "embers", "bgPrompt": "ancient golden desert sun-temple colonnade half-buried in drifting amber dunes, giant sandstone obelisks etched with glowing solar hieroglyphs at dusk",
    "enemies": ["Obelisk Guard", "Dune Scorpion", "Sun Pharaoh"],
    "enemySprites": {"brute": "assets/dungeon/enemy_obelisk_guard.webp", "swarmer": "assets/dungeon/enemy_dune_scorpion.webp", "cultist": "assets/dungeon/enemy_sun_pharaoh.webp"},
    "enemyPrompts": {"brute": "tall jackal-helmed golden sandstone temple guardian with sun-disk tower shield", "swarmer": "giant armored bronze-and-obsidian desert scorpion with glowing amber stinger", "cultist": "floating gold-masked desert sun priest wielding glowing solar ankh staff"},
    "boss": {"id": "boss_soltek", "name": "PHARAOH SOLTEK", "trait": "arcane", "sprite": "assets/dungeon/boss_soltek.webp", "prompt": "colossal radiant golden desert sun-king in ornate lapis-and-gold armored vestments with blazing solar crown and crescent glaive"}
  },
  {
    "id": "mirror_hall", "act": 4, "name": "HALL OF MIRRORS", "subtitle": "SHATTERED PALACE GALLERY",
    "bg": "assets/dungeon/biome_mirror_hall.webp",
    "palette": {"sky": "#12101a", "mid": "#262238", "floor": "#191724", "accent": "#e2e8f0", "trim": "#c084fc", "enemy": "#f1f5f9"},
    "ambient": "sparks", "bgPrompt": "opulent ruined royal ballroom lined with towering gilded silver mirrors reflecting starry illusions, shattered crystal chandeliers and marble floors",
    "enemies": ["Mirror Knight", "Shard Phantom", "Illusionist"],
    "enemySprites": {"brute": "assets/dungeon/enemy_mirror_knight.webp", "swarmer": "assets/dungeon/enemy_shard_phantom.webp", "cultist": "assets/dungeon/enemy_illusionist.webp"},
    "enemyPrompts": {"brute": "gleaming chrome-silver mirrored paladin knight carrying reflective gilded mirror shield", "swarmer": "floating jagged silver mirror-shard wraith beast darting left", "cultist": "masked silver-and-violet royal court illusionist conjuring shimmering prism orb"},
    "boss": {"id": "boss_reflection", "name": "THE MIRROR SOVEREIGN", "trait": "arcane", "sprite": "assets/dungeon/boss_reflection.webp", "prompt": "colossal gilded-silver mirrored royal phantom king surrounded by floating shattered mirror shards wielding crystalline rapier"}
  },
  {
    "id": "iron_oubliette", "act": 4, "name": "THE IRON OUBLIETTE", "subtitle": "CHAINED TITAN PRISON",
    "bg": "assets/dungeon/biome_iron_oubliette.webp",
    "palette": {"sky": "#120d0e", "mid": "#261c1e", "floor": "#191314", "accent": "#f87171", "trim": "#94a3b8", "enemy": "#d6d3d1"},
    "ambient": "embers", "bgPrompt": "colossal gothic dark-iron dungeon chasm hung with massive rusted chains, suspended iron cages lit by flickering red torches, heavy grated walkway",
    "enemies": ["Iron Jailer", "Chain Hound", "Torment Warden"],
    "enemySprites": {"brute": "assets/dungeon/enemy_iron_jailer.webp", "swarmer": "assets/dungeon/enemy_chain_hound.webp", "cultist": "assets/dungeon/enemy_torment_warden.webp"},
    "enemyPrompts": {"brute": "massive iron-caged dungeon executioner brute with spiked iron gate shield", "swarmer": "ferocious chained black-iron armored mastiff beast lunging left", "cultist": "hooded iron-masked prison inquisitor swinging glowing crimson lantern chain"},
    "boss": {"id": "boss_jailer", "name": "WARDEN OF CHAINS", "trait": "armored", "sprite": "assets/dungeon/boss_jailer.webp", "prompt": "colossal chained dark-iron dread jailer titan with glowing crimson cage-chest and giant spiked iron flail"}
  },
  {
    "id": "citadel_of_kings", "act": 4, "name": "CITADEL OF KINGS", "subtitle": "SEVEN-TIERED WHITE FORTRESS",
    "bg": "assets/dungeon/biome_citadel_kings.webp",
    "palette": {"sky": "#14161f", "mid": "#2a2f40", "floor": "#1c202b", "accent": "#f5d07a", "trim": "#e2e8f0", "enemy": "#f8fafc"},
    "ambient": "leaves", "bgPrompt": "epic soaring white-marble royal citadel courtyard overlooking misty mountain peaks, ancient white tree in blossom, towering gilded fortress walls at twilight",
    "enemies": ["Citadel Guard", "White Gryphon", "Crown Prelate"],
    "enemySprites": {"brute": "assets/dungeon/enemy_citadel_guard.webp", "swarmer": "assets/dungeon/enemy_white_gryphon.webp", "cultist": "assets/dungeon/enemy_crown_prelate.webp"},
    "enemyPrompts": {"brute": "noble winged-helm silver-and-white royal citadel guard with tall white-tree shield", "swarmer": "majestic snow-white armored royal gryphon pouncing fiercely left", "cultist": "white-and-gold regal citadel prelate channeling luminous star-gold orb"},
    "boss": {"id": "boss_steward", "name": "THE LAST STEWARD", "trait": "armored", "sprite": "assets/dungeon/boss_steward.webp", "prompt": "colossal majestic silver-and-gold royal king-guard in gleaming white mantle and winged crown wielding luminous greatsword"}
  },

  /* ===================== ACT V (41–50): THE CELESTIAL CROWN ===================== */
  {
    "id": "star_bridge", "act": 5, "name": "THE STARBRIDGE", "subtitle": "ASTRAL CLOUD CAUSEWAY",
    "bg": "assets/dungeon/biome_star_bridge.webp",
    "palette": {"sky": "#090a1c", "mid": "#181b40", "floor": "#11132e", "accent": "#fde047", "trim": "#818cf8", "enemy": "#e0e7ff"},
    "ambient": "sparks", "bgPrompt": "luminous white-marble and gold bridge arching across a nebula-filled night sky above golden clouds, tall celestial brazier pylons and falling stars",
    "enemies": ["Starlight Knight", "Comet Hound", "Nebula Seer"],
    "enemySprites": {"brute": "assets/dungeon/enemy_starlight_knight.webp", "swarmer": "assets/dungeon/enemy_comet_hound.webp", "cultist": "assets/dungeon/enemy_nebula_seer.webp"},
    "enemyPrompts": {"brute": "gleaming indigo-and-gold celestial paladin knight with star-mapped tower shield", "swarmer": "luminous golden-tailed astral comet wolf streaking forward left", "cultist": "floating nebula-cloaked starlight archmage conjuring glowing constellation orb"},
    "boss": {"id": "boss_astrea", "name": "SERAPH ASTREA", "trait": "arcane", "sprite": "assets/dungeon/boss_astrea.webp", "prompt": "colossal winged celestial star-seraph in midnight-indigo and burnished-gold armor with halo of stars and radiant lance"}
  },
  {
    "id": "gilded_clouds", "act": 5, "name": "CLOUD SPIRE TERRACE", "subtitle": "SKY-BORNE GOLDEN PALACE",
    "bg": "assets/dungeon/biome_gilded_clouds.webp",
    "palette": {"sky": "#211612", "mid": "#452e23", "floor": "#2b1d17", "accent": "#fde047", "trim": "#fb923c", "enemy": "#fef3c7"},
    "ambient": "sparks", "bgPrompt": "breathtaking golden elven sky-palace perched high above sunlit rose-and-gold clouds, soaring curved ivory arches, floating golden lanterns",
    "enemies": ["Sky Sentinel", "Sun Falcon", "Cloud Magister"],
    "enemySprites": {"brute": "assets/dungeon/enemy_sky_sentinel.webp", "swarmer": "assets/dungeon/enemy_sun_falcon.webp", "cultist": "assets/dungeon/enemy_cloud_magister.webp"},
    "enemyPrompts": {"brute": "radiant winged-pauldron golden sky knight carrying sunlit marble kite shield", "swarmer": "armored golden-plumage giant sun falcon diving sharply left", "cultist": "floating ivory-and-gold sky magister summoning glowing golden dawn sphere"},
    "boss": {"id": "boss_helios", "name": "ARCHON HELIOS", "trait": "berserker", "sprite": "assets/dungeon/boss_helios.webp", "prompt": "colossal radiant golden sky-archon in blazing crimson-and-gold sunburst plate with sweeping wings of light and solar greatsword"}
  },
  {
    "id": "eclipse_altar", "act": 5, "name": "ALTAR OF THE ECLIPSE", "subtitle": "BLACK SUN SANCTUARY",
    "bg": "assets/dungeon/biome_eclipse_altar.webp",
    "palette": {"sky": "#12090e", "mid": "#2b131e", "floor": "#1a0d13", "accent": "#f97316", "trim": "#e11d48", "enemy": "#fda4af"},
    "ambient": "embers", "bgPrompt": "monumental obsidian and gold sky-sanctuary beneath a giant blazing black solar eclipse ring in a crimson twilight sky, towering ringed monoliths",
    "enemies": ["Eclipse Templar", "Umbra Stalker", "Corona Mage"],
    "enemySprites": {"brute": "assets/dungeon/enemy_eclipse_templar.webp", "swarmer": "assets/dungeon/enemy_umbra_stalker.webp", "cultist": "assets/dungeon/enemy_corona_mage.webp"},
    "enemyPrompts": {"brute": "black-obsidian and glowing solar-gold rimmed eclipse knight with ring-crested shield", "swarmer": "shadowy eclipse-rimmed obsidian panther beast with blazing orange eyes", "cultist": "hooded black-and-gold eclipse priest channeling dark sun corona orb"},
    "boss": {"id": "boss_eclipse", "name": "HERALD OF THE ECLIPSE", "trait": "arcane", "sprite": "assets/dungeon/boss_eclipse.webp", "prompt": "colossal black-obsidian and blazing corona-gold angel boss with giant dark-eclipse halo behind helm and flaming shadow glaive"}
  },
  {
    "id": "prism_gallery", "act": 5, "name": "THE PRISM GALLERY", "subtitle": "HALL OF LIVING LIGHT",
    "bg": "assets/dungeon/biome_prism_gallery.webp",
    "palette": {"sky": "#101424", "mid": "#212a4a", "floor": "#161c33", "accent": "#38bdf8", "trim": "#f472b6", "enemy": "#e0f2fe"},
    "ambient": "sparks", "bgPrompt": "soaring celestial crystal palace corridor made of translucent faceted diamond arches refracting golden, emerald, and rose light beams",
    "enemies": ["Diamond Warden", "Light Weaver", "Prism Oracle"],
    "enemySprites": {"brute": "assets/dungeon/enemy_diamond_warden.webp", "swarmer": "assets/dungeon/enemy_light_weaver.webp", "cultist": "assets/dungeon/enemy_prism_oracle.webp"},
    "enemyPrompts": {"brute": "gleaming diamond-and-gold faceted celestial golem with prismatic crystal tower shield", "swarmer": "swift crystalline winged light-serpent darting left", "cultist": "ethereal prism-robed celestial oracle holding floating glowing diamond sphere"},
    "boss": {"id": "boss_lumina", "name": "SOVEREIGN LUMINA", "trait": "regenerating", "sprite": "assets/dungeon/boss_lumina.webp", "prompt": "colossal radiant crystal-and-gold celestial empress with multifaceted diamond wings and luminous prismatic staff"}
  },
  {
    "id": "void_sunwell", "act": 5, "name": "THE VOID-TOUCHED WELL", "subtitle": "FRACTURED FONT OF POWER",
    "bg": "assets/dungeon/biome_void_sunwell.webp",
    "palette": {"sky": "#13091f", "mid": "#2b1447", "floor": "#1b0e2e", "accent": "#c084fc", "trim": "#fbbf24", "enemy": "#e9d5ff"},
    "ambient": "sparks", "bgPrompt": "grand gilded elven sanctuary cracked open by swirling deep-violet void energy erupting from a golden crystal font, floating shattered marble pillars",
    "enemies": ["Void Spellbreaker", "Rift Hound", "Void Magister"],
    "enemySprites": {"brute": "assets/dungeon/enemy_void_spellbreaker.webp", "swarmer": "assets/dungeon/enemy_rift_hound.webp", "cultist": "assets/dungeon/enemy_void_magister.webp"},
    "enemyPrompts": {"brute": "corrupted violet-and-gold elven spellbreaker knight with glowing void-rune tower shield", "swarmer": "twisting dark-violet armored void hound crackling with purple lightning", "cultist": "floating void-crowned elven magister channeling swirling violet-gold singularity orb"},
    "boss": {"id": "boss_voidarchon", "name": "XALOR THE FRACTURED", "trait": "arcane", "sprite": "assets/dungeon/boss_voidarchon.webp", "prompt": "colossal void-infused crimson-and-gold elven archon with floating purple void wings, cracked gilded mask, and twin violet runeblades"}
  },
  {
    "id": "astral_dragon_spire", "act": 5, "name": "ASTRAL DRAGON-SPIRE", "subtitle": "ROOST OF STAR-WYVERNS",
    "bg": "assets/dungeon/biome_astral_spire.webp",
    "palette": {"sky": "#0c1024", "mid": "#1b244d", "floor": "#121833", "accent": "#fbbf24", "trim": "#38bdf8", "enemy": "#fde68a"},
    "ambient": "sparks", "bgPrompt": "soaring gilded mountain peak spire above twilight clouds adorned with colossal golden dragon sculptures, starlit sky and glowing emerald braziers",
    "enemies": ["Star-Drake Knight", "Celestial Wyrmling", "Dragon-Caller"],
    "enemySprites": {"brute": "assets/dungeon/enemy_stardrake_knight.webp", "swarmer": "assets/dungeon/enemy_celestial_wyrmling.webp", "cultist": "assets/dungeon/enemy_dragon_caller.webp"},
    "enemyPrompts": {"brute": "regal celestial sapphire-and-gold dragon-scale paladin with dragon-wing tower shield", "swarmer": "gleaming starlight-scaled winged celestial baby dragon swooping left", "cultist": "horned gold-and-indigo dragon-priestess channeling starfire dragon orb"},
    "boss": {"id": "boss_celestrax", "name": "CELESTRAX THE STARWYRM", "trait": "berserker", "sprite": "assets/dungeon/boss_celestrax.webp", "prompt": "colossal majestic gold-and-starlight celestial armored dragon-sovereign with nebula-lit wings and blazing golden crown"}
  },
  {
    "id": "aurora_colosseum", "act": 5, "name": "AURORA AMPHITHEATER", "subtitle": "HALL OF ASCENDED CHAMPIONS",
    "bg": "assets/dungeon/biome_aurora_colosseum.webp",
    "palette": {"sky": "#09171f", "mid": "#143342", "floor": "#0f222c", "accent": "#34d399", "trim": "#fbbf24", "enemy": "#a7f3d0"},
    "ambient": "sparks", "bgPrompt": "celestial marble-and-gold sky amphitheater bathed in radiant emerald and golden aurora curtains, gleaming heroic golden statues lining the colonnade",
    "enemies": ["Ascended Warden", "Aurora Lion", "Valor Mystic"],
    "enemySprites": {"brute": "assets/dungeon/enemy_ascended_warden.webp", "swarmer": "assets/dungeon/enemy_aurora_lion.webp", "cultist": "assets/dungeon/enemy_valor_mystic.webp"},
    "enemyPrompts": {"brute": "radiant gilded-emerald ascended champion knight with luminous gold tower shield", "swarmer": "majestic shimmering emerald-and-gold spectral lion beast leaping left", "cultist": "levitating gilded emerald-and-white ascended mystic casting golden aurora orb"},
    "boss": {"id": "boss_valkyr", "name": "CHAMPION VALKYRA", "trait": "armored", "sprite": "assets/dungeon/boss_valkyr.webp", "prompt": "colossal winged gilded-emerald celestial valkyrie warlord in ornate gold plate wielding radiant emerald halberd and sun shield"}
  },
  {
    "id": "horizon_bastion", "act": 5, "name": "HORIZON BASTION", "subtitle": "GOLDEN EDGE OF HEAVEN",
    "bg": "assets/dungeon/biome_horizon_bastion.webp",
    "palette": {"sky": "#211216", "mid": "#47222b", "floor": "#2b161b", "accent": "#fbbf24", "trim": "#f43f5e", "enemy": "#fecdd3"},
    "ambient": "embers", "bgPrompt": "epic gilded crimson-and-gold fortress ramparts perched at the very edge of a blazing rose-gold sunrise horizon above endless clouds, giant war banners",
    "enemies": ["Horizon Praetorian", "Dawn Phoenix", "Solar Arbiter"],
    "enemySprites": {"brute": "assets/dungeon/enemy_horizon_praetorian.webp", "swarmer": "assets/dungeon/enemy_dawn_phoenix.webp", "cultist": "assets/dungeon/enemy_solar_arbiter.webp"},
    "enemyPrompts": {"brute": "towering crimson-and-burnished-gold royal praetorian knight with blazing sun tower shield", "swarmer": "magnificent fiery crimson-and-gold armored phoenix bird diving fiercely left", "cultist": "crowned rose-gold celestial solar arbiter holding blazing sun-wheel staff"},
    "boss": {"id": "boss_phoenix", "name": "THE SUNSPIRE PHOENIX", "trait": "regenerating", "sprite": "assets/dungeon/boss_phoenix.webp", "prompt": "colossal mythic crimson-and-gold armored firebird phoenix sovereign with sweeping blazing wings and golden solar crest"}
  },
  {
    "id": "sanctum_of_dawn", "act": 5, "name": "SANCTUM OF ETERNAL DAWN", "subtitle": "ANTECHAMBER OF THE CROWN",
    "bg": "assets/dungeon/biome_sanctum_dawn.webp",
    "palette": {"sky": "#1f140d", "mid": "#452c1b", "floor": "#291b11", "accent": "#fde047", "trim": "#f59e0b", "enemy": "#fef3c7"},
    "ambient": "sparks", "bgPrompt": "breathtaking cathedral-scale golden-marble royal throne antechamber with colossal crimson silk banners, gleaming sunbeams, floating golden crystal orbs",
    "enemies": ["Dawn Sovereign", "Golden Cherub-Hound", "High Magister"],
    "enemySprites": {"brute": "assets/dungeon/enemy_dawn_sovereign.webp", "swarmer": "assets/dungeon/enemy_golden_hound.webp", "cultist": "assets/dungeon/enemy_high_magister.webp"},
    "enemyPrompts": {"brute": "ornate royal burnished-gold and crimson cathedral paladin with winged sun shield", "swarmer": "armored alabaster-and-gold royal sentinel griffon-hound bounding left", "cultist": "exalted crimson-and-gold high elven archmagister channeling radiant golden sun orb"},
    "boss": {"id": "boss_dawnlord", "name": "SERAPHIM OF DAWN", "trait": "armored", "sprite": "assets/dungeon/boss_dawnlord.webp", "prompt": "colossal six-winged burnished-gold and crimson celestial seraphim knight wielding twin blazing solar greatswords"}
  },
  {
    "id": "endless_crown", "act": 5, "name": "THE ENDLESS CROWN", "subtitle": "CELESTIAL PINNACLE · ASCENSION",
    "bg": "assets/dungeon/biome_crown.webp",
    "palette": {"sky": "#160f1e", "mid": "#2e1f3d", "floor": "#1f1829", "accent": "#fbbf24", "trim": "#c084fc", "enemy": "#fde68a"},
    "ambient": "sparks", "bgPrompt": "supreme celestial high-fantasy pinnacle citadel of polished obsidian and burnished gold floating above starlit twilight clouds, giant turning golden astrolabe rings framing towering spires",
    "enemies": ["Crown Knight", "Starforged Hound", "Astral Sovereign"],
    "enemySprites": {"brute": "assets/dungeon/enemy_crown_knight.webp", "swarmer": "assets/dungeon/enemy_starforged_hound.webp", "cultist": "assets/dungeon/enemy_astral_sovereign.webp"},
    "enemyPrompts": {"brute": "regal celestial obsidian-and-gold armored paladin carrying star-crested tower shield", "swarmer": "fierce celestial obsidian-and-gold winged star-hound crackling with golden light", "cultist": "levitating crowned violet-and-gold celestial archmage holding spinning golden galaxy orb"},
    "boss": {"id": "boss_aurelion", "name": "AURELION THE ETERNAL", "trait": "berserker", "sprite": "assets/dungeon/boss_aurelion.webp", "prompt": "supreme colossal celestial god-king in gleaming obsidian and burnished-gold dragon-knight armor with floating golden solar astrolabe halo and twin starlight greatswords"}
  }
];
