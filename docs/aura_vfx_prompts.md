# Aura VFX — Step-by-Step Asset Inventory & ImageGen Prompts (`aura_vfx_prompts.md`)

> **สถานะเอกสาร:** แยกเฉพาะส่วนวิเคราะห์ไฟล์ภาพ + Color Reference + Step-by-Step Prompt Engineering (ยังไม่รวมเข้ากับการลงมือปรับ `project.json` จนกว่าผู้ใช้จะตรวจสอบและปรับ Prompt ร่วมกันจนพอใจ)

---

## 1. มาตรฐานการเขียน Prompt และเตรียมไฟล์ PNG (Technical & Art Rules)

### 1.1 ขนาด Grid และข้อจำกัดของ Roblox Importer
1. **Flipbook ขั้นต่ำ 3x3 (9 เฟรม):** เปลี่ยนจากแนวทางเดิม 2x2 (4 เฟรมที่หยาบและกระโดด) เป็น **3x3 (9 เฟรม)** หรือใช้ 4x4 เดิมที่มีอยู่แล้ว
   - **กรณี 3x3 Flipbook ที่ใช้ทั้งแผ่นใน Roblox (`columns: 3, rows: 3`):** เจนที่ `1536x1536` หรือ `1024x1024` แล้วแพ็กไฟล์สุดท้ายเข้าโฟลเดอร์ออร่าให้ไม่เกิน **`1020x1020` (340 px/cell)** หรือ **`960x960` (320 px/cell)** เพราะ `tools/particle-editor/studio/src/Project.luau` จำกัดความกว้าง/สูงไม่เกิน **`1024 px`**
   - **กรณี 3x3 Static Atlas (สไปรต์แยก 9 ชิ้น):** เจนที่ `1536x1536` แล้วตัดแยกเป็นไฟล์เดี่ยว `512x512` (`R1C1..R3C3`) เพื่อใช้แยกเลเยอร์ได้อิสระ
2. **Negative Prompt บังคับทุก Prompt (ป้องกัน Glow/Blur ชนขอบแล้วโดนตัด):**
   - ต้องกัน **Safe Padding อย่างน้อย 12–15%** รอบทุก Cell และขอบ Canvas
   - **Standard Negative Prompt (ต่อท้ายทุก Prompt):**
     `Negative Prompt: glow touching edge, cropped halo, clipped blur, edge bleed, particles near border, alpha cut-off, square bounding box artifact, grid lines, cell dividers, text, labels, numbers, watermarks, 3D render, heavy thick outlines, cheesy traditional magic circle runes, ornate Thai or Buddhist temple motifs, characters, UI frames.`
3. **วิธีเลือกสีพื้นหลังและตัดพื้นหลังเป็น RGBA PNG (Clean Keying Strategy):**
   - **โหมด A — Pure Black Matte (`#000000`):** ใช้เฉพาะภาพแสงล้วน / Glow / Add (เช่น Lens Flare, Mist, Star Glint, Ripple แสง) แล้วแปลงด้วย Screen/Luma Unmix เพื่อรักษาความโปร่งแสงฟุ้งนุ่ม
   - **โหมด B — High-Contrast Chroma Key (`#00FF00` Lime Green หรือ `#FF00FF` Magenta):** ใช้กับภาพที่มี **ขอบดำ เงาดำ แกนหลุมดำ หรือตัวละครสัตว์ 2D** (เช่น Black Hole Event Horizon, Dark Ink Tendrils, 2D Koi / Dragon / Naga / Leviathan, เส้นนาฬิกาสีเข้ม)
     - งานโทนม่วง / น้ำเงิน / ทอง / แดง / ส้ม -> ใช้พื้นหลัง **Solid Chroma Green `#00FF00`**
     - งานโทนเขียว / มิ้นต์ / ฟ้าน้ำทะเล (เช่น Lotus Naga, Kelp Whisper) -> ใช้พื้นหลัง **Solid Chroma Magenta `#FF00FF`**
     - ตัดพื้นหลังด้วย Python Color-Distance + Edge Despill (De-fringe) เพื่อคงทั้ง **ขอบดำสนิท** และ **แสงกึ่งโปร่งใส** โดยไม่มีขอบเขียว/ม่วงค้างและไม่กินเนื้อขอบภาพ

### 1.2 แนวทางงานศิลปะที่ปรับปรุงใหม่ (ตามฟีดแบ็กผู้ใช้)
1. **เลิกใช้วงเวทย์หมุนใต้เท้า -> ใช้ Prismatic-Style Ground Corona:**
   - พื้นใต้เท้าใช้หลักของ `Out/PerpetualPrismaticFrost`: แสง Light Pool นุ่ม + วง Vortex/Ripple แบบ Fluid + **ขอบ Corona Ribbons** ที่ไหลเวียนรอบเท้าด้วยแสงหลายเฉดแบบ Prismatic (ปรับคู่สีตามแต่ละออร่า ไม่ได้ทำเป็นน้ำแข็งทุกตัว)
2. **Back Halo / วงแหวนด้านหลัง (เฉพาะออร่าที่เหมาะ):**
   - ใช้สไตล์ **Contemporary Minimalist Neo-Gothic / Modern Celestial** เส้นบาง คม เรียบหรู ดูร่วมสมัย (ไม่หนาเทอะทะ, ไม่โล่งจนจืด และไม่ใช้ลายพุทธ/ไทยจ๋า)
3. **แยกชิ้นส่วนหมุนและตั้ง Pivot ให้ถูก (Separated Clock/Astrolabe Mechanics):**
   - ห้ามเจนหน้าปัดรวมกับเข็มในรูปเดียว (เช่น `RomanClock.png` เดิม)
   - ต้องแยกเป็น: (a) วงแหวนขีดบอกเวลา (ไม่มีเข็ม, `anchor: [0.5, 0.5]`), (b) เข็มสั้นแยก 1 ไฟล์ (`anchor` ที่โคนเข็ม), (c) เข็มยาวแยก 1 ไฟล์ (`anchor` ที่โคนเข็ม) เพื่อให้หมุนแยกความเร็วและทิศทางกันได้จริง
4. **สัตว์ 2D เคลื่อนไหวแยกจาก Trail (2D Animated Creatures + Beam Trails):**
   - ปลาคาร์ป, มังกร, พญานาค, งูมิติ, วาฬ Leviathan ต้องเป็น **Sprite Flipbook 3x3 (9 เฟรม)** แสดงท่ากระโดดข้ามคลื่นหรือเลื้อย แล้วขับเคลื่อนตำแหน่งโคจร/กระโดดด้วย Keyframe (`position.x/y/z`, `rotation`) ส่วน Beam ใช้เป็น **สายน้ำ/ริ้วพลังงานล้วน** ไม่มีตัวสัตว์ติดตายในเส้น Beam
5. **หลุมดำแท้ + ตำแหน่งไม่ตัดหัวตัวละคร:**
   - ต้องเป็นภาพหลุมดำจริง (Event Horizon ดำสนิท + Photon Ring คม + Gravitational Lensing Warped Halo) ที่เจนบน Chroma Key แล้วแยกชั้นหมุนสี
   - วางตำแหน่งปลอดภัยต่อมุมกล้อง (เช่น เหนือศีรษะเยื้องหลัง `y >= 6.8, z <= -4.2` หรือขนาดพอดีไม่ซ้อนทับศีรษะเมื่อหมุนกล้องมองด้านหลัง)

---

## 2. ตารางอ้างอิงสีจาก Aura Item Images (`assets/art/auras/` และ `auras_Art/`)

