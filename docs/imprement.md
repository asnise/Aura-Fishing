# Aura VFX Upgrade Implementation Plan (`imprement.md`)

> **สถานะเอกสาร:** ปรับปรุงรอบที่ 2 ตามแนวทางศิลปะและ Prompt จากผู้ใช้ — แยกสเปก Prompt และการเตรียมภาพไว้ที่ [docs/aura_vfx_prompts.md](aura_vfx_prompts.md) (ยังไม่ลงมือแก้ไขไฟล์จริงจนกว่าผู้ใช้จะยืนยันทั้ง Prompt และแผนงาน)

---

## 1. ข้อกำหนดหลักและขอบเขตความปลอดภัย (Hard Constraints)

1. **ห้ามใช้ไฟล์ภาพจาก `assets/art/` เด็ดขาด (0% File Overlap):**
   - ห้ามคัดลอก ดัดแปลง หรืออ้างอิงไฟล์ภาพจาก `assets/art/` มาใส่ใน `assets/vfx/aura/`
   - **ใช้ภาพใน `assets/art/auras/` และ `auras_Art/` เพื่อ "อ้างอิงโทนสีและธีม (Color Reference)" เท่านั้น**
   - ต้องถอดและลบไฟล์ที่ตรวจพบว่ามาจาก `assets/art/` ออกจาก `assets/vfx/aura/` ทั้งหมด พร้อมตรวจ Hash + Perceptual Similarity หลังจบงาน
2. **ลบ `preview.html` ที่ค้างอยู่:**
   - ลบ `assets/vfx/aura/*/preview.html` ทั้ง 15 ไฟล์ (ที่ชี้ไปยัง `../preview.html` และ `../aura-preview.js` ซึ่งถูกลบไปแล้ว)
   - รายการเพิ่มเติมรอยืนยัน: `assets/vfx/aura/sample/dark-arcane-preview.html` และ `assets/vfx/Out/PerpetualPrismaticFrost/preview.html`
   - อัปเดต `README.md` และ `prompt_layer_*.md` เพื่อถอดลิงก์ตาย
3. **ตรงตามข้อมูลไอเทมและสเกลตาม Rarity (Rarity-Proportional Spectacle):**
   - สี ธีม และ Mutation Synergy อ้างอิงร่วมกันระหว่าง `src/shared/Config/Auras.luau`, `Rarities.luau`, `Mutations.luau` และ Palette จริงจาก Aura Item Images
   - **Common / Uncommon:** ขนาดกะทัดรัด เรียบง่าย สบายตา ไม่เล่นใหญ่
   - **Rare / Epic / Legendary / Mythic:** ยกระดับความอลังการตามสัดส่วนความหายาก จนถึงระดับสูงสุดใน `DragonEmperor` (`1/50,000`) และ `CelestialLeviathan` (`1/150,000`)
