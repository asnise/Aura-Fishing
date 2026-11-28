# Aura VFX v2 Generation Prompts (Codex Local — 2 Batches x 5 Images)

ชุด Prompt ใหม่ทั้งหมดมี **เพียง 10 ภาพ (แบ่งเป็น 2 รอบ รอบละ 5 ภาพ)** สำหรับโครงสร้าง Aura VFX v2 ตาม [imprement_v2.md](imprement_v2.md)
ไฟล์ทั้งหมดจะถูกบันทึกไว้ในโฟลเดอร์ `D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\` (`00.png` ถึง `09.png`)

## กฎการเจนภาพเพื่อลดความเพี้ยน (Strict Rules Baked In)
- พื้นหลังทุกภาพเป็นสีดำสนิท **`#000000` Matte เหมือนกันทั้ง Batch** (ไม่ปนฉากเขียว ไม่ใช้คำว่าโปร่งใสเพื่อป้องกัน Fake PNG Checkerboard)
- ทุกภาพเป็น **3x3 Equal Grid (`1024x1024` 1:1)** เว้นขอบมืดรอบแต่ละช่องกว้างพอไม่ให้หมอกหรือแสงชนขอบ
- ก้อนหมอกทุกตัวเป็น **Volumetric Billowing Cloud / Mist Shroud แบบ `ASSET_P03` (ฟุ้งกลมนุ่มโอบตัว)** — **ห้ามเส้นเปลวไฟยุกยิกหรือเส้นคลื่นแนวตั้ง**
- **ห้ามก๊อปปี้ช่องซ้ำกัน** ในกริด 3x3 เดียวกัน

---

## คำสั่งลัดสำหรับสั่ง Codex ทีละ Batch (แนบไฟล์ `docs/PROMPTS_V2_COPY.md` แล้วก๊อปวางได้เลย)

### Batch 1 Run Command (สร้าง 00.png ถึง 04.png ทีละรูปตามลำดับ)
```text
Read D:\Roblox Project\Aura Fishing\docs\PROMPTS_V2_COPY.md and generate ONLY Batch 1 (Prompts 00, 01, 02, 03, and 04), strictly ONE image at a time in order. Wait for each file to finish saving cleanly to its exact Save file as path inside D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\ before starting the next image. Follow every cell specification, 3x3 layout, pure #000000 matte background, safe margin padding, and Strictly avoid rules without skipping any cell or cloning any cells.
```

### Batch 2 Run Command (สร้าง 05.png ถึง 09.png ทีละรูปตามลำดับ)
```text
Read D:\Roblox Project\Aura Fishing\docs\PROMPTS_V2_COPY.md and generate ONLY Batch 2 (Prompts 05, 06, 07, 08, and 09), strictly ONE image at a time in order. Wait for each file to finish saving cleanly to its exact Save file as path inside D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\ before starting the next image. Follow every cell specification, 3x3 layout, pure #000000 matte background, safe margin padding, and Strictly avoid rules without skipping any cell or cloning any cells.
```

---

# Batch 1 — Core Universal Shroud, Tri-Star Eyes & Aquatic/Tempest Packs (`00.png` .. `04.png`)

### Prompt 00 — Universal Pure-White Volumetric Clouds, Ink Base & Giant Soft Halos (`00.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\00.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet, clean luminous white vapor and radial light blooms painted cleanly for game compositing.
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 margin around every cell so outer glow never clips against cell edges.