> **หมายเหตุ:** ตารางนี้สกัดสีมาจากภาพไอเทมจริงเพื่อใช้เป็น **Color Reference สำหรับแต่งสี VFX และ Prompt เท่านั้น** (ห้ามนำไฟล์ภาพจาก `assets/art/` มาใช้งานใน VFX เด็ดขาด)

| Order | Aura ID | Rarity (Chance) | สีที่สกัดได้จาก Item Art (`assets/art/auras*`) | เฉดอ้างอิงเพิ่มเติมใน `Auras.luau` | ทิศทางสีจริงที่จะใช้ใน VFX |
|---|---|---|---|---|---|
| 1 | `SparklingDew` | Common (1/10) | `#54B4E4`, `#84E4FC`, `#B4FCFC`, `#E4FCFC` | `#B4F0FF` | ฟ้าใสคริสตัล + ขาวหยดน้ำ (สว่างใส) |
| 2 | `TidalBloom` | Common (1/15) | `#3CB4B4`, `#84E4CC`, `#CCFCFC` + ดอกขาวแกนทองอ่อน | `#96EBC8`, `#FFBEDC` | เขียวมิ้นต์อะความารีน + ดอกบัวขาวแกนทองอ่อน + ชมพูกลีบจาง |
| 3 | `KelpWhisper` | Uncommon (1/40) | `#3CB484`, `#54CC9C`, `#84E4B4`, `#54B43C` | `#6ED278`, `#288C50` | เขียวสาหร่ายสด + เขียวมรกตใต้น้ำ + ฟองใส |
| 4 | `CoralHeart` | Uncommon (1/60) | `#E46C84`, `#FC9C9C`, `#FCB4B4`, `#FCCCCC` | `#FF96A0`, `#FF6482` | ชมพูปะการังอุ่น + แดงทับทิมนุ่ม + มุกขาวชมพู |
| 5 | `NeonWave` | Rare (1/100) | `#3CB4FC`, `#54E4FC`, `#6C9CFC`, `#B4FCFC` | `#00C8FF`, `#005AFF` | ฟ้านีออนทะเล + โคบอลต์ + ไฮไลต์โฟมขาว |
| 6 | `MoonlitRipple` | Rare (1/250) | `#546CB4`, `#8484E4`, `#B4B4FC` + **จันทร์สีทองนวล `#FCE4B4`** | `#C8DCFF`, `#283CA0` | ครามอมม่วงยามค่ำ + เงาจันทร์สีเงินอมทองอ่อน (`#FCE4B4`) |
| 7 | `StormCurrent` | Rare (1/400) | `#549CE4`, `#84CCFC`, `#B4FCFC` + **สายฟ้าทอง `#FFDC5A`** | `#96DCFF`, `#FFDC5A` | ฟ้าน้ำวน + ขาวโฟม + สายฟ้าทองสว่าง |
| 8 | `SolarFlare` | Epic (1/750) | `#E48454`, `#FC9C54`, `#FCCC6C`, `#FCE484`, `#FCFC9C` | `#FFDC50`, `#FF5000` | ส้มอำพัน + ทองสุริยะ + แกนเหลืองขาวเจิดจ้า |
| 9 | `FrostPearl` | Epic (1/1500) | `#849CE4`, `#B4CCFC`, `#E4FCFC` + **เหลือบมุกชมพู `#FCE4FC`** | `#EBFAFF`, `#A0D2FF` | ฟ้าไพลินอ่อน-น้ำแข็ง + เหลือบมุกรุ้งชมพูขาว |
| 10 | `NebulaKoi` | Epic (1/3000) | `#846CCC`, `#B484E4`, `#E4B4FC`, `#FCE4E4` + เกล็ดทอง/ฟ้า | `#C8AAFF`, `#FFA0D2` | ม่วงลาเวนเดอร์อวกาศ + ชมพูพีชอ่อน + ประกายฟ้าและทองกลุ่มดาว |
| 11 | `AbyssalShadow` | Legendary (1/5000) | `#242454`, `#3C246C`, `#6C54B4`, `#9C6CE4` + **รอยแยกไซแอน `#3CF0FF`** | `#6E28AA`, `#0A0014` | กรมท่า-ดำร่องสมุทร + ม่วงอเมทิสต์ + ประกายเรืองไซแอนตัดคม |
| 12 | `LotusNaga` | Legendary (1/12000) | `#0C9C6C`, `#24CC9C`, `#54E4B4` + **บัวชมพูสด `#FF54B4`** + ทอง | `#3CC882`, `#FF96C8` | หยกมรกตลึก + ใบบัว + ดอกบัวชมพูสว่างแกนทอง |
| 13 | `SerpentOfTheVoid` | Legendary (1/25000) | `#E4CCFC`, `#B4CCFC`, `#9C84E4`, `#241C48` (เงามืด), `#40F0FF` | `#FF78DC`, `#5ADCFF` | เกล็ดมุกพริสมาติกม่วง-ฟ้า-ทองอ่อน ตัดกับ **ริ้วเงามืด Void-Touched** และละอองไซแอน |
| 14 | `DragonEmperor` | Mythic (1/50000) | `#3C240C` (เงาดำบรอนซ์), `#845424`, `#FCCC6C`, `#FCE49C`, `#FCFCCC` | `#FFD700`, `#FF8C00` | ทองคำจักรพรรดิสว่าง + เงาดำบรอนซ์ตัดมิติ + ลูกแก้วสุริยะ (ตัดเขียวหยกส่วนเกินออก) |
| 15 | `CelestialLeviathan` | Mythic (1/150000) | `#1854D4` (ตัววาฬน้ำเงินลึก), `#38A8FF`, `#B4E4FC`, `#E4CCFC`, `#FFE8C8`, ทองดาว | `#FFFFFF`, `#B48CFF` | น้ำเงินคอสมิกลึก + ครีบคริสตัลพริสมาติกสีรุ้งพาสเทล + ดาวและวงแหวนทองคำ |

---

## 3. สรุปวิเคราะห์ไฟล์ภาพที่มีอยู่แล้วใน `assets/vfx/`

### 3.1 ไฟล์สะอาดที่ใช้ต่อหรือดัดแปลงได้ทันที
- **จาก `assets/vfx/Out/`:**
  - `CommonPerpetualAnimeFlame/textures/`: `ASSET_C01` (เปลวไฟขาว), `ASSET_C02` (เปลวหมึกดำ RGBA), `ASSET_C03_R1C1..R2C2` (Glow Orb, 4-pt Star, Teardrop, Light Pool สีขาวล้วน)
  - `PerpetualPrismaticFrost/textures/`: `ASSET_P01` (วงพายุหมุน), `ASSET_P02_R1C1/R1C2` (Prismatic Flare & Sheen), `ASSET_P02_R2C1/R2C2` (Seamless Corona Strips), `ASSET_P03_R1C1..R3C3` (Prism Mists A/B, Orb, Radial Rays, Wisps, Ripple Rings, Diamond Glints, Light Pool, Dust), `ASSET_P04_R1C1..R2C2` (Snowflakes, Ice Shard, Streak)
  - `PerpetualCrimsonRoseTriStar/textures/`: `ASSET_T01` (Nebula), `ASSET_T02_R1C1..R2C2` (Crosses, Bloom), `ASSET_T03_R1C1..R3C3` (Thin Halo Arcs, Plasma Shroud, Rising Wisps, Pool, Star Sparkle, Ember Streak, Star Motes) — *ยกเว้น 4 ไฟล์วงเวทย์ (`TideSeal`, `NeedleMandala`, `BrokenSeal`, `SpiralHalo`) ที่ไม่นำมาหมุนเป็นวงเวทย์ใต้เท้า*
  - `PerpetualVoidViolet/`: `FlecksAtlas` (4 รูปทรงสีขาวล้วน), `PlasmaFlow` (Seamless Beam Strip), `RimCurrent` (Seamless Beam Strip), `StarGlint`, `VoidSurgeAtlas` (วง Surge ม่วง, วงเงามืด, เสี้ยวสายฟ้า, สายฟ้าตั้ง)