4. **ข้อกำหนดงานศิลปะและเทคนิคใหม่ (อัปเดตตามความต้องการผู้ใช้):**
   - **Flipbook ขั้นต่ำ 3x3 (9 เฟรม):** เปลี่ยนจาก 2x2 (4 เฟรม) เป็น 3x3 ขึ้นไป (หรือ 4x4 เดิม) โดยแพ็กไฟล์สุดท้ายให้ `<= 1024x1024` สำหรับ `Project.luau`
   - **Negative Prompt & Safe Border:** ทุกภาพต้องกันขอบปลอดภัย 12–15% ไม่ให้ Glow/แสง/ละออง/เบลอชนขอบ Cell จนโดนตัดเป็นกรอบสี่เหลี่ยมในเกม
   - **Chroma-Key Extraction สำหรับงานขอบดำ/มืด:** งานแสงใช้ Black Matte `#000000` ส่วนงานที่มีขอบดำ หลุมดำ หรือสัตว์ 2D เจนบนพื้นหลัง Chroma Solid (`#00FF00` / `#FF00FF`) แล้วตัดเป็น RGBA PNG โดยเก็บรายละเอียดและขอบดำครบถ้วน
   - **เลิกใช้วงเวทย์หมุนใต้เท้า (No Ground Magic Circles):** เปลี่ยนฐานพื้นทุกออร่ามาใช้ **Prismatic-Style Ground Corona** (Light Pool + Fluid Vortex/Ripple + Corona Beam Ribbons ตามสไตล์สีของแต่ละออร่า ไม่ใช่ทำเป็นน้ำแข็งทั้งหมด)
   - **Back Halo สไตล์ Neo-Gothic / Contemporary Minimalist:** วงแหวนด้านหลัง (`follow: "character"`) ใช้เส้นบางคม มินิมอลร่วมสมัย มีดีเทล (ไม่หนาเทอะทะ, ไม่โล่งเกินไป, ไม่ใช่ลายพุทธจ๋าหรือไทยจ๋า)
   - **แยกชิ้นส่วนหมุนอิสระ + Pivot ถูกต้อง:** วงบอกเวลา/หน้าปัด และเข็ม 2 เส้น (เข็มสั้น/เข็มยาว) ต้องแยกเป็นไฟล์คนละใบ ตั้ง `anchor` ที่จุดหมุน เพื่อหมุนแยกความเร็วกันได้จริง
   - **สัตว์ 2D เคลื่อนไหวแยกจาก Trail:** ปลาคาร์ป, มังกร, พญานาค, งูมิติ, วาฬ Leviathan ทำเป็น **Sprite Flipbook 3x3** ให้ว่าย/กระโดดข้ามคลื่น/เลื้อยผ่าน Keyframe (`position.x/y/z`, `rotation`) โดยมี Beam เป็นสายน้ำ/พลังงานตามหลัง ไม่แปะตัวสัตว์ตายบนเทรล
   - **หลุมดำแท้ + ตำแหน่งปลอดภัยต่อมุมกล้อง:** ใช้ภาพหลุมดำจริง (Event Horizon + Photon Ring + Gravitational Lensing) และจัดวางความสูง/ระยะหลัง (`y >= 6.8, z <= -4.2` หรือสเกลเหมาะสม) เพื่อไม่ให้ตัด/บังศีรษะตัวละครเมื่อหมุนกล้อง
5. **ข้อจำกัด Roblox Game Renderer (`AuraProjectRenderer.luau` + `Project.luau`):**
   - PNG กว้างและสูง `<= 1024 px`, อนุภาคพร้อมกันต่อออร่า `<= 128` (`<= 64` ต่อ Emitter), เลเยอร์ `<= 96`
   - เคลื่อนไหวเฉพาะ Property ที่เกมเรนเดอร์: `position.x/y/z`, `size.w/h`, `rotation`, `opacity`
   - Emitter ต่อเนื่องต้องตั้ง `prewarm: true, burst: 0`

---

## 2. สรุปผลการวิเคราะห์จาก `assets/vfx/Out/`

1. **`CommonPerpetualAnimeFlame` (6s | 6 Textured Layers | ~22 Particles | 5.6 st | 0 Ribbons):**
   - ต้นแบบความกระชับสำหรับ **Common/Uncommon** ใช้ Dual-pass Dark Ink (`normal`) + Bright Core (`add`) ตัดขอบคมชัดบนพื้นสว่าง
2. **`PerpetualPrismaticFrost` (6s | 19 Textured Layers | ~66 Particles | 11.8 st | 2 Ground Beams):**
   - ต้นแบบ **Prismatic Ground Corona & Multi-Zone Composition** (Light Pool + Swirling Vortex + Offset Ripples + Seamless Flowing Ground Beams + Pre-shaded RGBA Flares + แยกไฟล์ไม่เกิน 1024px)
