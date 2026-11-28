# Aura VFX Architecture v2 Blueprint (`imprement_v2.md`)

เอกสารฉบับนี้เป็นการ **ยกเครื่องระบบ Aura VFX ทั้ง 15 ออร่าใหม่ทั้งหมด (Architecture v2)** ตามผลตรวจพรีวิวจริงของผู้ใช้ โดยยึด **`FrostPearl` (`Out/PerpetualPrismaticFrost`) เป็นรากฐานออร่าห่อหุ้มร่างกาย** ผสาน **3 ดวงตา/ดาวลอยขนาดใหญ่เฟดนุ่ม (`Tri-Star`)**, **นาฬิกา/วงแหวนดาราศาสตร์ด้านหลัง (`Chronos` / `Astrolabe`)**, **ริบบิ้นพลังงานวงโคจรแนวตั้งที่สะอาดตา (`upright`)**, และ **ฮีโร่ไอเทมลอยค้างถาวร (`sprite`)** แทนเอฟเฟกต์เก่าที่ไม่ผ่านทั้งหมด

---

## 1. สรุปผลการตรวจและกฎเหล็ก v2 (Zero Tolerance Rules)

### สิ่งที่ผ่านและต้องขยายผลเป็นแกนหลัก
1. **FrostPearl Volumetric Shroud (ห่อหุ้มทั้งตัวละครอย่างนุ่มนวล):**
   - ใช้เมฆหมอกมวลสารทรงกลมฟุ้งกระจาย 360 องศา (`ASSET_P03_R1C1`, `R1C2` style) โอบรอบลำตัวและหัวไหล่ (`position: [0, 3.0, 0]`, `radius: 1.1..1.6`, `spread: 110..150`, `size: [3.2..4.0, 3.2..4.0]`, `sizeEnd: 1.3..1.6`)
   - ซ้อนด้วย Core Orb เรืองแสง (`R1C3`), รัศมีแสง Radial God-Rays (`R2C1`), และ Flare/Sheen แนวนอน (`ASSET_P02_R1C1/R1C2`) ทำให้พลังงาน **โอบล้อมทั้งตัวละครเหมือนออร่าจริง** ไม่ใช่สติกเกอร์แปะหน้าอก
2. **Chronos Clockwork & Astral Astrolabe (ชิ้นส่วนกลไกด้านหลัง):**
   - คงวงแหวนหน้าปัดและเข็มสั้น-ยาวแยกหมุนคนละจังหวะด้านหลังตัวละครใน `SerpentOfTheVoid` (`33, 34, 35`) และ `CelestialLeviathan` (`44, 45, 46`)
3. **Tri-Star Celestial Eyes Above (3 ดวงตา/ดาวลอยเหนือศีรษะ — ขยายและเฟดขอบให้นุ่มใหญ่):**
   - ขยายขนาดดวงดาว/ดวงตาลอยด้านบนให้เด่นชัดและมี Halo ชั้นนอกขนาดใหญ่ที่ **เฟดกลืนไปกับอากาศอย่างนุ่มนวล (`size: 4.5..7.5 st`, `opacity: 0.28..0.48`)** พร้อมชั้น Iris เนบิวลาหมุนวน กากบาทดาวคม และวงแหวนบางรอบดวงตา
4. **Clean `upright` Orbital Ribbons (ริบบิ้นวงโคจรรอบตัว):**
   - ใช้เฉพาะริบบิ้น `ribbon.plane = "upright"` (`_beam.png`) จำนวน **1-3 เส้น** ที่สะอาดและเอียงรับกับทรงตัวละครในระดับ `Rare+` ขึ้นไป เพื่อสร้างมิติลม/กระแสพลังงานรอบตัวโดยไม่รก