- **จาก `assets/vfx/aura/` เดิม (เฉพาะไฟล์ที่ไม่มาจาก `assets/art/`):**
  - `MoonlitRipple/01..05` (โดยต้องซ่อมขอบวงกลมใน `04_moonlit_diamond_glints_4x4.png`)
  - `NebulaKoi/01..05` (`03_orbital_koi_swim_strip.png` จะลด/ถอดปลาออกแล้วทำเป็น pure stream trail แทน ส่วนปลาใช้ 3x3 leaping koi sprite!)
  - `TidalBloom/02`, `04`, `05` (`01_core_tidal_mist_4x4.png` ต้องเจนใหม่เพราะมีพื้นน้ำกับดอกไม้ติดอยู่ในเฟรม)
  - `DragonEmperor/solar_fire_4x4.png`, `GoldenScale.png`, `SilverWake.png`, `StarWhite.png`
- **จาก `assets/vfx/cutscenes/` (ที่ไม่ได้มาจาก `assets/art/`):**
  - `boreal-undertow/png/`: `WhiteMist`, `HangingRays`, `LightSlash`, `LightFilament`, `BlueStreak`, `IceDiamond`, `PolarFlareStar`, `PolarStar`, `CelestialDust`, `BorealStardust`
  - `drowned-meridian/png/`: `HorizontalFlare`, `NeedleGlint`, `CompassGlint`, `CrossGlint`, `FogBank`, `FogTendril`, `GlassGlints`, `ShardHalo`, `ShardSpray`, `PrecisionRing` *(ห้ามใช้ `RomanClock.png`, `MinuteClock.png` เพราะเข็มติดตายกับหน้าปัด)*
  - `nebula-koi-intro/`: `KoiLavenderAuraAtlas.png`, `KoiLotusPinkAuraAtlas.png` และใน `png/`: `MistLavender`, `MistRose`, `RippleLavender`, `RippleRose`, `StarlightArcs`, `WaterDroplet`, `StarLilac`, `StarPink`

### 3.2 ไฟล์ต้องลบทิ้งและห้ามใช้
- **ลบออกจาก `assets/vfx/aura/`:** `TidalBloom/fx_ring.png` (+ `export/`), `MoonlitRipple/fx_ring.png` (+ `export/`), `NebulaKoi/fx_ring.png` (+ `export/`), `DragonEmperor/FineRim.png` (ทั้งหมดมาจาก `assets/art/auras/fx_ring.png`)
- **ห้ามใช้เด็ดขาด:** `DragonEmperor/dragon_spirit.png`, `dragon_pearl.png` (จาก `assets/art`), `cutscenes/nebula-koi-intro/png/KoiArtwork.png`, `NebulaAltar.png`, `TwilightLake.png` (จาก `assets/art`)

---

## 4. แผนแบ่งงานทีละสเต็ป (Aura 1–15) + Prompt สำหรับเจนภาพ

> **โครงสร้างการแบ่งงาน:** แบ่งเป็น 15 Step เรียงตามลำดับ `Order` ในเกม โดยระบุชัดว่า **เหลือ/ใช้ไฟล์ใดได้บ้าง**, **ต้องเจนภาพใหม่อะไรบ้าง (ขั้นต่ำ 3x3 สำหรับ Flipbook)**, และ **Prompt + Negative Prompt** ของแต่ละตัว

---

### Batch 1: Common & Uncommon (เรียบง่าย กะทัดรัด ไม่เล่นใหญ่)

#### Step 1: `SparklingDew` (Common | 1/10 | Order 1)
- **ไฟล์ที่มีใช้ได้เลย:** `Out/CommonPerpetualAnimeFlame/textures/ASSET_C03_R1C1` (Orb), `ASSET_C03_R1C2` (4-pt star), `ASSET_C03_R2C2` (Light Pool) — ย้อมสี `#54B4E4` / `#B4FCFC`
- **ไฟล์ที่ต้องเจนใหม่ (1 แผ่น 3x3 + 1 แผ่น 3x3):**
  1. `01_core_dew_mist_3x3.png` (3x3 Flipbook, Base-aligned, Black Matte `#000000` -> ย่อลง `960x960`)
  2. `02_ground_dew_ripple_3x3.png` (3x3 Flipbook, Overhead expanding thin water ripple, Black Matte `#000000` -> `960x960`)
  3. `05_dew_atlas_3x3.png` (ใช้ร่วมกับที่มี หรือเจนรวม 3x3 หยดน้ำใส/ฟองอากาศ/ประกายเล็ก บน Chroma Green `#00FF00` เพื่อให้หยดน้ำมีขอบหักเหคมใส)
- **Prompt (`01_core_dew_mist_3x3.png`):**
  ```text
  2D stylized anime VFX sprite sheet, square 1024x1024, invisible exact 3x3 grid (9 equal cells, read left-to-right top-to-bottom) on pure pitch black #000000 background. A soft compact rising morning dew vapor wisp with 2-3 tiny spherical crystal water droplets caught inside the gentle upward curve. Consistent bottom-center anchor at 85% cell height across all 9 frames, forming a smooth seamless rising loop where frame 9 connects back to frame 1. Luminous crystal cyan #84E4FC to pure white core highlights, clean translucent soft gradient edges, at least 15% empty black margin inside every cell.
  Negative Prompt: glow touching edge, cropped halo, clipped blur, edge bleed, particles near border, square bounding box artifact, grid lines, dividers, text, numbers, heavy thick outlines, fire burst, magic circle, characters.
  ```
- **Prompt (`02_ground_dew_ripple_3x3.png`):**
  ```text
  2D stylized VFX flipbook sheet, square 1024x1024, invisible exact 3x3 grid (9 equal cells) on pure pitch black #000000 background. Top-down orthographic view of a delicate calm water droplet ripple ring expanding smoothly outward across 9 frames and fading gently in frames 8-9, open dark center for avatar feet, crisp minimalist pale aqua #B4FCFC highlights, soft feathered outer falloff, 15% black padding on all cell sides.
  Negative Prompt: glow touching edge, clipped ripple, edge bleed, grid lines, magic circle symbols, runes, thick borders, text, 3D perspective horizon.
  ```

#### Step 2: `TidalBloom` (Common | 1/15 | Order 2)
- **ไฟล์ที่มีใช้ได้:** `TidalBloom/02_ground_blossom_ripple_4x4.png` (4x4), `04_floral_glints_4x4.png` (4x4), `05_petals_foam_atlas_2x2.png` (หรือขยายเป็น 3x3)
- **ไฟล์ที่ต้องลบ:** `fx_ring.png`, `export/fx_ring.png` (มาจาก `art`) และ `01_core_tidal_mist_4x4.png` (ของเดิมมีคลื่นพื้นกับดอกไม้ติดมาในชีตแนวตั้ง)
- **ไฟล์ที่ต้องเจนใหม่ (1 แผ่น 3x3):**
  1. `01_core_tidal_mist_3x3.png` (3x3 Flipbook ไอน้ำซีโฟมแนวตั้งล้วน ไม่มีพื้นน้ำ ไม่มีดอกไม้ใหญ่ติดพื้น, Black Matte `#000000` -> `960x960`)