3. **`PerpetualVoidViolet` (9s | 25 Textured Layers | ~95 Particles | 25.5 st | 9 Beams):**
   - ต้นแบบ **3D Multi-Plane Accretion Disks + Inward Radial Physics** (แต่ต้องแก้ปัญหา 2 จุดตามฟีดแบ็ก: ทำภาพหลุมดำแท้แทนวงไฟม่วง และปรับตำแหน่ง/ขนาดไม่ให้ตัดหัวตัวละครตอนหมุนกล้อง)
4. **`PerpetualCrimsonRoseTriStar` (6s | 36 Textured Layers | ~33 Particles | 14.0 st | 1,588 Keys):**
   - ต้นแบบ **`follow: "character"` Celestial Tri-Star Formation** และ Orbiting Satellites (แต่ในงานจริงจะถอดวงเวทย์พื้นแบบเก่าออกแล้วแทนด้วย Ground Corona)

---

## 3. ตารางสรุปแผนปรับปรุงครบทั้ง 15 ออร่า

| Order | Aura ID | Rarity (Chance) | สีอ้างอิงหลัก (Item Art + Config) | รูปแบบพื้น (ไม่ใช้วงเวทย์เชย) | เอกลักษณ์หลัก & ส่วนเคลื่อนไหวแยก | งบประมาณเป้าหมาย |
|---|---|---|---|---|---|---|
| 1 | `SparklingDew` | Common (1/10) | ฟ้าคริสตัล `#54B4E4` – `#E4FCFC` | Calm Droplet Ripple 3x3 + Soft Pool (3.6 st) | ไอน้ำหยดน้ำค้าง 3x3 + ละอองฟองใส (0 Ribbon) | 6 Layers / ~18 Particles |
| 2 | `TidalBloom` | Common (1/15) | มิ้นต์ `#3CB4B4` – `#CCFCFC` + กลีบบัวอ่อน | Seafoam Ripple + Light Pool (4.2 st) *(ลบ `fx_ring` + ลดสเกล)* | ไอน้ำซีโฟม 3x3 สะอาด + กลีบบัว/ฟองลอย (0 Ribbon) | 7 Layers / ~22 Particles |
| 3 | `KelpWhisper` | Uncommon (1/40) | เขียวสาหร่าย `#3CB484` – `#B4FCCC` | Underwater Caustic 3x3 + Pool (5.2 st) | ริ้วสาหร่าย Chroma-key 3x3 แกว่งตามน้ำ + 1 Ribbon บาง | 8 Layers / ~26 Particles |
| 4 | `CoralHeart` | Uncommon (1/60) | ชมพูปะการัง `#E46C84` – `#FCCCCC` | Heartbeat Pulse Ripple + Pool (5.6 st) | ชีพจรเต้นหายใจ 2 จังหวะ + โพลิป + 1 Ribbon อุ่น | 9 Layers / ~28 Particles |
| 5 | `NeonWave` | Rare (1/100) | นีออนไซแอน `#3CB4FC` – `#B4FCFC` + โคบอลต์ | Neon Corona Beam + Wave Crest 3x3 (7.2 st) | คลื่นม้วน Chroma-key 3x3 + 2 Tide Beams + แพลงก์ตอน | 12 Layers / ~40 Particles |
| 6 | `MoonlitRipple` | Rare (1/250) | คราม `#546CB4` – `#B4B4FC` + ทองจันทร์ `#FCE4B4` | Lunar Corona Rim *(แทน `fx_ring`)* + Concentric Ripples (7.2 st) | Moonbeam Core (เปิดใช้จริง) + Neo-Gothic Crescent Halo บางหลังตัว | 12 Layers / ~38 Particles |
| 7 | `StormCurrent` | Rare (1/400) | ฟ้าพายุ `#549CE4` + สายฟ้าทอง `#FFDC5A` | Swirling Storm Vortex + Ground Beam (8.0 st) | สายฟ้าทอง 3x3 แตกแขนง + 2 Storm Beams หมุนเร็ว | 13 Layers / ~46 Particles |
| 8 | `SolarFlare` | Epic (1/750) | ส้มอำพัน `#FC9C54` + ทองสุริยะ `#FCE484` | Solar Fluid Corona 3x3 + 2 Beams (10.2 st) | Dual-pass Fire + Anamorphic Solar Flare + Minimalist Sun Halo หลังตัว | 17 Layers / ~60 Particles |
| 9 | `FrostPearl` | Epic (1/1500) | ฟ้ามุก `#849CE4` – `#E4FCFC` + รุ้ง `#FCE4FC` | **Prismatic Frost Corona Base** (`ASSET_P01/P02/P03`) (11.2 st) | แกนไข่มุกมินิมอล + 3x3 Pearl Mist + Prismatic Flare + เกล็ดหิมะคู่ | 19 Layers / ~66 Particles |
| 10 | `NebulaKoi` | Epic (1/3000) | ลาเวนเดอร์ `#846CCC` – `#E4B4FC` + พีช `#FCE4E4` | Starlight Pond + Pure Water Corona Beam (11.5 st) *(ลบ `fx_ring`)* | **2D Koi 3x3 คู่กระโดดข้ามคลื่นรอบตัว** + Pure Beam Trails + Starlight | 18 Layers / ~64 Particles |
| 11 | `AbyssalShadow` | Legendary (1/5000) | กรมท่า-ดำ `#242454` + ม่วง `#9C6CE4` + **ไซแอน `#3CF0FF`** | Abyssal Ink + Electric Violet-Cyan Ground Corona (15.5 st) | **หลุมดำแท้ (Event Horizon + Lensing)** วางสูง/หลังไม่ตัดหัว + Inward Void Particles | 24 Layers / ~84 Particles |
| 12 | `LotusNaga` | Legendary (1/12000) | หยก `#0C9C6C` – `#54E4B4` + **บัวชมพู `#FF54B4`** + ทอง | Jade-Lotus Fluid Corona + Dual Beams (16.0 st) | **2D นาคหยก 3x3 เลื้อยรอบตัว** + Pure Jade/Pink Trails + Neo-Gothic Floral Halo บาง | 26 Layers / ~88 Particles |
| 13 | `SerpentOfTheVoid` | Legendary (1/25000) | เกล็ดพริสมาติก `#E4CCFC`/`#B4CCFC` + **เงามืด `#241C48`** + `#40F0FF` | Prismatic-Void Corona + Chromatic Ribbons (17.5 st) | **2D งูมิติ 3x3 เลื้อย** + **นาฬิกามิติแยกหน้าปัด + เข็มสั้น/เข็มยาว Pivot แยกหมุน** | 28 Layers / ~96 Particles |
| 14 | `DragonEmperor` | Mythic (1/50000) | ทองจักรพรรดิ `#FCCC6C` – `#FCFCCC` + **เงาบรอนซ์ `#3C240C`** | Imperial Solar Fluid Corona + Twin Beams (19.5 st) | **2D มังกรทอง 3x3 เลื้อยโอบ** + Modern Sun Halo หลังตัว + Sun Pearl + 9.2s Climax Pillars | 36 Layers / ~105 Particles |
| 15 | `CelestialLeviathan` | Mythic (1/150000) | ซัฟไฟร์ `#1854D4` + **คริสตัลพริสมาติก** + ทองดาว `#FFE396` | **Grand Prismatic Celestial Corona** 3 ชั้น + 6 Multi-Plane Aurora Beams (23.0 st) | **2D Leviathan 3x3 ว่ายกระโดด** + **Tri-Star + Modern Gothic Astrolabe (แยกหน้าปัด + 2 เข็ม Pivot แยก)** | 44 Layers / ~118 Particles |