### สิ่งที่ถูกตัดออกถาวรจาก VFX v2 (ยังเก็บไฟล์เก่าไว้บนดิสก์เป็น Source)
1. **ศูนย์ชิ้นบนพื้น (`0` Ground Layers):** ห้ามมีเลเยอร์ `plane: "ground"` ทั้งใน `sprite`, `emitter`, และ `ribbon` ทุกออร่า (0/15) — รวมทั้งเอาวงพื้นของ `FrostPearl` ออกทั้งหมด
2. **ห้ามเส้นเปลวไฟยุกยิกแปะหน้าอก:** ยกเลิกการใช้สไปรต์เปลวไฟ/หมอกเส้นแคบแนวตั้ง (`00, 03, 04, 07, 09, 13, 14, 25, solar_fire_4x4, flame_inner, flame_ink, wisps`) บน emitter ลำตัวทั้งหมด เปลี่ยนเป็น Volumetric Cloud Shroud ทั้ง 15 ออร่า
3. **ห้ามสัตว์/ปลา 2D โคจรในออร่า VFX:** ตัด `20/21 Koi`, `27 Naga`, `31 Serpent`, `36 Dragon`, `41 Leviathan` ออกจากไฟล์ `project.json` ทั้งหมด (คงไฟล์ภาพ PNG เดิมไว้ใน `assets/vfx/raw/` และ `assets/vfx/transparent/` เป็น Source เผื่อใช้งานจุดอื่น)
4. **ตัดสติกเกอร์ไอเทม High-Res และวงเวทย์หมุนโคจรรอบตัว (`0` Orbiting Stickers & Magic Circles):** ตัดการนำภาพวาดความละเอียดสูง (`06_kelp_leaf`, `08_coral_pearl/polyp`, `16_solar_crystal`, `ASSET_P04_R2C1`, `30_lotus_petal_a/b`, `30_jade_scale_a/b`, `39_sun_pearl_vfx`, `GoldenScale`, `47_crystal_a/b/c`, `47_constellation`, `47_star_8pt`, `05_petals_foam`, `05_stardust_scales`) มาหมุนโคจรรอบตัวละครออกทั้งหมด เหลือเพียง Back Halos, Clockwork/Astrolabe และ Tri-Star Eyes ที่ **ลอยขึ้น-ลงเบาๆ ในแกนเดียวตรงแนวเดียวตามตัวผู้เล่น (`follow: "character"`, `position.y` เท่านั้น)** คุมโทนเป็น Pure Luminous VFX 100%

---

## 2. โครงสร้าง Runtime & Schema Verification (`project.schema.json` + `AuraProjectRenderer.luau`)

- **Runtime Animated Properties:** `AuraProjectPlayback.luau` และ `project.schema.json` รองรับคีย์เฟรมในเกมจริง 7 ค่า คือ `position.x`, `position.y`, `position.z`, `size.w`, `size.h`, `rotation`, `opacity` (ค่าอื่นพรีวิวใน Editor เท่านั้น — ห้ามวางลอจิกหลักไว้บน track ที่ไม่อนิเมตในเกม)
- **Scaling & Lifetime Fade (`AuraProjectRenderer.luau` / `preview.ts`):**
  - `scale = mix(1, emitter.sizeEnd, progress)` (`sizeEnd` เป็นตัวคูณ เช่น `size: [3.6, 3.6]`, `sizeEnd: 1.35` จะขยายเป็น `4.86` studs)
  - ความทึบของ particle ใช้สูตร `opacity * sin(pi * progress)` ทำให้เมฆแต่ละก้อนค่อยๆ เกิด ฟูเต็มที่ช่วงกลางอายุ และจางหายไป 0 เองอย่างนุ่มนวล
- **Material Matte & Blend Modes (`project.schema.json`):**
  - `asset.matte`: `"rgba"` (คงสีสันหลากหลายภายในก้อนเมฆ) หรือ `"luma"` (ภาพขาวบนพื้นดำ `#000000` เพื่อย้อมด้วย `layer.color`)
  - `layer.blend`: `"add"` (พลังงานเรืองแสง), `"screen"` (แสงฟุ้งนุ่ม), หรือ `"normal"` (ใช้คู่กับ `00.png` `matte: "luma"` + `color: [16, 6, 28]` สำหรับหมอกดำอเวจีของ `AbyssalShadow` โดยไม่โดนขอบดำกลืน!)