- **Prompt (`01_core_tidal_mist_3x3.png`):**
  ```text
  2D stylized anime VFX sprite sheet, square 1024x1024, invisible exact 3x3 grid (9 equal cells) on pure pitch black #000000 background. Compact soft vertical seafoam-mint #84E4CC mist ribbon gently curling upward across 9 seamless cyclic frames with 2 tiny floating pastel petals. Strictly vertical rising plume only, fixed bottom-center anchor at 85% cell height, NO horizontal water pool at base, NO large flower inside mist. Minimalist delicate soft edges, 15% pure black safety padding inside every cell.
  Negative Prompt: ground puddle, large lotus flower, glow touching edge, cropped mist, edge bleed, grid lines, dividers, text, thick outlines, magic circle, characters.
  ```

#### Step 3: `KelpWhisper` (Uncommon | 1/40 | Order 3)
- **ไฟล์ที่มีใช้ได้:** `Out/CommonPerpetualAnimeFlame/textures/ASSET_C03_R1C1`, `R2C2` (Light Pool / Orb), `Out/PerpetualPrismaticFrost/textures/ASSET_P03_R2C3` (Ripple)
- **ไฟล์ที่ต้องเจนใหม่ (2 แผ่น 3x3 + 1 Strip):**
  1. `01_core_kelp_current_3x3.png` (3x3 Flipbook ริ้วสาหร่าย/กระแสน้ำมรกต 2 ชั้นพริ้วตามน้ำ บน Chroma Magenta `#FF00FF` เพื่อให้มีขอบเขียวเข้มตัดเงาได้)
  2. `02_ground_algae_caustic_3x3.png` (3x3 Flipbook แสง Caustic สะท้อนน้ำสีเขียวใส `#54CC9C` + ขอบ Corona นุ่ม, Black Matte `#000000`)
  3. `05_kelp_spores_3x3.png` (3x3 Static Atlas: ฟองอากาศใส 3 แบบ, สปอร์เขียว, เศษใบสาหร่ายมินิมอล บน Chroma Magenta `#FF00FF`)
- **Prompt (`01_core_kelp_current_3x3.png`):**
  ```text
  2D stylized anime game VFX flipbook, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on completely flat solid chroma-key magenta #FF00FF background. A graceful undulating emerald-kelp water current ribbon (#3CB484 midtone, #84E4B4 luminous edge highlight, #144A34 deep teal shadow outline) swaying smoothly in a 9-frame closed loop like underwater kelp in a gentle current. Fixed bottom-center pivot at 85% cell height, 15% clean magenta margin on all sides.
  Negative Prompt: glow touching edge, clipped tips, magenta tint inside artwork, gradient background, shadows on background, grid lines, text, thick clunky cartoon lines, characters.
  ```

#### Step 4: `CoralHeart` (Uncommon | 1/60 | Order 4)
- **ไฟล์ที่มีใช้ได้:** `Out/CommonPerpetualAnimeFlame/textures/ASSET_C03_R1C1`, `R2C2`; `Out/PerpetualCrimsonRoseTriStar/textures/ASSET_T03_R3C1` (mini glint)
- **ไฟล์ที่ต้องเจนใหม่ (2 แผ่น 3x3):**
  1. `01_core_coral_pulse_3x3.png` (3x3 Flipbook ละอองชีพจรปะการังพริ้วขึ้นตามจังหวะหายใจ สีขาว-ชมพูปะการัง `#FCB4B4` / `#E46C84`, Black Matte `#000000`)
  2. `05_polyp_atlas_3x3.png` (3x3 Static Atlas: โพลิปปะการังเรืองแสง 3 ทรง, เม็ดไข่มุกชมพู, ฟองน้ำใสอุ่น, ประกายกลม บน Chroma Green `#00FF00`)
- **Prompt (`01_core_coral_pulse_3x3.png`):**
  ```text
  2D stylized anime VFX flipbook, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on pure pitch black #000000 background. Gentle rhythmic rising warm coral-pink #FCB4B4 and reef-ruby #E46C84 vapor wisps with soft pulsing luminous pearl-white core, smooth 9-frame breathing loop (swells gently on frames 3-5, softens on frames 8-9). Fixed bottom-center anchor at 85% cell height, delicate minimalist linework, at least 15% pure black margin around every cell.
  Negative Prompt: glow touching edge, cropped mist, edge bleed, grid lines, numbers, thick outlines, harsh explosion, magic circle, characters.
  ```

---

### Batch 2: Rare (คมชัด มีพลังคลื่น/สายฟ้า/แสงจันทร์ + Ground Corona เบาๆ)

#### Step 5: `NeonWave` (Rare | 1/100 | Order 5)
- **ไฟล์ที่มีใช้ได้:** `Out/CommonPerpetualAnimeFlame/textures/ASSET_C01/C02` (ปรับสีเป็นฟ้าน้ำเงินเข้ม/นีออน), `Out/PerpetualPrismaticFrost/textures/ASSET_P02_R2C1/R2C2` (Seamless Beam Strip)
- **ไฟล์ที่ต้องเจนใหม่ (2 แผ่น 3x3 + 1 Seamless Beam):**
  1. `01_core_biowave_3x3.png` (3x3 Flipbook คลื่นน้ำนีออนไซแอน `#3CB4FC` -> `#B4FCFC` + เงาโคบอลต์เข้ม, Chroma Magenta `#FF00FF`)
  2. `02_ground_neon_corona_3x3.png` (3x3 Flipbook วงคลื่นทะเลเรืองแสงแบบ Prismatic Corona เปิดกลาง, Black Matte `#000000`)
  3. `03_orbital_neon_beam.png` (1024x256 Seamless Horizontal Beam Strip ริ้วคลื่นทะเล + เม็ดแพลงก์ตอน, Black Matte `#000000`)
- **Prompt (`01_core_biowave_3x3.png`):**
  ```text
  2D stylized anime VFX flipbook, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on flat solid chroma-key magenta #FF00FF background. A sleek curling neon ocean wave energy crest (#54E4FC bright cyan edge, #3CB4FC mid wave, #143C88 deep cobalt shadow ink) surging upward in a 9-frame seamless loop with small crisp foam droplets. Thin minimalist fluid brushwork, consistent center-bottom anchor, 15% solid magenta padding in every cell.
  Negative Prompt: glow touching edge, clipped foam, magenta fringe inside sprite, grid lines, thick heavy ink borders, magic circle, characters, text.
  ```

#### Step 6: `MoonlitRipple` (Rare | 1/250 | Order 6)
- **ไฟล์ที่มีใช้ได้:** `MoonlitRipple/01_core_moonbeam_mist_4x4.png`, `02_ground_lunar_concentric_ripple_4x4.png`, `03_orbital_silver_halo_strip.png`, `04_moonlit_diamond_glints_4x4.png` *(ต้องซ่อมขอบวงกลมใน Python)*, `05_silver_droplets_atlas_2x2.png`
- **ไฟล์ที่ต้องลบ:** `fx_ring.png`, `export/fx_ring.png` (มาจาก `art`)
- **ไฟล์ที่ต้องเจนใหม่ (2 ไฟล์ — เพื่อแทน `fx_ring` และเพิ่มความโดดเด่นตรงสี Moon-Gold `#FCE4B4`):**
  1. `02_lunar_corona_rim.png` (1024x1024 วงแหวนผิวน้ำพระจันทร์เสี้ยว+ระลอกบางสีขาว-คราม-ทองอ่อน แทน `fx_ring.png`, Black Matte `#000000`)
  2. `06_lunar_gothic_halo.png` (1024x1024 วงแหวน Contemporary Minimalist Neo-Gothic เส้นบางเฉียบสำหรับด้านหลัง `follow: "character"`, โทนเงินคราม `#B4B4FC` แซมเสี้ยวทองอ่อน `#FCE4B4`, Chroma Green `#00FF00` หรือ Black Matte)