Cell contents (all pure crisp #FFFFFF white luminosity to soft silver-grey gradient on #000000, ZERO color tint):
- Row 1 Col 1: Fluffy billowing atmospheric cloud puff #1 (wide spherical gaseous dispersion volume, soft feathered clouds swirling organically in all directions)
- Row 1 Col 2: Swirling billowing atmospheric mist cloud #2 (different fuller asymmetrical cloud puff silhouette with velvety soft vapor edges)
- Row 1 Col 3: Layered ethereal nebula vapor cloud #3 (wide soft ambient smoke cloud built from layered misty billows, smooth 360-degree outer falloff)
- Row 2 Col 1: Giant ultra-soft radial gaussian sphere bloom halo (bright pure white circular core fading ultra-smoothly across 85% of the cell radius into pure #000000 — silky feathered giant outer aura glow with zero hard edge)
- Row 2 Col 2: Soft multi-ray volumetric starburst (16 delicate silky white light rays radiating from a bright center and feathering softly to darkness)
- Row 2 Col 3: Crisp radiant 4-point celestial star cross with a bright diamond center and soft spherical bloom around the hub
- Row 3 Col 1: Delicate double concentric ethereal halo ring made of smooth circular mist wisps on #000000
- Row 3 Col 2: Wide thin horizontal anamorphic lens flare streak with a sharp bright pinpoint diamond center and smooth horizontal falloff
- Row 3 Col 3: Ultra-wide diffused horizontal aura sheen veil (silky broad horizontal band of glowing white mist with smooth top, bottom, left, right feathering)

Strictly avoid: skinny vertical flame tongues, wavy squiggly noodle lines, spiky jagged lightning cracks, colored tints, grey shadows, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, borders, labels, text, numbers, cropped glow edges, or duplicated identical cells.
```

### Prompt 01 — Aquatic & Reef Volumetric Shroud Pack (`TidalBloom` + `KelpWhisper`) (`01.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\01.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching dreamy pastel-bioluminescent watercolor-meets-luminous gas VFX (soft billowing volumetric dispersion clouds, NO sharp flames).
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell so clouds and rays never clip against boundaries.

Cell contents:
- Row 1 Col 1: Billowing mint-seafoam and pastel sakura-pink volumetric mist cloud #1 (wide spherical gaseous dispersion cloud, creamy soft feathered outer vapor fade)
- Row 1 Col 2: Billowing pearlescent aqua-teal and blush blossom mist cloud #2 (distinct asymmetrical billowing vapor silhouette with soft dual-tone pastel luminescence)
- Row 1 Col 3: Soft glowing mint-aqua and rose-blossom core aura orb (smooth circular diffused light sphere fading gently to #000000)
- Row 2 Col 1: Billowing lush jade-emerald and glowing sea-green volumetric mist cloud #1 (spherical dispersion volume, rich oceanic bioluminescent vapor)
- Row 2 Col 2: Billowing deep mossy-emerald and bright mint-teal sea-mist cloud #2 (distinct wider swirling vapor mass, soft feathered edges)
- Row 2 Col 3: Soft glowing emerald-jade bioluminescent aura orb (smooth radial spherical glow fading gently to #000000)
- Row 3 Col 1: Soft aquamarine and blossom-pink radial starburst god-rays (gentle silky underwater light beams radiating from center)
- Row 3 Col 2: Soft jade-emerald and seafoam radial light rays (silky diffused beams fading outward)
- Row 3 Col 3: Wide diffused pastel seafoam-aqua and blush-pink horizontal aura sheen band (silky horizontal mist ribbon band fading softly on all sides)

Strictly avoid: fish, leaves, shells, vertical wavy flame tongues, skinny squiggly wisps, spiky lines, neon green-screen flat background, fake PNG checkerboard squares, visible grid lines, labels, numbers, cropped glow edges, or duplicated cells.
```

### Prompt 02 — Coral & Electric Ocean Volumetric Shroud Pack (`CoralHeart` + `NeonWave`) (`02.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\02.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching luminous gas-cloud dispersion VFX with clean vibrant gradients.
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell so all clouds and flares remain whole inside their cells.

Cell contents:
- Row 1 Col 1: Billowing warm coral-peach, rose-pink and soft pearl volumetric shroud cloud #1 (spherical gaseous dispersion mist billowing smoothly)
- Row 1 Col 2: Billowing soft sunset-rose, warm apricot and pearlescent pink vapor cloud #2 (distinct swirling volumetric mist shape with velvety edges)
- Row 1 Col 3: Soft glowing coral-rose and pearl aura orb (smooth feathered spherical glow fading cleanly to #000000)
- Row 2 Col 1: Billowing electric cyan, bright turquoise and deep cobalt-blue volumetric shroud cloud #1 (wide luminous gaseous cloud billowing radially)
- Row 2 Col 2: Billowing neon aqua-cyan and ultramarine ocean plasma-mist cloud #2 (distinct asymmetrical billowing cloud, velvety soft edge falloff)
- Row 2 Col 3: Soft glowing electric cyan-blue core aura orb (bright sky-cyan center fading smoothly through deep cobalt to #000000)
- Row 3 Col 1: Crisp warm coral-rose and pearl-white horizontal anamorphic lens flare (sleek horizontal optical flare with pinpoint diamond core)
- Row 3 Col 2: Crisp electric cyan and royal-blue horizontal anamorphic lens flare (sleek horizontal flare with bright cyan-white center)
- Row 3 Col 3: Radiant electric cyan and deep cobalt radial starburst rays (16 silky directional light beams fading softly into black)

Strictly avoid: corals, hearts, fish, skinny vertical flame tongues, squiggly electric noodles, jagged zig-zag bolts, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, labels, cropped glow edges, or duplicated cells.
```

### Prompt 03 — Lunar & Tempest Volumetric Shroud Pack (`MoonlitRipple` + `StormCurrent`) (`03.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\03.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching dreamy volumetric mist clouds and silky optical flares/rays.
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 margin inside every cell.

Cell contents:
- Row 1 Col 1: Billowing silvery-moonlight, ice-blue and deep midnight-indigo volumetric shroud cloud #1 (spherical gaseous mist billowing softly)
- Row 1 Col 2: Billowing pale starlight-silver and soft periwinkle lunar mist cloud #2 (distinct wide gaseous vapor cloud with gentle silver highlights)
- Row 1 Col 3: Soft silvery-white and sapphire-blue full-moon glow orb (ultra-smooth radial halo fade to #000000)
- Row 2 Col 1: Billowing storm-indigo and sky-blue thunderhead shroud cloud laced inside with soft diffuse warm amber-gold atmospheric glow #1 (wide cloudy mist volume, NOT jagged bolts)
- Row 2 Col 2: Billowing turquoise-blue and luminous pale lightning-gold storm vapor cloud #2 (distinct billowing cloud silhouette)
- Row 2 Col 3: Soft cyan-blue and warm storm-gold dual-tone tempest core orb (smooth feathered spherical glow)
- Row 3 Col 1: Crisp silver-white and sapphire-indigo radial moonlight starburst rays (silky star beams radiating smoothly)
- Row 3 Col 2: Radiant sky-cyan and golden-amber starburst rays (silky luminous god-rays fading into black)
- Row 3 Col 3: Clean glowing cyan-and-gold circular atmospheric tempest mist halo ring (soft swirling vapor ring with smooth outer/inner fade)

Strictly avoid: crescents, dark spiky lightning squiggles, thin wavy vertical flames, harsh hard-edged vectors, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, text, cropped edges, or duplicated cells.
```

### Prompt 04 — Enlarged Celestial Tri-Star Eye, Soft Bloom & Ring Pack (`04.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\04.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching glowing celestial vortex nebula irises, crisp prism star-cross glints, delicate astrolabe rings, and huge silky outer bloom halos.
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell so bloom edges fade completely into black before reaching cell edges.

Cell contents:
- Row 1 Col 1: Giant swirling astral violet, bright cyan and pale gold celestial iris vortex orb (luminous swirling gas vortex sphere with bright incandescent center and soft feathered edge)
- Row 1 Col 2: Giant swirling crimson-rose, neon magenta and deep violet celestial eye nebula orb (distinct swirling iris vortex with bright rose-white heart and smooth fade)
- Row 1 Col 3: Ultra-wide diffused iridescent violet-cyan-pearl cosmic outer bloom halo (giant ultra-soft circular cloud-like glow orb feathering smoothly across 85% of the cell radius with zero crisp edge)
- Row 2 Col 1: Razor-bright white-gold 4-point upright celestial star cross with subtle lavender-cyan prismatic fringe along the sharp spikes
- Row 2 Col 2: Soft diagonal 45-degree prismatic X-shimmer flare in pale gold, cyan and magenta with a glowing pinpoint star center
- Row 2 Col 3: Delicate double concentric celestial eye-ring hoop with thin luminous cyan-gold orbital ring arcs cleanly centered
- Row 3 Col 1: Large soft crimson-magenta and violet diffused outer eye-glow halo (ultra-soft silky gaussian radial cloud fading gently over a wide radius)
- Row 3 Col 2: Luminous smooth curved glowing crescent arc (clean 240-degree orbital light sweep fading smoothly at both tapered tips)
- Row 3 Col 3: Radiant golden-white 12-point diamond astral starburst core with soft halo glow behind it

Strictly avoid: realistic human eyeballs, creepy organic pupils, clocks, flat solid hard circles, jagged spikes, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, text, cropped edges, or duplicated cells.
```

---

# Batch 2 — Epic, Legendary & Mythic Volumetric Shroud Packs (`05.png` .. `09.png`)

### Prompt 05 — Solar Flare Volumetric Sun-Corona Shroud Pack (`SolarFlare`) (`05.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\05.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching radiant volumetric solar mist clouds and blindingly crisp golden flares (billowing plasma haze, ZERO anime flame strips).
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell.

Cell contents:
- Row 1 Col 1: Billowing molten sun-gold, warm amber and glowing cream-white volumetric solar corona cloud #1 (wide spherical gaseous dispersion cloud, buttery smooth feathered vapor fade)
- Row 1 Col 2: Billowing radiant tangerine-amber, deep orange and sunlit gold plasma-mist cloud #2 (distinct fuller asymmetrical gaseous cloud silhouette)
- Row 1 Col 3: Luminous blazing white-gold sun core aura orb (radiant hot white center fading smoothly through rich gold and amber into #000000)
- Row 2 Col 1: Soft diffused deep amber and crimson-gold outer solar aura mist cloud #3 (wide velvety atmospheric heat-haze cloud)
- Row 2 Col 2: Majestic 16-ray golden radial sunbeam starburst (crisp bright core with silky directional rays feathering softly to black)
- Row 2 Col 3: Delicate glowing sun-gold atmospheric halo ring made of smooth swirling light vapor
- Row 3 Col 1: Crisp dazzling golden-white horizontal anamorphic sun flare (sleek horizontal optical flare with blazing diamond star center)
- Row 3 Col 2: Wide ultra-soft amber-gold horizontal solar sheen veil (broad silky glowing mist band fading softly in all directions)
- Row 3 Col 3: Clustered tiny glowing golden solar dust sparks and soft bokeh motes dispersed loosely inside a dark circle

Strictly avoid: pointy campfire flame tongues, vertical wavy fire strips, cartoonish fireballs, suns with faces, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, labels, cropped glow edges, or duplicated cells.
```

### Prompt 06 — Nebula Koi Cosmic Lavender & Rose-Gold Shroud Pack (`NebulaKoi`) (`06.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\06.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching dreamy cosmic dispersion nebula clouds and soft pastel starlight optics.
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell.

Cell contents:
- Row 1 Col 1: Billowing pastel lavender, soft lilac and warm rose-gold cosmic nebula cloud #1 (wide spherical interstellar dust cloud, dreamy soft vapor dispersion)
- Row 1 Col 2: Billowing soft periwinkle, rose-pink and champagne stardust mist cloud #2 (distinct asymmetrical billowing cosmic veil)
- Row 1 Col 3: Luminous rose-lavender cosmic core aura orb (soft pearlescent white-pink center fading gently through lavender to #000000)
- Row 2 Col 1: Swirling amethyst-violet, magenta and pale-gold galactic nebula cloud #3 (richer depth inside a clean spherical cloud puff)
- Row 2 Col 2: Soft pastel lavender-rose-gold 12-ray starburst god-rays fading delicately into black
- Row 2 Col 3: Delicate glowing rose-gold and lavender circular atmospheric cosmic halo ring
- Row 3 Col 1: Crisp pastel rose-lavender horizontal anamorphic flare streak with pearlescent star center
- Row 3 Col 2: Wide ultra-soft violet-pink cosmic stardust sheen band (silky horizontal mist veil)
- Row 3 Col 3: Scattered pastel lilac, rose-gold and white cosmic stardust bokeh glints clustered cleanly inside a circle

Strictly avoid: koi fish, vertical teardrop wisps, skinny wavy lines, hard-edged geometric frames, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, text, cropped edges, or duplicated cells.
```

### Prompt 07 — Abyssal & Temporal Void Shroud Pack (`AbyssalShadow` + `SerpentOfTheVoid`) (`07.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\07.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching luminous deep-violet volumetric nebula clouds and dimensional chronos flares on pitch black (NO spiky dark tendrils).
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell.

Cell contents:
- Row 1 Col 1: Billowing deep royal-amethyst, ultraviolet and glowing orchid-purple dimensional nebula cloud #1 (wide spherical gaseous dispersion cloud, smooth vibrant violet luminescence so edges feather cleanly into #000000)
- Row 1 Col 2: Billowing neon magenta, violet-indigo and luminous plum cosmic void cloud #2 (distinct billowing dispersion cloud bridging dark void and temporal magenta glow)
- Row 1 Col 3: Deep ultraviolet-magenta eclipse glow orb with a bright pale-lilac core and wide feathered halo fade
- Row 2 Col 1: Billowing chronos-cyan, electric magenta and twilight-violet temporal aurora mist cloud #3 (wide gaseous dispersion volume, vibrant dual-tone shimmer)
- Row 2 Col 2: Mysterious amethyst-violet and crimson-magenta radial eclipse god-rays starburst fading smoothly outward
- Row 2 Col 3: Glowing amethyst-and-cyan double circular atmospheric eclipse halo ring (smooth energy vapor ring)
- Row 3 Col 1: Crisp violet-magenta-cyan horizontal dimensional anamorphic lens flare with bright lilac-white star center
- Row 3 Col 2: Wide ultra-soft indigo, magenta and cyan temporal sheen veil (broad horizontal atmospheric shimmer band)
- Row 3 Col 3: Floating cluster of crisp violet, magenta and cyan dimensional diamond star glints on #000000

Strictly avoid: serpents, snakes, clocks, jagged black thorns, spiky tendrils, pitch-dark mud clouds, vertical wavy flame strips, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, labels, or duplicated cells.
```

### Prompt 08 — Lotus Naga Jade-Silk Volumetric Shroud Pack (`LotusNaga`) (`08.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\08.png

Style lock: High-craft Cozy Fantasy 2D Roblox Aura VFX texture sheet matching serene jade-emerald and lotus-blossom luminous silk mist clouds.
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell.

Cell contents:
- Row 1 Col 1: Billowing lush jade-emerald, soft aqua-mint and blossom-lotus pink volumetric mist cloud #1 (spherical dispersion volume with velvety serene silk transitions)
- Row 1 Col 2: Billowing seafoam-jade, pastel sakura-rose and subtle champagne-gold vapor cloud #2 (distinct asymmetrical billowing silk-mist shape)
- Row 1 Col 3: Soft glowing jade-emerald and rose-pearl core aura orb (smooth circular radial fade to #000000)
- Row 2 Col 1: Swirling turquoise-emerald and warm orchid-pink luminous mist cloud #3 (layered atmospheric dispersion cloud)
- Row 2 Col 2: Soft emerald-gold and lotus-pink 16-ray radial starburst god-rays fading delicately into black
- Row 2 Col 3: Delicate jade-emerald and rose-pink circular swirling atmospheric halo ring
- Row 3 Col 1: Crisp jade-pink-gold horizontal iridescent anamorphic lens flare with luminous white-pearl center
- Row 3 Col 2: Wide ultra-soft emerald-jade and blossom-pink horizontal silk sheen veil (smooth atmospheric horizontal glow)
- Row 3 Col 3: Scattered floating emerald, lotus-rose and pale-gold glowing pollen sparkles clustered loosely inside a circle

Strictly avoid: dragons, snakes, serpents, lotus flowers, petals, vertical flame ribbons, spiky dark strokes, neon green-screen flat fills, fake PNG checkerboard squares, visible grid lines, labels, or duplicated cells.
```

### Prompt 09 — Mythic Imperial Gold & Astral Pearl Shroud Pack (`DragonEmperor` + `CelestialLeviathan`) (`09.png`)
```text
Save file as: D:\Roblox Project\Aura Fishing\assets\vfx\raw_v2\09.png

Style lock: High-craft Mythic Fantasy 2D Roblox Aura VFX texture sheet matching ultra-luminous sovereign imperial gold and transcendent opalescent pearl-violet cosmic mist clouds.
Canvas & Layout: 1024x1024 square image (1:1 aspect ratio) arranged as an invisible 3x3 equal grid (9 completely distinct single modules, 3 rows x 3 columns) on a PURE FLAT PITCH-BLACK #000000 matte background. Generous dark #000000 padding inside every cell so bright gold and opalescent vapor feather completely before reaching cell boundaries.

Cell contents:
- Row 1 Col 1: Billowing sovereign imperial gold, warm champagne-white and molten amber volumetric dragon-cloud #1 (lush swirling gaseous cloud dispersion, royal luminous richness)
- Row 1 Col 2: Billowing radiant honey-gold and incandescent pale-cream celestial shroud cloud #2 (distinct wider asymmetrical atmospheric vapor puff)
- Row 1 Col 3: Radiant sovereign imperial gold core aura orb (blazing diamond-white heart feathering smoothly through pure gold into #000000)
- Row 2 Col 1: Transcendent mythic iridescent opalescent pearl-gold, astral-violet and sea-cyan volumetric cosmic cloud #1 (spherical dispersion volume with divine pearlescent rainbow shimmer)
- Row 2 Col 2: Transcendent shimmering celestial cream-gold, soft rose-pearl and prism-cyan nebula cloud #2 (distinct wide gaseous cloud mass)
- Row 2 Col 3: Glorious radiant 24-ray imperial gold and diamond-white mythic starburst god-rays (dense fine silky rays fading cleanly into darkness)
- Row 3 Col 1: Ultra-wide sovereign imperial-gold and white-hot horizontal anamorphic sun-flare (sleek commanding optical streak)
- Row 3 Col 2: Ultra-wide iridescent opalescent pearl-gold, cyan and violet cosmic horizon sheen band (broad silky luminous veil feathering smoothly on all four sides)
- Row 3 Col 3: Sovereign double concentric imperial gold celestial halo ring formed from soft luminous golden mist wisps

Strictly avoid: dragons, whales, fish, clocks, skinny flame tongues, jagged lightning, hard comic outlines, fake PNG checkerboard squares, grey alpha grid patterns, visible grid lines, text, cropped edges, or duplicated cells.
```