- **Hard Runtime Limits & Seamless Loop:** `LAYERS_PER_PROJECT = 96`, `PARTICLES_PER_EMITTER = 64`, `PARTICLES_PER_PROJECT = 128` โดยทุกเลเยอร์ตั้ง `timing.fadeIn = 0`, `timing.fadeOut = 0` และครบรอบหมุน/ริบบิ้นพอดีคาบ `duration` เพื่อเล่นวนต่อเนื่องตลอดเวลาโดยไม่กะพริบจางหาย

---

## 3. สเปก 5 ชั้นมาตรฐาน (Zero Ground Shroud Stack)

| Layer Group | Kind / Plane / Follow | หน้าที่และพารามิเตอร์หลัก |
| :--- | :--- | :--- |
| **1. Body Volumetric Shroud** | `emitter` / `billboard` / `character` | หมอกเมฆทรงกลมขอบฟุ้งห่อหุ้มลำตัว (`radius: 1.2..1.6`, `radial: true`, `spread: 128..145`, `size: 2.9..4.1`, `sizeEnd: 1.26..1.54`, `speed: 0.78..0.95`, `lifetime: 1.75..2.1`, `spin: -18..18`) เฉพาะ `AbyssalShadow` ซ้อนหมอกมืด `blend: "normal"` ใต้หมอกม่วงเรืองแสง `blend: "add"` |
| **2. Radial God-Rays (No Chest Orbs/Bars)** | `sprite` / `billboard` / `character` | ใช้เฉพาะแฉกรัศมี God-Rays หมุนต่อเนื่อง (`360`-multiple) รอบแกนกลาง (ไม่ใส่ลูกแก้วทึบบังตัวละคร และไม่ใส่แถบ Flare/Sheen แนวนอนพาดลำตัว ตามต้นแบบ `CelestialLeviathan` ที่ปรับแล้ว) |
| **3. Accent & Back Halo** | `sprite` / `character` or `billboard` | วงแสง/สัญลักษณ์ด้านหลัง (`12_lunar`, `17_solar`, `19_pearl`, `29_naga`, `38_imperial_sun`, `23/24_blackhole`) ซ้อน Soft Feather + Vapor Backing นุ่มตา |
| **4. Crown, Clockwork & Tri-Star** | `sprite` / `character` & `billboard` | นาฬิกา/Astrolabe ด้านหลัง (`SerpentOfTheVoid`, `CelestialLeviathan`), ดาวคมสะอาดเหนือหัว (`Eye Ring/Crescent + 4-Pt Star Cross + Prism X Shimmer` และ Center Feather Halo เพียงจุดเดียว ไม่ซ้อนลูกเนบิวลาทึบ) ลอยขึ้น-ลงตรงแกน `Y` |
| **5. Orbit Ribbons** | `ribbon` (`upright`) | ริบบิ้นโคจรรอบตัว 2-3 เส้นในระดับ Rare+ ขึ้นไป (ตัดกลุ่มละออง/ฝุ่น/ประกายรบกวนสายตาในระดับ Rare-Mythic ออกตาม `CelestialLeviathan` เพื่อความสะอาดทรงพลัง) |

---

## 4. แผนผังการใช้งาน 15 ออร่า (จาก `src/shared/Config/Auras.luau` เรียงตาม Rarity Order 1..15)