- **Prompt (`06_lunar_gothic_halo.png`):**
  ```text
  2D game VFX asset, square 1024x1024 centered on pure pitch black #000000 background. A contemporary minimalist gothic-celestial crescent back halo: razor-thin refined geometric arcs, delicate needle-fine celestial tick marks, and an ultra-slim crescent accent in pale moonlit silver-indigo #B4B4FC with subtle warm moon-gold #FCE4B4 core pinpoints. Modern luxury filigree, NOT chunky, NOT crowded, open transparent center, 15% pure black safety border around the entire outer edge.
  Negative Prompt: thick lines, chunky borders, heavy traditional Buddhist halo, ornate Thai patterns, solid filled circle, glow touching image edge, cropped corners, text, characters.
  ```

#### Step 7: `StormCurrent` (Rare | 1/400 | Order 7)
- **ไฟล์ที่มีใช้ได้:** `Out/PerpetualVoidViolet/VoidSurgeAtlas` (ย้อมเสี้ยวสายฟ้าเป็นทอง `#FFDC5A`), `Out/PerpetualPrismaticFrost/textures/ASSET_P02_R2C2` (ริ้วลม), `ASSET_P04_R2C2` (ริ้วพุ่ง)
- **ไฟล์ที่ต้องเจนใหม่ (2 แผ่น 3x3 + 1 Seamless Strip):**
  1. `01_core_storm_vortex_3x3.png` (3x3 Flipbook เกลียวลมหมุนวนสีฟ้าพายุ `#549CE4` / `#B4FCFC` + เงาลึก `#102848`, Chroma Magenta `#FF00FF`)
  2. `04_gold_lightning_arcs_3x3.png` (3x3 Flipbook สายฟ้าสถิตสีทองสว่างแกนขาว `#FFDC5A` คมบางแบบอนิเมะ, Black Matte `#000000`)
  3. `03_orbital_storm_beam.png` (1024x256 Seamless Horizontal Strip กระแสน้ำวน+เส้นไฟฟ้าทอง, Black Matte `#000000`)
- **Prompt (`04_gold_lightning_arcs_3x3.png`):**
  ```text
  2D stylized anime VFX flipbook, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on pure pitch black #000000 background. Crisp razor-thin branching static electric lightning arcs in luminous storm-gold #FFDC5A with blinding white cores, flickering and snapping dynamically across 9 frames with subtle cyan #84CCFC edge sheen. Ultra-clean jagged lines, 15% completely black margin on all edges of every cell.
  Negative Prompt: glow touching edge, clipped lightning tips, grid lines, thick blotchy beams, smoke clouds, text, characters.
  ```

---

### Batch 3: Epic (ครบ 3 โซน, สี Prismatic / Flare เด่น, เริ่มมี 2D Creature เคลื่อนไหว)

#### Step 8: `SolarFlare` (Epic | 1/750 | Order 8)
- **ไฟล์ที่มีใช้ได้:** `DragonEmperor/solar_fire_4x4.png`, `Out/CommonPerpetualAnimeFlame/textures/ASSET_C01/C02`, `Out/PerpetualPrismaticFrost/textures/ASSET_P02_R1C1` (ทำสำเนาปรับเฉดเป็นส้ม-ทอง Anamorphic Flare)
- **ไฟล์ที่ต้องเจนใหม่ (2 แผ่น 3x3 + 1 Back Halo):**
  1. `02_ground_solar_corona_3x3.png` (3x3 Flipbook วงคลื่นความร้อนสุริยะแบบ Fluid Corona เปิดกลาง สีทอง `#FCE484` -> ส้ม `#FC9C54`, Black Matte `#000000`)
  2. `05_sunforged_embers_3x3.png` (3x3 Static Atlas: ผลึกแสง Sun-Forged, สะเก็ดเพลิง, แฉกเพชรทอง, Chroma Green `#00FF00`)
  3. `06_solar_gothic_halo.png` (1024x1024 วงแหวนสุริยะร่วมสมัยเส้นบาง Neo-Gothic + เส้นเข็มนาฬิกา/รังสีคมบาง แยกวงแหวนและเข็มอิสระได้!)
- **Prompt (`02_ground_solar_corona_3x3.png`):**
  ```text
  2D stylized anime VFX flipbook, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on pure pitch black #000000 background. Top-down orthographic view of a rotating hollow solar corona energy ring with swirling golden-white #FCE484 and sunset-amber #FC9C54 plasma blades, wide open pitch-black center for player feet, smooth cyclic rotation across 9 frames. 15% pure black margin around every cell.
  Negative Prompt: rotating magic circle glyphs, runes, zodiac text, glow touching border, solid filled center, grid lines, thick cartoon outline.
  ```

#### Step 9: `FrostPearl` (Epic | 1/1500 | Order 9)
- **ไฟล์ที่มีใช้ได้ (ครบเกือบทั้งชุดจาก `Out/PerpetualPrismaticFrost/textures/`!):** `ASSET_P01` (2x2), `P02_R1C1/R1C2` (Prismatic Flare & Sheen), `P02_R2C1/R2C2` (Ground Corona Beams), `P03_R1C1..R3C3` (Prism Mist A/B, Orb, Rays, Wisps, Ripples, Glints, Pool, Dust), `P04_R1C1..R2C2` (Snowflakes, Ice Shard, Streak)
- **ไฟล์ที่ต้องเจนใหม่ (1 แผ่น 3x3 + 1 Pearl Halo):**
  1. `01_core_frost_pearl_mist_3x3.png` (3x3 Flipbook ไอน้ำมุกน้ำแข็งเหลือบชมพู-ฟ้า `#B4CCFC` / `#FCE4FC` — ยกระดับจาก 1 เฟรมของ `ASSET_P03_R2C2` เป็น 9 เฟรมลื่นไหล, Black Matte `#000000`)
  2. `06_pearl_halo_orb.png` (1024x1024 แกนไข่มุกน้ำแข็งเหลือบรุ้งพาสเทล + วงแหวนเส้นบางมินิมอล, Chroma Green `#00FF00`)
- **Prompt (`01_core_frost_pearl_mist_3x3.png`):**
  ```text
  2D stylized anime VFX flipbook, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on pure pitch black #000000 background. Smoothly curling iridescent glacial mist flame (#E4FCFC white-ice core, #B4CCFC periwinkle body, subtle #FCE4FC rose-pearl rim sheen) rising in a 9-frame closed loop with tiny frosted stardust flecks. Fixed bottom-center anchor at 85% cell height, 15% clean black border on all sides of every cell.
  Negative Prompt: glow touching edge, cropped mist, grid lines, thick opaque edges, magic circle, characters, text.
  ```