---

## 4. ลำดับการลงมือทำ (Execution Phases — ทำหลังยืนยัน Prompt แล้ว)

### Phase 1: เก็บกวาดไฟล์เก่าและถอดภาพจาก `assets/art/`
- [x] ลบ `assets/vfx/aura/*/preview.html` ทั้ง 15 ไฟล์ และ `assets/vfx/Out/PerpetualPrismaticFrost/preview.html` (คง `sample/dark-arcane-preview.html` ไว้เป็นตัวอย่างเดี่ยว)
- [x] ลบ `fx_ring.png` (+ `export/fx_ring.png`) ใน `TidalBloom`, `MoonlitRipple`, `NebulaKoi` และลบ `FineRim.png` / `ArcaneDialLavender.png` / `OctagonalRoseSeal.png` ใน `DragonEmperor`
- [x] ลบเท็กซ์เจอร์ `01_core_tidal_mist_4x4.png` และ `03_orbital_koi_swim_strip.png` ที่ซ้อนพื้น/ตัวปลาบนเส้นเทรล

### Phase 2: เจนและประมวลผลไฟล์ภาพตาม [docs/aura_vfx_prompts.md](aura_vfx_prompts.md) และ [docs/PROMPTS_COPY.md](PROMPTS_COPY.md)
- [x] ประมวลผลไฟล์ดิบ 48 ชุดจาก `assets/vfx/raw/` เป็น `assets/vfx/transparent/` (48 ไฟล์หลัก + 60 ไฟล์ตัดแยก = 108 ไฟล์ RGBA โปร่งใส):
  - ตัดพื้นหลัง `#000000`, Chroma Green `#00FF00` และ Chroma Magenta `#FF00FF` พร้อม Despill และ Bicubic Premultiplied Resize
  - ซ่อม `MoonlitRipple/textures/04_moonlit_diamond_glints_4x4.png` ให้ขอบแสงเฟดนุ่มเป็น RGBA ไม่มีวงกลมตัดขอบ
  - ตรวจสอบทุกไฟล์ใน 15 ออร่า: `width, height <= 1024`, ขอบ Cell 3x3 มี `alpha = 0`, Pivot รูเข็มนาฬิกา (`34, 35, 45, 46`) อยู่ที่กึ่งกลาง `(512, 512)` = `(0.5, 0.5)`