| Order | Aura / Rarity / Chance | โทนสีหลัก (`Auras.luau`) | Body Shroud & Rays (`raw_v2` + Source) | Back Halo, Clockwork, Tri-Star & Ribbons (`upright`) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Sparkling Dew** (`Common`, 1/10) | `[180,240,255]` | `00` Mist (ย้อม Ice-Aqua `blend: "screen"`) + `00_R2C2` Soft Rays จางๆ (เรียบหรู โปร่งสบาย) | ไม่มี Ribbon / ไม่มี Crown; `02_dew_bubble` ฟองเบาบาง (`rate: 2.2`) |
| **2** | **Tidal Bloom** (`Common`, 1/15) | `[150,235,200]`, `[255,190,220]` | `01_R1C1..R1C2` หมอกมินต์-ชมพูซากุระ + `01_R3C1` Gentle Aqua Rays | ไม่มี Ribbon; สะอาดโปร่งไม่มีฝุ่นรก |
| **3** | **Kelp Whisper** (`Uncommon`, 1/40) | `[110,210,120]`, `[40,140,80]` | `01_R2C1..R2C2` หมอกมรกต-เขียวน้ำลึก + `01_R3C2` Emerald Rays | ฟองน้ำเบา `06_kelp_bubble` (`rate: 2.4`); ไม่มีสติกเกอร์ใบไม้หมุน |
| **4** | **Coral Heart** (`Uncommon`, 1/60) | `[255,150,160]`, `[255,100,130]` | `02_R1C1..R1C2` หมอกปะการัง-โรสพีช + `00_R2C2` Coral Rays | ฟองน้ำเบา `08_coral_bubble` (`rate: 2.4`); ไม่มีลูกแก้วบังอกหรือแถบพาด |
| **5** | **Neon Wave** (`Rare`, 1/100) | `[0,200,255]`, `[0,90,255]` | `02_R2C1..R2C2` หมอกไซแอน-โคบอลต์เรืองแสง + `02_R3C3` Rays | 2 `upright` Ribbons (`11_neon_beam_inner`, `12_neon_beam_outer`); สะอาดไร้ฝุ่นรก |
| **6** | **Moonlit Ripple** (`Rare`, 1/250) | `[200,220,255]`, `[40,60,160]` | `03_R1C1..R1C2` หมอกเงินแสงจันทร์-คราม + `03_R3C1` Lunar Rays | Back Halo: `12_lunar_gothic_halo` + `00_R2C1` Soft Feather + 2 Ribbons (`03_orbital_silver`, `RimCurrent`) |
| **7** | **Storm Current** (`Rare`, 1/400) | `[150,220,255]`, `[255,220,90]` | `03_R2C1..R2C2` หมอกพายุฟ้าครามเจือทอง + `03_R3C2` Tempest Rays + `03_R3C3` Ring | 2 `upright` Ribbons (`16_storm_beam_inner`, `17_storm_beam_outer`); สะอาดไร้ฝุ่นรก |
| **8** | **Solar Flare** (`Epic`, 1/750) | `[255,220,80]`, `[255,80,0]` | `05_R1C1..R1C2` + `05_R2C1` 3-Cloud เมฆโคโรนาทอง + `05_R2C2` 16-Ray Sunbeams | Back Halo: `17_solar_gothic_halo` + `05_R2C3` Ring + `00_R2C1` Feather + 2 Ribbons (`20/21_solar_beam`) |
| **9** | **Frost Pearl** (`Epic`, 1/1500) | `[235,250,255]`, `[160,210,255]` | **ต้นแบบสะอาด:** `ASSET_P03_R1C1..R1C2` + `00_R1C1` 3-Cloud + `ASSET_P03_R2C1` Radial Rays (เอา Ground/Flare/Sheen ออก) | Back `19_pearl_gothic_halo` + `00_R2C1` Feather + 2 Ribbons (`ASSET_P02_R2C1/R2C2`) |
| **10** | **Nebula Koi** (`Epic`, 1/3000) | `[200,170,255]`, `[255,160,210]` | `06_R1C1..R1C2` + `06_R2C1` 3-Cloud เนบิวลาลาเวนเดอร์-โรส + `06_R2C2` Rays + `06_R2C3` Ring | North Star คมสะอาด (`00_R2C1` Feather + `04_R2C3` Ring + `04_R2C1/R2C2`) + 2 Ribbons (`22_beam_lavender/rosegold`) |
| **11** | **Abyssal Shadow** (`Legendary`, 1/5000) | `[110,40,170]`, `[10,0,20]` | **Ink:** `00_R1C1..R1C2` (`normal`, `#0e0418`) + **Violet:** `07_R1C1..R1C2` + `07_R2C2` Rays + `07_R2C3` Ring | Back Singularity: `23_blackhole` + `24_accretion` + Void Star (`00_R2C1`, `04_R3C2`, `04_R2C1/R2C2`) + 3 Ribbons (`PlasmaFlow`, `RimCurrent`) |
| **12** | **Lotus Naga** (`Legendary`, 1/12000) | `[60,200,130]`, `[255,150,200]` | `08_R1C1..R1C2` + `08_R2C1` 3-Cloud หยกมรกต-บัวชมพู + `08_R2C2` Rays | Back `29_naga_modern_halo` + `08_R2C3` Ring + `00_R2C1` Feather + 3 Ribbons (`beam_jade`, `beam_lotus`, `RimCurrent`) |
| **13** | **Serpent of the Void** (`Legendary`, 1/25000) | `[255,120,220]`, `[90,220,255]` | `07_R1C2`, `07_R2C1`, `ASSET_P03_R1C1` 3-Cloud + `07_R2C2` Rays | **Chronos Clock Behind (`33, 34, 35` + Halo/Ring)** + **Crisp Tri-Star Eyes (`Center` Feather+Ring+Cross+Shimmer; `Sides` Crescent+Cross+Shimmer)** + 3 Ribbons |
| **14** | **Dragon Emperor** (`Mythic`, 1/50000) | `[255,215,0]`, `[255,140,0]` | `09_R1C1..R1C2` + `05_R1C1` + `00_R1C1` 4-Cloud เมฆทองขาวมหาศาล + `09_R2C3` 24-Ray Sunburst | **3-Layer Imperial Sun Halo (`38` + `09_R3C3` Backing + `00_R2C1` Gold Feather)** + **Crisp Gold Tri-Star Crown** + 3 Imperial Ribbons (`40_beam_*`) |
| **15** | **Celestial Leviathan** (`Mythic`, 1/150000) | `[255,255,255]`, `[180,140,255]` | `09_R2C1..R2C2` + `00_R1C1` + `ASSET_P03_R1C1` 4-Cloud Shroud + `09_R2C3` 24-Ray God Rays (คงไฟล์ที่ผู้ใช้ปรับเอง 100%) | **Astral Astrolabe Behind (`44, 45, 46` + Backing)** + **Crisp Tri-Star Eyes (`Center` Feather+Ring+Cross+Shimmer; `Sides` Crescent+Cross+Shimmer)** + 3 Aurora Ribbons |