#### Step 10: `NebulaKoi` (Epic | 1/3000 | Order 10)
- **ไฟล์ที่มีใช้ได้:** `NebulaKoi/01_core_nebula_mist_4x4.png`, `02_ground_starlight_pond_4x4.png`, `04_cosmic_star_flares_4x4.png`, `05_stardust_scales_atlas_2x2.png`, `Out/PerpetualVoidViolet/PlasmaFlow.png` (ใช้เป็น Pure Water Beam Trail!)
- **ไฟล์ที่ต้องลบ:** `fx_ring.png`, `export/fx_ring.png` (มาจาก `art`) และเลิกใช้ `03_orbital_koi_swim_strip.png` ที่ฝังตัวปลาติดตายใน Beam!
- **ไฟล์ที่ต้องเจนใหม่ (2 แผ่น 3x3 Flipbook ปลา 2D กระโดด/ว่าย + 1 Ground Corona):**
  1. `06_koi_lavender_leap_3x3.png` (3x3 Flipbook **ปลาคาร์ป 2D สีม่วงลาเวนเดอร์อวกาศ `#E4B4FC`** กำลังว่ายบิดตัวและกระโดดโค้งข้ามคลื่น 9 เฟรม บน Chroma Green `#00FF00`)
  2. `07_koi_rose_leap_3x3.png` (3x3 Flipbook **ปลาคาร์ป 2D สีชมพูพีช-ทอง `#FCE4E4`** คู่ว่าย/กระโดด 9 เฟรม บน Chroma Green `#00FF00`)
  3. `02_starlight_corona_beam.png` (1024x256 Seamless Pure Water/Starlight Beam Trail สีขาวล้วน ไม่มีรูปปลาติดอยู่ในเส้น, Black Matte `#000000`)
- **Prompt (`06_koi_lavender_leap_3x3.png`):**
  ```text
  2D stylized anime game sprite sheet, square 1024x1024, exact invisible 3x3 grid (9 equal cells, left-to-right top-to-bottom) on completely flat solid chroma-key green #00FF00 background. A graceful astral nebula koi fish (#E4B4FC lavender-violet luminous scales, subtle deep galaxy #3C246C body markings, glowing cyan-gold #B4FCFC constellation fin lines, flowing translucent ribbon tail) performing a smooth 9-frame swimming and arched leaping cycle (frames 1-3 glide, 4-6 arch upward leap, 7-9 dive smoothly back to frame 1). Side profile, crisp minimal lineweight, centered in each cell with 15% clean solid green margin on all sides.
  Negative Prompt: green tint on fish, blurred edges hitting border, cropped tail fin, magic circle, water pool background, grid lines, text, characters.
  ```

---

### Batch 4: Legendary (Domain เต็มรูปแบบ + หลุมดำแท้ / สัตว์ 2D เลื้อย / แยกเข็มนาฬิกา / Neo-Gothic Halo)

#### Step 11: `AbyssalShadow` (Legendary | 1/5000 | Order 11)
- **ไฟล์ที่มีใช้ได้:** `Out/PerpetualVoidViolet/` (`VoidSurgeAtlas`, `PlasmaFlow`, `RimCurrent`, `FlecksAtlas`, `StarGlint`), `Out/CommonPerpetualAnimeFlame/textures/ASSET_C02` (เปลวหมึกดำ)
- **ไฟล์ที่ต้องเจนใหม่ (เฉพาะของสำคัญ: หลุมดำแท้ 3 ชั้นแยกหมุน + 3x3 Abyssal Plume + Bio-Cyan Sparks):**
  1. **`06_blackhole_singularity.png` (1024x1024 ภาพหลุมดำแท้ 1):** Pitch-black Event Horizon Sphere + Gravitational Lensing Warped Halo รอบขอบ + Inner Photon Ring โทน `#0A0014` -> `#6C54B4` -> `#3CF0FF` (ไซแอนจาก `auras_Art/AbyssalShadow.png`) เจนบน **Chroma Green `#00FF00`** เพื่อรักษาหลุมดำสนิทตรงกลาง!
  2. **`07_blackhole_lensing_disk.png` (1024x1024 ภาพวงหมุนหลุมดำแท้ 2):** วงจานสะสมมวลสาร Relativistic Doppler Swirl โปร่งกลาง (หมุนแยกความเร็วและซ้อนสีกับ Event Horizon!) เจนบน Black Matte `#000000`
  3. **`01_core_abyssal_tendrils_3x3.png` (3x3 Flipbook):** หมอกและริ้วเงา Abyssal ที่มีแกนเงาดำ + รอยแยกเรืองแสง `#3CF0FF` บน **Chroma Green `#00FF00`**
  4. **`02_ground_abyssal_corona_3x3.png` (3x3 Flipbook):** วงแหวน Corona ใต้เท้าแบบ Prismatic-style แต่โทนร่องสมุทร (`#242454` + `#9C6CE4` + `#3CF0FF`), **Chroma Green `#00FF00`**
  *(หมายเหตุการจัดวาง: วาง Singularity สูงเหนือศีรษะเยื้องหลัง `y = 6.8, z = -4.2` ขนาด `5.5–6.5` เพื่อไม่ให้ตัดหรือบังหัวตัวละครเมื่อหมุนกล้อง!)*
- **Prompt (`06_blackhole_singularity.png`):**
  ```text
  2D stylized anime cosmic VFX asset, square 1024x1024 centered on completely flat solid chroma-key green #00FF00 background. A true gravitational-lensing black hole singularity (NOT a purple fire ring): a perfectly round pitch-black #04010A event horizon sphere at center, tightly wrapped by a razor-thin blinding white-cyan #3CF0FF and amethyst #9C6CE4 photon ring with subtle warped upper and lower gravitational-lensing light arcs bending over the black sphere. Smooth dark-to-luminous radial falloff, zero outer square clipping, 18% completely solid green safety margin around the entire outer edge.
  Negative Prompt: green spill inside black core, purple fire ring only, thick cartoon outlines, glow touching edge, cropped lensing arcs, stars on background, text, characters.
  ```

#### Step 12: `LotusNaga` (Legendary | 1/12000 | Order 12)
- **ไฟล์ที่มีใช้ได้:** `Out/PerpetualCrimsonRoseTriStar/textures/ASSET_T03_R2C2` (Wisps), `R3C3` (Motes), `Out/PerpetualVoidViolet/PlasmaFlow` (Pure Beam Trail), `TidalBloom/05` (กลีบดอกบัว)
- **ไฟล์ที่ต้องเจนใหม่ (3x3 Naga 2D เลื้อย + 3x3 Ground Corona หยก-บัว + Contemporary Halo + 3x3 Lotus/Gold Atlas):**
  1. **`06_naga_jade_slither_3x3.png` (3x3 Flipbook):** **พญานาค/มังกรวารี 2D สีเขียวมรกต `#24CC9C`** กำลังเลื้อยพริ้ว (9 เฟรมต่อเนื่อง) บน **Chroma Magenta `#FF00FF`** (ไม่ติดตายบน Trail!)
  2. **`02_ground_lotus_corona_3x3.png` (3x3 Flipbook):** วงคลื่นน้ำแบบ Corona ไหลวนสีหยก-ชมพูบัว-ทองอ่อน เปิดกลาง (ไม่ใช่ลวดลายวงเวทย์เชย!) บน Black Matte `#000000`
  3. **`07_naga_modern_halo.png` (1024x1024):** วงแหวนด้านหลัง **Contemporary Minimalist Neo-Gothic** เส้นบางเฉียบแรงบันดาลใจจากกลีบบัวเรขาคณิตร่วมสมัย (ไม่พุทธจ๋า/ไม่ไทยจ๋า ไม่หนา), บน Chroma Magenta `#FF00FF` หรือ Black Matte
  4. **`05_lotus_jade_atlas_3x3.png` (3x3 Static Atlas):** กลีบบัวชมพู `#FF54B4`, เกล็ดหยก `#54E4B4`, เหรียญแสงทอง `#FCFC9C`, หยดน้ำใส บน Chroma Magenta `#FF00FF`
