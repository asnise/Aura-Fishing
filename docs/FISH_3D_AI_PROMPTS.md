# Aura Fishing — Fish 3D AI Prompts & Reference Image Guide

คู่มือคัดรายการปลาทั้งหมดสำหรับส่งเข้า **3D AI (Image-to-3D)** เช่น **Meshy, Tripo3D, Rodin (Hyper3D), Hunyuan3D** พร้อม Prompt แบบคัดลอกได้ทันทีและ Path รูปภาพอ้างอิงทุกตัว

> ถ้าต้องการหน้าเว็บเปิดดูรูปตัวอย่างคู่กับปุ่ม **Copy Prompt / Copy Path** แบบคลิกเดียว แนะนำเปิดไฟล์ [FISH_3D_AI_PROMPTS.html](file:///d:/Roblox%20Project/Aura%20Fishing/docs/FISH_3D_AI_PROMPTS.html) ในเบราว์เซอร์

---

## สรุปการคัดรายการจาก `assets/art/fish/`

- **ผ่านการคัด (ใช้สร้างโมเดลปลาจริง):** **30 ชนิด** ตรงตาม `src/shared/Config/Fish.luau` ครบ 100%
  - **Shallow (0–50m):** 9 ชนิด
  - **Mid (51–200m):** 8 ชนิด
  - **Deep & Abyssal (201–1000m):** 13 ชนิด
- **คัดออก (7 ไฟล์ใน `assets/art/fish/` ที่ไม่ใช่ตัวปลา):**
  - `MysteryFish.png` — เงาปลาสีเทาสำหรับ UI ยังไม่ค้นพบ
  - `deco_bubbles.png`, `deco_seaweed.png` — ของตกแต่ง UI
  - `mut_glowing.png`, `mut_golden.png`, `mut_sunforged.png`, `mut_voidtouched.png` — เหรียญไอคอน Mutation
- **หมายเหตุเพิ่มเติม:**
  - `NagaHatchling` มีรูปอ้างอิง **2 เวอร์ชัน** (ภาพเดิมใน `assets/art/fish/NagaHatchling.png` และภาพพาสเทลหงอนลายไทยรุ่นใหม่ใน `assets/upload/2026-11-28_naga_hatchling/NagaHatchling.png`) เลือกใช้ได้ตามเวอร์ชันที่ต้องการ
  - `BossNaga` (บอสอีเวนต์ ไม่อยู่ใน `Config/Fish.luau`) มีชีต 4 มุมพร้อมใช้อยู่แล้วที่ [Boss_Naga_turnaround.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/models/BossNaga/Boss_Naga_turnaround.png)

---

## การตั้งค่าแนะนำใน 3D AI (Meshy / Tripo / Rodin / Hunyuan3D)

- **Workflow:** เลือกโหมด **Image-to-3D** แล้วอัปโหลดไฟล์ PNG ของปลาตัวนั้น + วาง Prompt ด้านล่าง
- **Symmetry:**
  - เปิด **Symmetry = ON** สำหรับปลามาตรฐาน 24 ชนิด, ปู (`ArmoredCrab`), หอย (`PearlClam`), กระเบน (`SilverRay`, `FrostRay`), แมงกะพรุน (`MoonJelly`, `LanternJellyfish`), หมึก (`InkletSquid`)
  - ปิด **Symmetry = OFF** สำหรับตัวที่ขดเป็น S-curve หรือหอยขดไม่สมมาตร (`NagaHatchling`, `AbyssLeviathan`, `PearlNautilus`, `GlowEel`, `StarlightEel`, `CoralSeahorse`)
- **Topology / Polycount:** Low-Poly / Stylized Quad-Tri, เป้าหมาย **1,500–4,000 Triangles** สำหรับ Roblox `MeshPart` (Watertight Manifold ไม่มีครีบบางเป็นแผ่นกระดาษ 0-thickness)
- **Material / Texture:** Stylized Matte Hand-Painted (Roughness ~0.65–0.85, ปิดเส้นขอบดำ 2D, ไม่มีเงาพื้น)
- **Format ส่งออก:** `.glb` หรือ `.fbx` (แล้วค่อยตรวจขนาด/ทิศหัว `+Z`/`-Z` และจัด Pivot ที่กลางตัวใน Blender/Roblox)

### Universal Negative Prompt (วางในช่อง Negative ถ้ามี)

```text
flat 2D relief, coin-like extrusion, paper-thin 0-thickness fins, detached floating bubbles, floating smoke blobs, baked black 2D cel outline, photorealistic wet scales, high-frequency noise, base, stand, pedestal, turntable plinth, cast ground shadow, water surface, splash effects, text, watermark, labels
```

---

## หมวด 1: Shallow Water (0–50m) — 9 ชนิด

### 1. Pebble Minnow (`PebbleMinnow`) — Common (0–40m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\PebbleMinnow.png`
- **Path (Relative):** [assets/art/fish/PebbleMinnow.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/PebbleMinnow.png)
- **Symmetry:** ON (หันซ้ายในรูป)
```text
Stylized low-poly 3D game model of Pebble Minnow based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), sleek compact grey-blue minnow with rounded pebble speckles along both sides of the upper back, pale cream belly, cute dark eyes on both sides, chunky rounded dorsal, paired pectoral, pelvic, and forked tail fins, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3000 triangles, horizontal neutral swimming pose, no background or stand.
```

### 2. Bubble Carp (`BubbleCarp`) — Common (0–50m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\BubbleCarp.png`
- **Path (Relative):** [assets/art/fish/BubbleCarp.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/BubbleCarp.png)
- **Symmetry:** ON | **ข้อควรระวัง 3D AI:** ภาพ 2D มีฟองน้ำสีฟ้าลอยหน้าปาก ให้คงคำสั่งไม่สร้างฟองน้ำลอยกลางอากาศ
```text
Stylized low-poly 3D game model of Bubble Carp based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), chubby round orange-cream carp with warm orange scalloped scale pattern on both sides, cream belly, two tiny symmetrical mouth barbels, chunky rounded fins and wide tail, eyes on both sides, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, horizontal swimming pose, strictly ignore and omit the floating blue bubbles near the mouth, no detached floating spheres, no background or stand.
```

### 3. Reed Perch (`ReedPerch`) — Common (5–60m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\ReedPerch.png`
- **Path (Relative):** [assets/art/fish/ReedPerch.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/ReedPerch.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Reed Perch based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), sturdy oval olive-green and warm-gold perch with five vertical olive stripes mirrored on both flanks, pale cream belly, cute dark eyes on both sides, chunky sculpted golden-yellow spiky dorsal fin and paired side fins, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, horizontal swimming pose, no background or stand.
```

### 4. Sunscale Sardine (`SunscaleSardine`) — Common (0–30m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\SunscaleSardine.png`
- **Path (Relative):** [assets/art/fish/SunscaleSardine.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/SunscaleSardine.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Sunscale Sardine based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), slim streamlined silver-blue sardine with warm golden-yellow shimmering diamond scales along both upper flanks, silvery cream belly, eyes on both sides, chunky yellow-tipped forked tail and clean dorsal/pectoral fins, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3000 triangles, horizontal swimming pose, no background or stand.
```

### 5. Pearl Clam (`PearlClam`) — Uncommon (10–50m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\PearlClam.png`
- **Path (Relative):** [assets/art/fish/PearlClam.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/PearlClam.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Pearl Clam based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D open bivalve seashell hinged cleanly at the back, pastel coral-pink scalloped top and bottom shells with convex ridged exterior, soft lavender inner mantle lining, warm cream-gold scalloped rim, and one smooth glossy round iridescent pearl nestled securely inside the center of the lower shell, thick readable shell walls, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, no background or stand.
```

### 6. Lily Trout (`LilyTrout`) — Uncommon (0–45m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\LilyTrout.png`
- **Path (Relative):** [assets/art/fish/LilyTrout.png](file:///d:/Roblox Project/Aura%20Fishing/assets/art/fish/LilyTrout.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Lily Trout based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), soft coral-pink and pale cream trout with tiny coral spots on both sides, cute dark eyes on both sides, chunky coral-pink fins, and a cute solid rounded green lily pad cap resting flush on top of its back, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, horizontal swimming pose, no detached droplet, no background or stand.
```

### 7. Dewdrop Koi (`DewdropKoi`) — Rare (0–35m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\DewdropKoi.png`
- **Path (Relative):** [assets/art/fish/DewdropKoi.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/DewdropKoi.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Dewdrop Koi based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), plump milky-white koi with sky-blue water-droplet markings mirrored along both sides of the back, tiny mouth barbels, dark eyes on both sides, chunky flowing white and sky-blue dorsal, paired pectoral, pelvic, and wide forked tail fins with solid thickness, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4000 triangles, horizontal swimming pose, no background or stand.
```

### 8. Crystal Guppy (`CrystalGuppy`) — Epic (0–50m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\CrystalGuppy.png`
- **Path (Relative):** [assets/art/fish/CrystalGuppy.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/CrystalGuppy.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Crystal Guppy based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), petite pastel lavender-blue guppy with pale iridescent belly, large dark eyes on both sides, chunky faceted crystal-like fan tail fin and tall faceted dorsal fin in lavender-cyan crystal tones with solid manifold geometry (no paper-thin fins), smooth hand-painted pastel gradients without black 2D outlines, clean watertight mesh under 4000 triangles, horizontal swimming pose, no background or stand.
```

### 9. Golden Koi (`GoldenKoi`) — Legendary (0–40m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\GoldenKoi.png`
- **Path (Relative):** [assets/art/fish/GoldenKoi.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/GoldenKoi.png)
- **Symmetry:** ON (ไฟล์ต้นฉบับความละเอียดสูง `1254x1254`)
```text
Stylized low-poly 3D game model of Golden Koi based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), majestic chubby golden-amber koi with shimmering warm-gold scalloped scale pattern across the back and ivory-cream belly, two curved cream mouth barbels, expressive dark eyes on both sides, chunky flowing cream-gold dorsal, paired pectoral, pelvic, and wide sweeping tail fins with solid thickness, smooth hand-painted gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, horizontal swimming pose, no background or stand.
```

---

## หมวด 2: Mid Water (51–200m) — 8 ชนิด

### 10. Stripe Bass (`StripeBass`) — Common (40–140m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\StripeBass.png`
- **Path (Relative):** [assets/art/fish/StripeBass.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/StripeBass.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Stripe Bass based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), sturdy chunky olive-green bass with slightly open rounded mouth, dark olive horizontal blotch stripe along both flanks, pale cream belly, twin dorsal fins, paired pectoral/pelvic fins, and sturdy tail fin with solid thickness, eyes on both sides, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, horizontal swimming pose, no background or stand.
```

### 11. Tide Snapper (`TideSnapper`) — Common (50–160m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\TideSnapper.png`
- **Path (Relative):** [assets/art/fish/TideSnapper.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/TideSnapper.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Tide Snapper based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), plump coral-red snapper with warm peach-coral scale pattern on both sides, pale cream underside, eyes on both sides, chunky coral-peach dorsal, paired pectoral, anal, and wave-edged forked tail fins, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, horizontal swimming pose, no background or stand.
```

### 12. Armored Crab (`ArmoredCrab`) — Uncommon (60–120m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\ArmoredCrab.png`
- **Path (Relative):** [assets/art/fish/ArmoredCrab.png](file:///d:/Roblox Project/Aura%20Fishing/assets/art/fish/ArmoredCrab.png)
- **Symmetry:** ON (รูปตัวอย่างเป็นมุมหน้า)
```text
Stylized low-poly 3D game model of Armored Crab based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D crab viewed cleanly in 3D space (full depth front-to-back, not flat), chunky steel-blue armored shell carapace with faceted low-poly plates and cream edge trim, cute round dark eyes on front, two thick rounded symmetrical front pincer claws, and four pairs of sturdy segmented walking legs extending cleanly from both sides with flat readable belly underneath, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4000 triangles, no background or stand.
```

### 13. Silver Ray (`SilverRay`) — Uncommon (70–200m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\SilverRay.png`
- **Path (Relative):** [assets/art/fish/SilverRay.png](file:///d:/Roblox Project/Aura%20Fishing/assets/art/fish/SilverRay.png)
- **Symmetry:** ON (รูปตัวอย่างเป็นมุมบนเฉียง)
```text
Stylized low-poly 3D game model of Silver Ray based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D manta ray with realistic rounded thickness across the central body and gently tapered solid pectoral wings (never paper-thin), pale silver-lavender upper back with soft white speckles, smooth cream-white underbelly, two cute raised eye bumps and subtle front cephalic lobes, and a sturdy tapered whip tail trailing neatly behind, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, level gliding pose, no background or stand.
```

### 14. Razor Pike (`RazorPike`) — Rare (60–180m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\RazorPike.png`
- **Path (Relative):** [assets/art/fish/RazorPike.png](file:///d:/Roblox Project/Aura%20Fishing/assets/art/fish/RazorPike.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Razor Pike based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D elongated predator fish body (not a flat 2D relief), sleek hydrodynamic teal-blue pike with pointed snout, pale cream-yellow elongated spots mirrored on both flanks, cream belly, eyes on both sides, chunky dorsal and anal fins set near the forked tail, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, horizontal straight swimming pose, no background or stand.
```

### 15. Moon Jelly (`MoonJelly`) — Rare (80–200m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\MoonJelly.png`
- **Path (Relative):** [assets/art/fish/MoonJelly.png](file:///d:/Roblox Project/Aura%20Fishing/assets/art/fish/MoonJelly.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Moon Jelly based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric 3D radial jellyfish, plump pastel lavender-pink scalloped umbrella dome bell with a soft glowing cream crescent moon pattern on the dome and full rounded underside cavity, plus 6 chunky sculpted pastel lavender and pale cyan ribbon tentacles hanging cleanly in 3D around the center with solid thickness (never paper-thin or merged into a solid cylinder), smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, upright floating pose, no background or stand.
```

### 16. Ember Tuna (`EmberTuna`) — Epic (100–200m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\EmberTuna.png`
- **Path (Relative):** [assets/art/fish/EmberTuna.png](file:///d:/Roblox Project/Aura%20Fishing/assets/art/fish/EmberTuna.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Ember Tuna based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D heavyweight tuna body (not a flat 2D relief), sturdy torpedo-shaped fish with deep indigo-blue back transitioning into vibrant fiery coral-orange flame-shaped scale pattern on both flanks, pale silver-cream belly, eyes on both sides, sharp chunky golden-orange dorsal fins, paired pectoral fins, and strong crescent tail, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4000 triangles, horizontal swimming pose, no background or stand.
```

### 17. Coral Seahorse (`CoralSeahorse`) — Legendary (50–150m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\CoralSeahorse.png`
- **Path (Relative):** [assets/art/fish/CoralSeahorse.png](file:///d:/Roblox Project/Aura%20Fishing/assets/art/fish/CoralSeahorse.png)
- **Symmetry:** OFF (ตัวตั้งตรงปลายหางม้วนหน้า)
```text
Stylized low-poly 3D game model of Coral Seahorse based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric upright 3D seahorse (not a flat 2D relief), rounded coral-pink body with cream-gold segmented belly plates, tubular snout, cute eyes on both sides, chunky golden-yellow coral crown and fan-shaped back fin, small rounded coral-branch spines along the spine, and a tightly curled spiral tail, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, upright swimming posture, no background or stand.
```

---

## หมวด 3: Deep & Abyssal Water (201–1000m) — 13 ชนิด

> หมายเหตุ: ภาพในชุด 13 (`GloomSprat`, `InkletSquid`, `PearlNautilus`, `FrostRay`, `LanternJellyfish`, `BoneCarp`, `StarlightEel`, `AbyssLeviathan`, `VoidKoi`) จะหันหัวไปทางขวา ส่วนที่เหลือหันทางซ้าย ไม่มีผลเสียต่อการสร้างโมเดล 3D และสามารถหมุนทิศ Forward ใน Blender/Roblox ให้ตรงกันทั้งหมดในภายหลังได้

### 18. Gloom Sprat (`GloomSprat`) — Common (200–400m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\GloomSprat.png`
- **Path (Relative):** [assets/art/fish/GloomSprat.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/GloomSprat.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Gloom Sprat based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), small sleek navy-blue deep-sea fish with pale ice-blue underside, large dark eyes on both sides, a single small spherical glowing mint-cyan pearl bulb sitting directly on the forehead, and chunky slate-blue dorsal, paired pectoral, and forked tail fins, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3000 triangles, horizontal swimming pose, no background or stand.
```

### 19. Inklet Squid (`InkletSquid`) — Common (220–500m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\InkletSquid.png`
- **Path (Relative):** [assets/art/fish/InkletSquid.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/InkletSquid.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Inklet Squid based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric 3D stylized cartoon squid, plump rounded slate-blue triangular mantle hood with soft pale spots and small side ear fins, big cute round eyes on front, and 6 to 8 chunky curly tentacles arranged radially around the bottom base with clean separation and solid thickness, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4000 triangles, upright floating pose, no ink cloud or stand.
```

### 20. Lantern Angler (`LanternAngler`) — Uncommon (200–400m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\LanternAngler.png`
- **Path (Relative):** [assets/art/fish/LanternAngler.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/LanternAngler.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Lantern Angler based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D cartoon anglerfish (not a flat 2D relief), chunky dark-teal rounded body with pale mint belly, big underbite jaw with cute blunt cream teeth, eyes on both sides, glowing yellow spots on flanks, chunky pale mint translucent-look pectoral and tail fins, and a sturdy curved forehead antenna stalk holding a round glowing golden-amber lantern orb above the snout, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, no background or stand.
```

### 21. Bone Carp (`BoneCarp`) — Uncommon (280–560m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\BoneCarp.png`
- **Path (Relative):** [assets/art/fish/BoneCarp.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/BoneCarp.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Bone Carp based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), cute chubby pale ivory-cream carp with a gentle stylized skeleton ribcage and spine pattern painted smoothly across both sides of the smooth body (no hollow holes through the mesh), tiny mouth barbels, cute dark eyes on both sides, and chunky rounded warm-cream fins, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, horizontal swimming pose, no background or stand.
```

### 22. Pearl Nautilus (`PearlNautilus`) — Uncommon (320–620m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\PearlNautilus.png`
- **Path (Relative):** [assets/art/fish/PearlNautilus.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/PearlNautilus.png)
- **Symmetry:** OFF (เปลือกหอยขด + หนวด + ไข่มุก)
```text
Stylized low-poly 3D game model of Pearl Nautilus based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric 3D nautilus creature, plump spiral shell with warm cream and coral-peach radial stripes on both sides, cute dark eyes at the shell opening, a tidy bundle of chunky cream-tan tentacles extending forward, and a smooth glossy round lavender-pink pearl cradled securely in front of the shell opening, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, no background or stand.
```

### 23. Glow Eel (`GlowEel`) — Rare (220–500m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\GlowEel.png`
- **Path (Relative):** [assets/art/fish/GlowEel.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/GlowEel.png)
- **Symmetry:** OFF (ลำตัวโค้ง S-curve)
```text
Stylized low-poly 3D game model of Glow Eel based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric cylindrical 3D eel curving in a gentle S-shape (not flat), smooth slate-blue body with pale cream belly, cute eyes on both sides of the head, continuous thick ribbon dorsal fin running down the spine to the tapered tail, small paired pectoral fins, and glowing bright cyan bioluminescent spot markings mirrored along both sides, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4000 triangles, no background or stand.
```

### 24. Lantern Jellyfish (`LanternJellyfish`) — Rare (350–700m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\LanternJellyfish.png`
- **Path (Relative):** [assets/art/fish/LanternJellyfish.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/LanternJellyfish.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Lantern Jellyfish based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric 3D radial jellyfish, round pastel purple-lavender umbrella dome bell with a warm glowing golden core inside the dome, tiny star-diamond motifs on the bell, and 6 chunky sculpted lavender-gold ribbon tentacles hanging cleanly in 3D space with solid thickness (never paper-thin or fused into one cylinder), smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, upright floating pose, no detached sparkles or stand.
```

### 25. Frost Ray (`FrostRay`) — Rare (450–850m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\FrostRay.png`
- **Path (Relative):** [assets/art/fish/FrostRay.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/FrostRay.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Frost Ray based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D manta ray with solid rounded central body and smoothly tapered thick pectoral wings (never paper-thin), pale icy sky-blue top with frosty white wing tips and pale diamond snow markings, smooth ivory-white belly underneath, cute dark eyes on both sides of the head, and a sleek tapered curved tail, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 3500 triangles, level gliding pose, no background or stand.
```

### 26. Starlight Eel (`StarlightEel`) — Epic (500–950m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\StarlightEel.png`
- **Path (Relative):** [assets/art/fish/StarlightEel.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/StarlightEel.png)
- **Symmetry:** OFF (ลำตัวโค้ง S-curve)
```text
Stylized low-poly 3D game model of Starlight Eel based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric cylindrical 3D deep-sea eel curving in a graceful S-shape (not flat), deep twilight-purple body with warm golden-cream belly trim, glowing warm-gold star-speckle dots along both flanks, cute eyes on both sides, chunky translucent-style violet ribbon dorsal/tail fin, and golden-edged pectoral fins with solid thickness, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, no background or stand.
```

### 27. Ancient Coelacanth (`AncientCoelacanth`) — Legendary (250–600m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\AncientCoelacanth.png`
- **Path (Relative):** [assets/art/fish/AncientCoelacanth.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/AncientCoelacanth.png)
- **Symmetry:** ON
```text
Stylized low-poly 3D game model of Ancient Coelacanth based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D prehistoric fish body (not a flat 2D relief), sturdy heavy deep-blue fish with subtle armored head plates, scattered pale cyan-blue spots on both flanks, cute dark eyes on both sides, thick fleshy-lobed paired pectoral, pelvic, and double dorsal fins, and a broad three-lobed tail fin with solid chunky thickness, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, horizontal swimming pose, no background or stand.
```

### 28. Void Koi (`VoidKoi`) — Legendary (650–1000m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\VoidKoi.png`
- **Path (Relative):** [assets/art/fish/VoidKoi.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/VoidKoi.png)
- **Symmetry:** ON | **ข้อควรระวัง 3D AI:** ภาพ 2D มีกลุ่มควันสีม่วงลอยนอกตัว ให้คงคำสั่งห้ามสร้างควันลอยหลุดจากตัวปลา
```text
Stylized low-poly 3D game model of Void Koi based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric bilaterally symmetrical 3D fish body (not a flat 2D relief), sleek elegant obsidian-violet and ivory koi with dark purple diamond-patterned back scales, pale lavender-white belly, dark eyes on both sides, chunky flowing lilac-pink veil dorsal, paired pectoral, pelvic, and wide ribbon tail fins attached solidly to the body, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 4500 triangles, horizontal swimming pose, strictly omit all detached floating purple smoke wisps and swirls around the fish, no floating blobs, no background or stand.
```

### 29. Naga Hatchling (`NagaHatchling`) — Mythic (200–300m)
- **Path ตัวเลือกที่ 1 (ภาพเก่า Sheet 5):** `D:\Roblox Project\Aura Fishing\assets\art\fish\NagaHatchling.png` ([assets/art/fish/NagaHatchling.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/NagaHatchling.png))
- **Path ตัวเลือกที่ 2 (ภาพใหม่ 2026-11-28 หงอนลายไทยแนะนำ):** `D:\Roblox Project\Aura Fishing\assets\upload\2026-11-28_naga_hatchling\NagaHatchling.png` ([assets/upload/2026-11-28_naga_hatchling/NagaHatchling.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/upload/2026-11-28_naga_hatchling/NagaHatchling.png))
- **Symmetry:** OFF (ลำตัวม้วนโค้ง S-curve)
```text
Stylized low-poly 3D game model of Naga Hatchling based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric 3D baby river serpent dragon (full cylindrical depth, not a flat 2D relief), S-coiled mint-emerald serpent body with creamy pale celadon segmented belly plates, cute expressive dragon head with eyes on both sides, symmetrical swept-back golden crest horns and golden-edged cheek fins on left and right sides of the head, and a chunky mint fin crest running down the spine to the curled tail tip, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 5000 triangles, no background or stand.
```

### 30. Abyss Leviathan (`AbyssLeviathan`) — Mythic (800–1000m)
- **Path (Windows):** `D:\Roblox Project\Aura Fishing\assets\art\fish\AbyssLeviathan.png`
- **Path (Relative):** [assets/art/fish/AbyssLeviathan.png](file:///d:/Roblox%20Project/Aura%20Fishing/assets/art/fish/AbyssLeviathan.png)
- **Symmetry:** OFF (ลำตัวม้วนโค้ง S-curve)
```text
Stylized low-poly 3D game model of Abyss Leviathan based on the attached 2D reference image, Cozy Lake pastel fantasy fishing RPG style for Roblox. Full volumetric 3D deep-sea serpent dragon (full cylindrical depth, not a flat 2D relief), chunky dark-teal S-coiled serpentine body with pale slate-cream segmented belly plates, majestic dragon head with symmetrical glowing pale-mint horns and cheek fins on left and right sides, glowing mint eyes on both sides, chunky jagged mint-tipped spine fins along the back ridge, and glowing mint bioluminescent spot markings down both flanks, smooth hand-painted matte gradients without black 2D outlines, clean watertight manifold mesh under 5000 triangles, no background or stand.
```