### Phase 3: ประกอบและปรับแก้ `project.json` ทั้ง 15 ออร่า
- [x] สร้าง/อัปเกรด `project.json` ครบทั้ง 15 ออร่าตามสเกล Rarity (`SparklingDew` 16 อนุภาค ไล่ระดับถึง `CelestialLeviathan` 100 อนุภาค)
- [x] ตั้งค่า `follow: "character"` สำหรับ Back Halos / Clock / Astrolabe / Tri-Star / Singularity (`AbyssalShadow` วางที่ `y=7.6, z=-4.8` ขนาด `[6.4, 6.4]` ไม่ตัดศีรษะ)
- [x] ตั้งค่าเส้นทางกระโดด/เลื้อยของ 2D Creatures (3x3 Flipbook) และเชื่อมต่อ Pure Beam Trails แยกอิสระ
- [x] ตั้งค่าแยก Track การหมุนของหน้าปัดและเข็มนาฬิกา 2 เส้นที่มี Pivot อิสระใน `SerpentOfTheVoid` และ `CelestialLeviathan`

### Phase 4: ส่งออกและตรวจสอบอัตโนมัติ (Verification)
- [x] รัน `node tools/particle-editor/scripts/project.mjs validate assets/vfx/aura/<Aura>/project.json` ครบ 15 ออร่า (`missing: []`)
- [x] รัน `python -I tools/particle-editor/scripts/luma_export.py assets/vfx/aura/<Aura>/project.json` ครบ 15 ออร่า (27 `_beam.png` หมุน 90 องศา)
- [x] ตรวจอัตโนมัติ: 0% MD5 Overlap กับ `assets/art/`, 0 `preview.html` ค้าง, ทุกโปรเจกต์ `estParticles <= 128`, `layers <= 96`, `width/height <= 1024`
- [x] อัปเดตบันทึกงานใน `docs/TASKS.md` (ส่วน `src/shared/Config/Auras.luau` และ `files.ts` คงเดิม รอนำเข้า Roblox Studio)