---

## 5. แผนจัดการไฟล์ภาพ: ใช้ของเดิม vs เจนใหม่เพียง 10 ภาพ (`2 Batches x 5`)

### A. ไฟล์เดิมบนดิสก์ที่เก็บไว้ใช้งานต่อ (ไม่ต้องเจนซ้ำ)
- **FrostPearl & Lens/Orb Master (`assets/vfx/Out/PerpetualPrismaticFrost/textures/`):** `ASSET_P02_R1C1/R1C2/R2C1/R2C2`, `ASSET_P03_R1C1/R1C2/R1C3/R2C1/R2C3/R3C1/R3C2/R3C3`, `ASSET_P04_R1C1/R1C2/R2C1/R2C2`
- **Tri-Star Crimson Base (`assets/vfx/Out/PerpetualCrimsonRoseTriStar/textures/`):** `ASSET_T01`, `ASSET_T02_R1C1..R2C2`, `ASSET_T03_R1C1..R1C3`, `R2C3`, `R3C1..R3C3`
- **Luma Beams & White Orbs (`Out/PerpetualVoidViolet/`, `Out/CommonPerpetualAnimeFlame/`):** `PlasmaFlow.png`, `RimCurrent.png`, `StarGlint.png`, `ASSET_C03_R1C1/R1C2/R2C2`
- **Signature Back Clock / Astrolabe / Black Hole / Hero Relics / Ribbons (`assets/vfx/transparent/` & `sliced/` & `aura/*/textures/`):**
  - Clockwork & Celestial: `23, 24` (Black Hole), `33, 34, 35` (Chronos Clock), `43` (Aurora Nebula), `44, 45, 46` (Astrolabe)
  - Back Halos: `12, 17, 19, 29, 38`
  - Relics & Motes: `sliced/02/*`, `sliced/06/*`, `sliced/08/*`, `sliced/16/*`, `sliced/30/*`, `sliced/47/*`, `39_sun_pearl_vfx.png`, `GoldenScale.png`, `SilverWake.png`, `StarWhite.png`, `Prismatic Eight-Point Starburst.png`, `04_moonlit_diamond_glints_4x4.png`, `05_silver_droplets_atlas_2x2.png`, `04_cosmic_star_flares_4x4.png`, `05_stardust_scales_atlas_2x2.png`, `05_petals_foam_atlas_2x2.png`
  - Seamless Ribbons (`upright`): `03_orbital_silver_halo_strip`, `11/12_neon_beam`, `16/17_storm_beam`, `20/21_solar_beam`, `sliced/22/22_beam_1..3`, `sliced/40/40_beam_1..3`, `beam_jade`, `beam_lotus`, `aurora_beam_a/b`