- **Prompt (`06_naga_jade_slither_3x3.png`):**
  ```text
  2D stylized anime game VFX sprite sheet, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on completely flat solid chroma-key magenta #FF00FF background. A sleek crystalline emerald-jade water serpent naga (#24CC9C body, #54E4B4 luminous fins, cream-pearl #FCFCE4 underbelly, glowing cyan #84FCFC eyes) undulating in a continuous 9-frame graceful S-curve slither cycle (frame 9 loops seamlessly to frame 1). Clean contemporary minimalist lineweight, no heavy ornate temple armor, centered in each cell with 15% clean magenta padding on all sides.
  Negative Prompt: traditional heavy Thai temple ornaments, magenta fringe, glow touching edge, cropped tail, grid lines, background water, text, characters.
  ```
- **Prompt (`07_naga_modern_halo.png`):**
  ```text
  2D game VFX back-halo asset, square 1024x1024 centered on pure pitch black #000000 background. A contemporary minimalist neo-gothic floral-celestial halo ring: razor-thin refined concentric circle lines in jade-silver #84E4CC and pale lotus-pink #FFA8DC with sparse geometric pointed petal accents and delicate fine star ticks. Sleek modern luxury design, NOT traditional Buddhist halo, NOT thick clunky lines, wide open center, 18% pure black border margin.
  Negative Prompt: traditional Buddhist flame halo, heavy Thai lotus crown, thick lines, solid filled disc, glow touching edge, cropped spikes, text, characters.
  ```

#### Step 13: `SerpentOfTheVoid` (Legendary | 1/25000 | Order 13)
- **ไฟล์ที่มีใช้ได้:** `Out/PerpetualPrismaticFrost/textures/ASSET_P02_R1C1/R1C2` (Prismatic Flare & Sheen), `P03_R1C1/R1C2` (Prism Mist), `Out/PerpetualVoidViolet/VoidSurgeAtlas` (Void ink / lightning)
- **ไฟล์ที่ต้องเจนใหม่ (อ้างสีจาก `auras_Art/SerpentOfTheVoid.png` + แยกชิ้นนาฬิกามิติ + 2D Serpent 3x3):**
  1. **`06_void_serpent_3x3.png` (3x3 Flipbook):** **พญางูมิติ 2D เกล็ดพริสมาติกมุก-ม่วง-ฟ้า (`#E4CCFC` / `#B4CCFC`)** ล้อมด้วยริ้วเงาดำ Void-Touched เคลื่อนไหวเลื้อยพริ้ว 9 เฟรม บน **Chroma Green `#00FF00`**
  2. **`02_ground_prismatic_void_corona_3x3.png` (3x3 Flipbook):** วง Corona พื้นแบบ Prismatic-base ผสานรอยเงาดำ Void-Touched + ประกายไซแอน `#40F0FF`, Chroma Green `#00FF00`
  3. **ชุดนาฬิกามิติแบบแยกชิ้นหมุนอิสระ (ตามฟีดแบ็กเข็มนาฬิกา + ขอบบอกเวลา!):**
     - **`07_chronos_dial_ring.png` (1024x1024):** เฉพาะขอบวงกลม + ขีดบอกเวลาเรขาคณิตมินิมอลเส้นบาง (ไม่มีเข็ม! ตรงกลางโปร่ง)
     - **`08_chronos_hand_hour.png` (512x512):** เฉพาะ **เข็มสั้น 1 เส้น** เส้นบางดีไซน์ Neo-Gothic Minimalist ตั้งตรงขึ้นทิศ 12 นาฬิกา จุดโคนเข็มอยู่ที่กึ่งกลางภาพ (`anchor: [0.5, 0.5]`) หรือท้ายเข็ม (`anchor: [0.5, 0.85]`) เพื่อให้หมุนรอบจุดศูนย์กลางนาฬิกาได้เป๊ะ!
     - **`09_chronos_hand_minute.png` (512x512):** เฉพาะ **เข็มยาว 1 เส้น** เรียวยาวกว่าเข็มสั้น ตั้งจุดหมุนตรงตำแหน่งเดียวกัน!
- **Prompt (`07_chronos_dial_ring.png`, `08_chronos_hand_hour.png`, `09_chronos_hand_minute.png`):**
  ```text
  [Dial Ring] 2D game VFX asset, square 1024x1024 centered on pure pitch black #000000 background. ONLY the outer circular astronomical dial ring and ultra-thin minimalist tick marks (12 fine geometric ticks, hairline concentric rings, subtle prismatic lavender #E4CCFC and cyan #B4CCFC luminescence). Completely empty center, NO clock hands, NO pointers. Contemporary neo-gothic minimalist style, ultra-fine lineweight, 18% pure black safety border.
  Negative Prompt: clock hands, hour hand, minute hand, arrows, center pivot pin, thick lines, Roman numerals clutter, glow touching edge, cropped edge, text.

  [Hour Hand & Minute Hand - separate 512x512 PNGs on #00FF00] 2D game VFX asset, square 512x512 on flat solid chroma-key green #00FF00 background. A SINGLE upright minimalist neo-gothic astrolabe/clock hand pointing straight up toward 12 o'clock, razor-thin sleek silhouette in iridescent pearl-white #E4CCFC with dark-violet #241C48 hairline edge and tiny cyan #40F0FF gem slit. Centered horizontally at X=256 with the circular hinge ring sitting precisely at the center pivot (256, 256) so it rotates cleanly around (0.5, 0.5). Only ONE hand per image, generous 18% green margin on all edges.
  Negative Prompt: clock dial, circle border, tick marks, second hand, two hands in one image, green spill, thick bulky arrow, glow touching edge.
  ```

---

### Batch 5: Mythic (ขั้นสุดของเกม — จัดเต็มสมกับความหายาก 1/50,000 และ 1/150,000)

#### Step 14: `DragonEmperor` (Mythic | 1/50,000 | Order 14)
- **ไฟล์ที่มีใช้ได้:** `DragonEmperor/solar_fire_4x4.png`, `GoldenScale.png`, `SilverWake.png`, `StarWhite.png`, `Out/CommonPerpetualAnimeFlame/textures/ASSET_C01/C02`
- **ไฟล์ที่ต้องลบ:** `FineRim.png` (จาก `art`), ถอด `ArcaneDialLavender.png` / `OctagonalRoseSeal.png` (วงเวทย์เชย + สีเพี้ยน) และไม่ใช้ `dragon_spirit.png`/`dragon_pearl.png` (จาก `art`)
- **ไฟล์ที่ต้องเจนใหม่ (อ้างสีจาก `auras_Art/DragonEmperor.png`: ทองสว่าง `#FCCC6C` + เงาบรอนซ์เข้ม `#3C240C` ไม่มีเขียวหยกส่วนเกิน!):**
  1. **`06_golden_dragon_coil_3x3.png` (3x3 Flipbook):** **มังกรทองจักรพรรดิ 2D** กำลังเลื้อยโอบวนอย่างสง่างาม (9 เฟรมต่อเนื่อง) สีทองคำสว่าง `#FCE49C` ตัดเงาบรอนซ์เข้ม `#3C240C` บน **Chroma Green `#00FF00`** (แทน `dragon_spirit` จาก `art` และขับเคลื่อนเป็น 2D แท้ที่เลื้อยรอบตัว!)
  2. **`02_ground_imperial_corona_3x3.png` (3x3 Flipbook):** วง Corona เพลิงทองคำจักรพรรดิ + เมฆมงคลแบบ Fluid Prismatic Corona เปิดกลาง (ไม่มีวงเวทย์เชย!) บน **Chroma Green `#00FF00`**
  3. **`07_imperial_gothic_sun_halo.png` (1024x1024):** วงแหวนด้านหลัง `follow: "character"` แนว Contemporary Imperial Halo เส้นบางคม เฉดทอง-ขาว (ไม่มีลายไทย/พุทธหนาเทอะทะ) แยกชิ้นจากลูกแก้วสุริยะ!
  4. **`08_sun_pearl_vfx.png` (512x512):** ลูกแก้วมังกรสุริยะ VFX ใหม่ (แกนขาวทองเรือง `#FCFCCC` -> `#FCCC6C`) บน Black Matte `#000000`
  5. **`03_golden_silk_beam.png` (1024x256):** Seamless Beam Strip ผ้าไหม/เปลวทองสุริยะ + เกล็ดทอง, Black Matte `#000000`