- **ไฟล์เก่าที่ไม่ใช้งานใน v2 (`archived in place — ห้ามลบ`):** ไฟล์สัตว์ 2D (`20, 21, 27, 31, 36, 41`), วงพื้น (`01, 02, 05, 10, 15, 26, 28, 32, 37, 42`), และเส้นหมอกแนวตั้ง (`00, 03, 04, 07, 09, 13, 14, 18, 25, solar_fire_4x4, flame_inner, flame_ink, wisps`) ให้คงไว้ในโฟลเดอร์เดิมเป็น Source Archive

### B. ชุดภาพใหม่ทั้งหมดที่ต้องเจน: 10 ภาพ (`assets/vfx/raw_v2/00.png` .. `09.png` = 90 โมดูล 3x3)
จัดกลุ่มไว้ใน `docs/PROMPTS_V2_COPY.md` พร้อมสั่ง Codex เจน **ทีละ 5 ภาพ**:
- **Batch 1 (`00.png` .. `04.png`):**
  - `00.png` — Universal Pure-White Volumetric Clouds, Ink Base (`luma` -> `normal` tint `[14,4,24]`) & Giant Feathered Halo Blooms
  - `01.png` — `TidalBloom` & `KelpWhisper` Volumetric Mist Shrouds
  - `02.png` — `CoralHeart` & `NeonWave` Volumetric Mist Shrouds & Flares
  - `03.png` — `MoonlitRipple` & `StormCurrent` Volumetric Mist Shrouds, Rays & Ring
  - `04.png` — Enlarged `Tri-Star` Celestial Eyes, Soft Feathered Outer Halos & Orbital Hoops
- **Batch 2 (`05.png` .. `09.png`):**
  - `05.png` — `SolarFlare` Volumetric Sun-Gold Corona Shrouds & Flares
  - `06.png` — `NebulaKoi` Cosmic Lavender & Rose-Gold Nebula Shrouds
  - `07.png` — `AbyssalShadow` & `SerpentOfTheVoid` Amethyst/Magenta-Cyan Dimensional Void Shrouds
  - `08.png` — `LotusNaga` Jade-Emerald & Blossom-Pink Silk Shrouds
  - `09.png` — `DragonEmperor` Imperial Gold & `CelestialLeviathan` Opalescent Astral Shroud Pack

---

## 6. ลำดับงานถัดไป (Pipeline หลังผู้ใช้เจนครบ 10 ภาพ)
1. ผู้ใช้สั่ง Codex รัน **Batch 1 (`00`..`04`)** และ **Batch 2 (`05`..`09`)** ลงใน `assets/vfx/raw_v2/`
2. AI ตรวจไฟล์ภาพทั้งหมดใน `assets/vfx/raw_v2/`, แปลงพื้นดำ `#000000` เป็น Alpha นุ่ม (แยกโหมด `luma` สำหรับ `00.png` และ color-unmix RGBA สำหรับ `01..09.png`), ตัดกริด 3x3 และเก็บไฟล์พร้อมใช้งานลง `assets/vfx/transparent_v2/`
3. Rebuild `assets/vfx/aura/<Aura>/project.json` + `export/` ครบทั้ง 15 ออร่าตามตาราง Section 4 (Zero Ground, FrostPearl Body Shroud, Enlarged Tri-Star, Clockwork, Floating Hero Relics)
4. รัน `tools/particle-editor` CLI validate/export + `node tools/check.mjs` + `luau-lsp` ให้สะอาด 100% แล้วส่งผู้ใช้ตรวจใน Particle Editor / Roblox Studio