- **Prompt (`06_golden_dragon_coil_3x3.png`):**
  ```text
  2D stylized anime game VFX sprite sheet, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on completely flat solid chroma-key green #00FF00 background. A majestic sovereign golden Eastern water dragon (#FCE49C radiant gold scales, #FCFCCC bright white-gold dorsal crest, #3C240C deep burnished bronze shadow contrast, flowing translucent golden whiskers) in a smooth 9-frame sinuous coiling and slithering flight cycle (frame 9 loops back to frame 1). Refined modern anime VFX rendering, NOT bulky 3D, centered inside each cell with 15% solid green safety padding.
  Negative Prompt: green spill, glowing halo touching cell edges, cropped dragon tail or horns, magic circle, clouds touching border, grid lines, text, characters.
  ```

#### Step 15: `CelestialLeviathan` (Mythic | 1/150,000 | Order 15 — **สูงสุดของเกม!**)
- **ไฟล์ที่มีใช้ได้:** `Out/PerpetualPrismaticFrost/textures/ASSET_P02_R1C1/R1C2` (Prismatic Flare & Sheen), `P02_R2C1/R2C2` (Prismatic Beams), `P03_R1C1/R1C2` (Prism Mist), `Out/PerpetualCrimsonRoseTriStar/textures/ASSET_T02_R1C1/R2C1/R2C2` (ปรับสีเป็น Sapphire/Violet/Gold), `Out/PerpetualVoidViolet/VoidSurgeAtlas` (เพื่อเพิ่มมิติดำ VoidTouched +0.05!)
- **ไฟล์ที่ต้องเจนใหม่ (อ้างสีจาก `auras_Art/CelestialLeviathan.png`: น้ำเงินซัฟไฟร์ `#1854D4` + คริสตัลพริสมาติกพาสเทล `#B4E4FC` / `#E4CCFC` / `#FFE8C8` + ทองดาว `#FFE396`):**
  1. **`06_leviathan_breach_3x3.png` (3x3 Flipbook):** **วาฬดาราศาสตร์ Celestial Leviathan 2D** ลำตัวน้ำเงินซัฟไฟร์เข้มประดับเส้นกลุ่มดาวทองคำ พร้อมครีบคริสตัลสีรุ้งพาสเทล กำลังแหวกว่ายและกระโดดโค้งข้ามผิวน้ำ 9 เฟรม บน **Chroma Green `#00FF00`**
  2. **`02_ground_celestial_prismatic_corona_3x3.png` (3x3 Flipbook):** วง Corona พริสมาติกอวกาศ 3 สี (น้ำเงินลึก `#1854D4` -> พาสเทลคริสตัล `#E4CCFC` -> ประกายทองดาว `#FFE396`) แบบ Prismatic Base เปิดกลาง (ไม่มีวงเวทย์เชย!) บน **Chroma Green `#00FF00`**
  3. **`01_core_aurora_nebula_3x3.png` (3x3 Flipbook):** เนบิวลาออโรร่าหมุนวนสีพริสมาติกซัฟไฟร์-ไวโอเล็ต-ทองอ่อน (สำหรับ Tri-Star และ Core) บน Black Matte `#000000`
  4. **ชุด Back Astrolabe Halo แบบแยกชิ้นหมุนอิสระ (`follow: "character"`):**
     - **`07_astral_gothic_halo_ring.png` (1024x1024):** วงแหวน Neo-Gothic Celestial เส้นบางคมร่วมสมัย (ประดับเส้นกลุ่มดาว + มุมคริสตัลบาง, ไม่มีเข็ม) บน Black Matte `#000000`
     - **`08_astral_clock_hand_a.png` & `09_astral_clock_hand_b.png` (512x512 x2):** เข็มดาราศาสตร์ 2 เข็มแยกไฟล์ Pivot ที่จุดศูนย์กลาง `(0.5, 0.5)` เพื่อหมุนตัดกันหน้าวงแหวนดาราศาสตร์อย่างอลังการ
  5. **`05_celestial_crystals_3x3.png` (3x3 Static Atlas):** คริสตัลสีรุ้งพาสเทล, กลุ่มดาวทองคำ, หยดน้ำอวกาศ, ประกายดาว 4/8 แฉก บน **Chroma Green `#00FF00`**
- **Prompt (`06_leviathan_breach_3x3.png`):**
  ```text
  2D stylized anime cosmic VFX sprite sheet, square 1024x1024, exact invisible 3x3 grid (9 equal cells) on completely flat solid chroma-key green #00FF00 background. The Celestial Leviathan: a majestic deep sapphire-cobalt #1854D4 astral whale with glowing golden constellation lines along its body and translucent iridescent prismatic-crystal #B4E4FC #E4CCFC #FFE8C8 fins and tail, performing a 9-frame fluid swimming and graceful breaching leap arc cycle (frame 9 flows seamlessly into frame 1). Clean refined contemporary lineweight, centered in each cell with 15% solid green safety margin on all sides.
  Negative Prompt: green spill, glow touching border, cropped whale tail or fins, water backdrop, grid lines, thick cartoon lines, text, characters.
  ```

---

## 5. ขั้นตอนการปรับแต่ง Prompt ร่วมกับผู้ใช้ (ก่อนเริ่มเจน/แก้จริง)

1. ตรวจดูสเต็ปของออร่าทั้ง 15 ตัว (ข้อ 4) ว่าจำนวนไฟล์ที่ต้องเจนใหม่ (3x3 Flipbooks / Separated Clock Hands / Back Halos / 2D Creatures / Real Black Hole) ตรงใจคุณหรือยัง
2. ยืนยันคู่สีที่สกัดจาก `assets/art/auras/` และ `auras_Art/` (ข้อ 2) โดยเฉพาะออร่าที่สีในภาพไอเทมต่างจาก `Auras.luau` เดิม เช่น:
   - `MoonlitRipple`: มีสีทองนวลของดวงจันทร์เพิ่มจากสีเงิน-คราม
   - `AbyssalShadow`: มีแสงรอยแยกไซแอน `#3CF0FF` ตัดบนม่วง-ดำ
   - `SerpentOfTheVoid`: เป็นเกล็ดพริสมาติกมุก-ม่วง-ฟ้า + ริ้วเงามืด Void-Touched (ไม่ใช่แค่ชมพู+ฟ้าล้วน)
   - `DragonEmperor`: เป็นทอง-บรอนซ์ดำบริสุทธิ์ ไม่มีสีเขียวหยกส่วนเกิน
   - `CelestialLeviathan`: เป็นซัฟไฟร์ลึก + คริสตัลพริสมาติกพาสเทล + ทองกลุ่มดาว
3. เมื่อคุณอนุมัติ Prompt/แนวทางชุดนี้แล้ว เราจึงจะเริ่ม Phase การเจนและประมวลผลภาพ PNG -> ตรวจขอบไม่ตัด/ไม่เหลือพื้นหลัง -> และค่อยประกอบเข้า `docs/imprement.md` ทีละสเต็ป!
