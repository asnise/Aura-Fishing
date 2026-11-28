# Aura VFX Prompts (Codex / ChatGPT Local Ready)

## Codex / ChatGPT Local Instructions (Read First)
- **Target Drop Folder:** `D:\Roblox Project\Aura Fishing\assets\vfx\raw\` (relative: `assets/vfx/raw/`)
- **One Image Per Step:** Always execute **ONLY 1 step (1 ImageGen call) per step** so prompts and backgrounds never mix. Never combine multiple steps into one ImageGen call.
- **Prompt Isolation:** When calling ImageGen, pass **ONLY the paragraph after `ImageGen Prompt:`** (strip `Step`, `Save Output To:`, file paths, and rules so text never renders inside the image).
- **Save Raw Untouched:** Save each output directly to the exact `Save Output To:` path (`00.png` .. `47.png`). If generating multiple variations for one step, name them `00_1.png`, `00_2.png`, `00_3.png`.
- **Do NOT Auto-Process Yet:** Keep all files untouched as raw opaque `#000000` / `#00FF00` / `#FF00FF` sheets inside `assets/vfx/raw/`. Do NOT slice grids, chroma-key, or modify `assets/vfx/aura/` during this raw-generation stage.

---
## Aura 1: SparklingDew

### ครั้งที่ 1 -> `00.png` [พื้นดำ #000000] (Core Dew Mist 3x3)
```text
Step 1/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\00.png (assets/vfx/raw/00.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (reading left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Perpetual steady vertical rising morning dew vapor stream flowing strictly bottom-to-top centered at X=50% with fixed bottom anchor at 85% cell height. Keep CONSTANT flame-mist height, width, volume, and brightness across ALL 9 frames (NEVER start small, NEVER swell big and die down—the game engine fades opacity later). Every cell 1-9 MUST show a visibly different progressive wave phase (frame 1 sways left, 2 rises center, 3 leans right, 4 double-curl rises, 5 tall crest, 6 shifts left, 7 bright ribbon rise, 8 curls right, 9 flows smoothly back to frame 1). Colors: ONLY luminous crystal cyan #84E4FC to pure white core highlights (ignore previous prompts). At least 15% solid pitch-black safety padding on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green or colored background, identical cloned frames, starting tiny or dying out in late frames, glow touching border, clipped blur, grid lines, dividers, text, numbers, 3D render, heavy thick outlines, magic circles, characters.
```

### ครั้งที่ 2 -> `01.png` [พื้นดำ #000000] (Ground Dew Ripple 3x3)
```text
Step 2/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\01.png (assets/vfx/raw/01.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 90-degree top-down orthographic nadir camera (zero 3D perspective tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (reading left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Perpetual swirling concentric calm water ripple ring rotating smoothly clockwise (0, 40, 80, 120, 160, 200, 240, 280, 320 degrees across cells 1-9) with continuous outward-rippling crests around a wide open solid pitch-black center for character feet. Keep CONSTANT outer ring diameter and steady brightness across ALL 9 frames (NEVER empty/tiny in frame 1 or dead/faded in frame 9—engine handles opacity fade). Every cell 1-9 MUST have a visibly distinct rotated ripple phase. Colors: ONLY crisp pale aqua #B4FCFC and icy cyan #84E4FC highlights (ignore previous prompts). At least 15% solid pitch-black margin inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, cloned identical frames, empty or faint end frames, glow touching border, magic circle glyphs, runes, thick borders, grid lines, dividers, text, 3D horizon, characters.
```

### ครั้งที่ 3 -> `02.png` [พื้นเขียว #00FF00] (Dew Droplets & Bubbles Atlas 3x3)
```text
Step 3/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\02.png (assets/vfx/raw/02.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX modular sprite atlas, crisp clean anime cel brushwork, sharp specular clarity readable at small particle scale, locked flat 2D orthographic view. Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (reading left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. 9 completely distinct isolated water particle icons centered in each cell: Row 1 three glossy crystal water droplets at varied tilt angles; Row 2 three clean glass-clear water bubbles with bright specular crescent arcs; Row 3 three delicate aqua-white 4-point water glints and tiny splash flecks. Colors: ONLY ice cyan #84E4FC, pale aqua #B4FCFC, pure white #FFFFFF, deep sky #286496 refraction rim (ignore previous prompts). At least 15% solid green safety margin inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black background, green spill inside droplets, duplicate identical cells, glow touching border, cropped edges, grid lines, dividers, text, characters.
```

---

## Aura 2: TidalBloom

### ครั้งที่ 4 -> `03.png` [พื้นดำ #000000] (Core Seafoam Mist 3x3)
```text
Step 4/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\03.png (assets/vfx/raw/03.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Perpetual steady vertical rising seafoam mist plume flowing strictly bottom-to-top along X=50% with fixed bottom anchor at 85% cell height and 2 tiny drifting petal flecks inside the stream. Keep CONSTANT plume height, volume, and steady brightness across ALL 9 frames (NEVER start as a tiny spark and grow big or shrink back down—engine handles opacity fade). Every cell 1-9 MUST show a visibly distinct progressive upward curling phase forming a closed loop back to frame 1. Colors: ONLY seafoam-mint #84E4CC, pale aqua #CCFCFC, tiny soft pastel pink flecks (ignore previous prompts). At least 15% solid pitch-black padding on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, cloned identical frames, horizontal water puddle at base, large lotus flower inside mist, glow touching border, grid lines, dividers, text, thick outlines, magic circle, characters.
```

---

## Aura 3: KelpWhisper

### ครั้งที่ 5 -> `04.png` [พื้นชมพู #FF00FF] (Swaying Kelp Current 3x3)
```text
Step 5/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\04.png (assets/vfx/raw/04.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic brushwork, clean cel-shaded silhouette edges readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key magenta #FF00FF backdrop everywhere. Perpetual undulating underwater emerald-kelp water current ribbon flowing strictly bottom-to-top along X=50% with fixed bottom anchor at 85% cell height. Keep CONSTANT height, volume, and stroke weight across ALL 9 frames (NEVER shrink small or die down—engine fades opacity). Every cell 1-9 MUST show a visibly distinct progressive S-curve swaying wave phase (swaying smoothly left, center, right, curling continuously from frame 1 to 9 back to 1). Colors: ONLY emerald #3CB484 midtone, luminous mint #84E4B4 highlight, deep teal #144A34 shadow ink (ignore previous prompts). At least 15% solid magenta safety padding around every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or green backdrop, magenta tint inside sprites, cloned identical frames, glow touching border, clipped tips, grid lines, dividers, text, thick cartoon outlines, characters.
```

### ครั้งที่ 6 -> `05.png` [พื้นดำ #000000] (Ground Algae Caustic Corona 3x3)
```text
Step 6/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\05.png (assets/vfx/raw/05.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Hollow rotating underwater algae-caustic water corona ring with wide open solid pitch-black interior center for avatar feet. Keep CONSTANT ring diameter, thickness, and steady brightness across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0, 40, 80, 120, 160, 200, 240, 280, 320 deg) with flowing caustic light currents. Every cell 1-9 MUST show a visibly rotated progressive step. Colors: ONLY luminous emerald #54CC9C and pale mint #B4FCCC (ignore previous prompts). At least 15% solid pitch-black margin on all edges of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green or magenta backdrop, cloned identical frames, magic circle glyphs, runes, thick borders, solid filled center, glow touching border, grid lines, dividers, text, characters.
```

### ครั้งที่ 7 -> `06.png` [พื้นชมพู #FF00FF] (Kelp Leaves & Spores Atlas 3x3)
```text
Step 7/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\06.png (assets/vfx/raw/06.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX modular sprite atlas, crisp clean anime cel brushwork, sharp silhouettes readable at small particle scale, locked flat 2D orthographic view. Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key magenta #FF00FF backdrop everywhere. 9 completely distinct isolated underwater botanical VFX icons centered in each cell: Row 1 three sleek curved emerald kelp leaf silhouettes (#3CB484 body, #84E4B4 rim, #144A34 shadow); Row 2 three glowing algae spore orbs and sea-green droplets; Row 3 three crisp clear water bubbles and mint-green current wisps. Use ONLY these exact emerald-mint-teal colors (ignore previous prompts). At least 15% solid magenta padding inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or green backdrop, magenta spill inside artwork, cloned cells, glow touching border, cropped tips, grid lines, dividers, text, characters.
```

---

## Aura 4: CoralHeart

### ครั้งที่ 8 -> `07.png` [พื้นดำ #000000] (Rhythmic Coral Pulse Mist 3x3)
```text
Step 8/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\07.png (assets/vfx/raw/07.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Perpetual steady vertical rising coral-pink vapor stream flowing strictly bottom-to-top along X=50% with fixed bottom anchor at 85% cell height and tiny rising pearl sparkles. Keep CONSTANT stream height, width, volume, and steady brightness across ALL 9 frames (NEVER start small and puff big, NEVER shrink or fade out in late frames—engine handles opacity fade). Every cell 1-9 MUST show a visibly distinct upward-flowing wave curl forming a smooth closed loop back to frame 1. Colors: ONLY warm coral-pink #FCB4B4, reef-ruby #E46C84, pure white hot core (ignore previous prompts). At least 15% solid pitch-black margin inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, cloned identical frames, glow touching border, clipped blur, grid lines, dividers, text, thick outlines, harsh explosion, magic circle, characters.
```

### ครั้งที่ 9 -> `08.png` [พื้นเขียว #00FF00] (Coral Polyps & Pearls Atlas 3x3)
```text
Step 9/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\08.png (assets/vfx/raw/08.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX modular sprite atlas, crisp clean anime cel brushwork, sharp edges readable at particle scale, locked flat 2D orthographic view. Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. 9 completely distinct isolated warm reef VFX sprites centered in each cell: Row 1 three stylized glowing small coral polyp clusters (#E46C84 to #FCB4B4); Row 2 three lustrous rose-pink pearls (#FCCCCC with subtle shadow rim #842844); Row 3 three warm coral bubbles and delicate soft water shimmer ripples. Use ONLY these coral-rose-pearl colors (ignore previous prompts). At least 15% solid green safety padding on all cell sides. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or magenta backdrop, green spill on sprites, cloned cells, glow touching edge, cropped shapes, grid lines, dividers, text, characters.
```

---

## Aura 5: NeonWave

### ครั้งที่ 10 -> `09.png` [พื้นชมพู #FF00FF] (Curling Neon Biowave 3x3)
```text
Step 10/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\09.png (assets/vfx/raw/09.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp fluid brushwork, sharp high-contrast cel edges readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key magenta #FF00FF backdrop everywhere. Perpetual curling neon ocean wave energy stream flowing strictly bottom-to-top along X=50% with fixed bottom anchor at 85% cell height and tiny crisp foam beads. Keep CONSTANT wave height, volume, and intensity across ALL 9 frames (NEVER start small or collapse down—engine fades opacity). Every cell 1-9 MUST show a visibly distinct progressive upward curling crest phase forming a seamless closed loop back to frame 1. Colors: ONLY electric cyan foam #54E4FC, vibrant neon blue #3CB4FC, deep cobalt shadow ink #143C88 (ignore previous prompts). At least 15% solid magenta padding in every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or green backdrop, magenta fringe inside sprites, cloned identical frames, glow touching border, clipped foam, grid lines, dividers, thick chunky ink outlines, magic circle, characters, text.
```

### ครั้งที่ 11 -> `10.png` [พื้นดำ #000000] (Ground Neon Tide Corona 3x3)
```text
Step 11/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\10.png (assets/vfx/raw/10.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Hollow rotating electric-neon ocean tide corona ring with wide open solid pitch-black interior center for player feet. Keep CONSTANT ring diameter and steady brightness across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0 to 320 deg) with swirling luminous fluid blades and tiny glowing plankton specks. Every cell 1-9 MUST show a visibly rotated distinct step. Colors: ONLY neon cyan #3CB4FC and ice-white #B4FCFC (ignore previous prompts). At least 15% solid pitch-black safety padding around every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green or magenta backdrop, cloned identical frames, magic circle glyphs, runes, thick opaque edges, glow touching border, solid center, grid lines, dividers, text, characters.
```

---

## Aura 6: MoonlitRipple

### ครั้งที่ 12 -> `11.png` [พื้นดำ #000000] (Lunar Ground Corona Rim)
```text
Step 12/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\11.png (assets/vfx/raw/11.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX asset, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 90-degree top-down orthographic nadir camera (zero 3D perspective tilt). Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. Elegant hollow lunar water corona ring with wide open solid pitch-black center for character feet: delicate clockwise-flowing circular wave ripples braided with sleek crescent shimmer threads, soft feathered outer edge fading cleanly well before image bounds. Colors: ONLY silver-indigo #B4B4FC, nocturnal indigo #546CB4, warm pale moon-gold #FCE4B4 highlights (ignore previous prompts). At least 16% completely solid pitch-black border margin all around. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, magic circle symbols, zodiac glyphs, thick borders, solid filled center, glow touching image edge, cropped waves, text, characters.
```

### ครั้งที่ 13 -> `12.png` [พื้นดำ #000000] (Minimalist Neo-Gothic Crescent Back Halo)
```text
Step 13/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\12.png (assets/vfx/raw/12.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX back-halo asset, razor-sharp contemporary filigree linework, clean luminous precision readable in-game, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. Contemporary minimalist neo-gothic celestial crescent back halo: ultra-thin refined concentric geometric arcs, delicate needle-fine star tick marks, and an ultra-slim crescent accent around a wide open solid pitch-black center. Sleek modern luxury minimalism (neither thick clunky nor empty). Colors: ONLY pale moonlit silver-indigo #B4B4FC with subtle warm moon-gold #FCE4B4 pinpoints (ignore previous prompts). At least 16% completely solid pitch-black safety border around the outer perimeter. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, thick lines, chunky borders, heavy traditional Buddhist halo, ornate Thai temple patterns, solid filled disc, glow touching edge, cropped corners, text, characters.
```

---

## Aura 7: StormCurrent

### ครั้งที่ 14 -> `13.png` [พื้นชมพู #FF00FF] (Swirling Storm Vortex 3x3)
```text
Step 14/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\13.png (assets/vfx/raw/13.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, dynamic sharp calligraphic brushwork, clean cel contrast readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key magenta #FF00FF backdrop everywhere. Perpetual swirling storm ocean vortex wind-water spirals flowing strictly bottom-to-top along X=50% with fixed bottom anchor at 85% cell height. Keep CONSTANT height, width, volume, and energy across ALL 9 frames (NEVER start tiny or shrink down—engine fades opacity). Every cell 1-9 MUST show a visibly distinct twisting upward spiral step looping seamlessly back to frame 1. Colors: ONLY storm blue #549CE4 midtone, crisp white-cyan #B4FCFC edge slashes, deep navy #102848 shadow ink (ignore previous prompts). At least 15% solid magenta padding inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or green backdrop, magenta spill inside artwork, cloned identical frames, glow touching border, clipped tips, grid lines, dividers, smoke blobs, text, characters.
```

### ครั้งที่ 15 -> `14.png` [พื้นดำ #000000] (Gold Lightning Arcs 3x3)
```text
Step 15/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\14.png (assets/vfx/raw/14.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, razor-sharp electric anime ink brushwork, crisp luminous contrast readable at particle scale, locked flat 2D front camera. Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Razor-thin branching electric lightning arcs snapping vertically upward along X=50% across 9 visibly completely DIFFERENT jagged fork patterns (every frame has distinct branch paths, steady full brightness and full vertical span—NEVER clone the same bolt, NEVER dim down). Colors: ONLY luminous storm-gold #FFDC5A with blinding pure white cores and subtle pale cyan #84CCFC outer sheen (ignore previous prompts). At least 15% completely solid pitch-black margin on all edges of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, duplicate identical bolts, glow touching border, clipped lightning tips, thick blotchy beams, smoke clouds, grid lines, dividers, text, characters.
```

---

## Aura 8: SolarFlare

### ครั้งที่ 16 -> `15.png` [พื้นดำ #000000] (Rotating Solar Fluid Corona 3x3)
```text
Step 16/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\15.png (assets/vfx/raw/15.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Hollow rotating solar plasma corona ring with wide open solid pitch-black interior center for player feet. Keep CONSTANT ring diameter, flame thickness, and steady intensity across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0, 40, 80, 120, 160, 200, 240, 280, 320 deg) with flowing solar plasma blades. Every cell 1-9 MUST show a visibly rotated distinct step. Colors: ONLY golden-white #FCE484 and sunset-amber #FC9C54 (ignore previous prompts). At least 15% solid pitch-black safety padding around every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, cloned identical frames, magic circle glyphs, runes, zodiac text, glow touching border, solid center, grid lines, dividers, thick cartoon outline, characters.
```

### ครั้งที่ 17 -> `16.png` [พื้นเขียว #00FF00] (Sun-Forged Embers & Crystals Atlas 3x3)
```text
Step 17/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\16.png (assets/vfx/raw/16.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX modular sprite atlas, crisp clean anime cel brushwork, sharp edge readability at particle scale, locked flat 2D orthographic view. Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. 9 completely distinct isolated solar-forged VFX sprites centered in each cell: Row 1 three faceted glowing amber-gold crystal shards (#FCE484 core, #FC9C54 body, #3C1808 dark bronze edge); Row 2 three dynamic flying cinder embers and hot fire sparks; Row 3 three crisp 4-point diamond solar glints and golden shimmer rings. Use ONLY these gold-amber-bronze colors (ignore previous prompts). At least 15% solid green safety margin inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or magenta backdrop, green spill inside sprites, cloned cells, glow touching border, cropped tips, grid lines, dividers, text, characters.
```

### ครั้งที่ 18 -> `17.png` [พื้นดำ #000000] (Minimalist Neo-Gothic Sunburst Back Halo)
```text
Step 18/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\17.png (assets/vfx/raw/17.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX back-halo asset, razor-sharp contemporary geometric linework, clean luminous precision readable in-game, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. Contemporary minimalist neo-gothic solar corona back halo: razor-thin concentric geometric rings punctuated by 8 sharp ultra-slim needle-like sun rays and fine astronomical ticks around a wide open solid pitch-black center. Balanced modern minimalism (neither thick heavy nor bare). Colors: ONLY golden-white #FCFCCC and amber-gold #FCCC6C (ignore previous prompts). At least 16% solid pitch-black empty margin around the outer perimeter. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, thick heavy lines, chunky spikes, traditional Buddhist flame halo, ornate Thai temple sunburst, solid disc center, glow touching image edge, cropped needles, text, characters.
```

---

## Aura 9: FrostPearl

### ครั้งที่ 19 -> `18.png` [พื้นดำ #000000] (Iridescent Frost-Pearl Mist 3x3)
```text
Step 19/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\18.png (assets/vfx/raw/18.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, clean luminous falloffs readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Perpetual flowing vertical iridescent glacial mist-flame ribbon flowing strictly bottom-to-top along X=50% with fixed bottom anchor at 85% cell height and tiny frosted stardust flecks. Keep CONSTANT height, width, volume, and steady brightness across ALL 9 frames (NEVER start small and puff big, NEVER shrink or fade out in late frames—engine handles opacity fade). Every cell 1-9 MUST show a visibly distinct progressive upward curling wave phase looping seamlessly back to frame 1. Colors: ONLY white-ice core #E4FCFC, periwinkle-blue #B4CCFC, subtle rose-pearl rim sheen #FCE4FC (ignore previous prompts). At least 15% solid pitch-black safety border inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, cloned identical frames, glow touching border, clipped blur, grid lines, dividers, thick opaque edges, magic circle, characters, text.
```

### ครั้งที่ 20 -> `19.png` [พื้นดำ #000000] (Minimalist Ice-Pearl Back Halo)
```text
Step 20/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\19.png (assets/vfx/raw/19.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX back-halo asset, razor-sharp contemporary filigree linework, clean luminous precision readable in-game, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. Contemporary minimalist neo-gothic ice-pearl back halo: razor-thin concentric hairline rings accented by sheer pastel prism sheen and delicate frost diamond pinpoints at cardinal points around a wide open solid pitch-black center. Colors: ONLY pale sapphire #B4CCFC and iridescent rose-pearl #FCE4FC (ignore previous prompts). At least 16% solid pitch-black empty padding around the entire outer edge. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, thick lines, chunky snowflake clutter, traditional temple halo, solid filled center, glow touching image edge, cropped tips, text, characters.
```

---

## Aura 10: NebulaKoi

### ครั้งที่ 21 -> `20.png` [พื้นเขียว #00FF00] (2D Astral Lavender Koi Leap 3x3)
```text
Step 21/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\20.png (assets/vfx/raw/20.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, refined clean anime lineweight, crisp luminous details readable at particle scale, locked flat 2D orthographic side-view camera (no perspective foreshortening, zero zoom). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Strict side profile ALWAYS facing RIGHT (->) with head pointing toward the right side and ribbon tail trailing left in EVERY SINGLE CELL. One graceful astral koi fish performing a continuous 9-frame swimming and arched leaping cycle at CONSTANT uniform body scale across all 9 frames (frames 1-3 glide forward, 4-6 arch smoothly upward, 7-9 curve seamlessly back into frame 1; every cell must show a distinct progressive pose). Colors: ONLY lavender-violet scales #E4B4FC, deep galaxy markings #3C246C, cyan-gold fin trim #B4FCFC (ignore previous prompts). At least 15% solid green safety margin on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or magenta backdrop, green spill on fish, flipping left-facing frames, cloned identical poses, glow touching border, cropped fins, water pool background, magic circle, grid lines, dividers, text, characters.
```

### ครั้งที่ 22 -> `21.png` [พื้นเขียว #00FF00] (2D Peach-Rose Gold Koi Leap 3x3)
```text
Step 22/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\21.png (assets/vfx/raw/21.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, refined clean anime lineweight, crisp luminous details readable at particle scale, locked flat 2D orthographic side-view camera (no perspective distortion, zero zoom). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Strict side profile ALWAYS facing RIGHT (->) with head pointing right and flowing veil tail trailing left in EVERY SINGLE CELL. One graceful rose-gold koi fish performing a continuous 9-frame swimming and arched leaping cycle at CONSTANT uniform body scale across all 9 frames (frames 1-3 glide, 4-6 graceful upward arch, 7-9 curve seamlessly back into frame 1; every frame visibly distinct). Colors: ONLY soft peach-white scales #FCE4E4, coral-rose markings #FF96B4, warm gold fin trim #FCE49C (ignore previous prompts). At least 15% solid green margin on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, green spill on fish, flipping left-facing frames, cloned poses, glow touching border, cropped fins, background water, magic circle, grid lines, dividers, text, characters.
```

### ครั้งที่ 23 -> `22.png` [พื้นดำ #000000] (3 Seamless Pure Energy/Water Beam Strips)
```text
Step 23/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\22.png (assets/vfx/raw/22.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX ribbon texture atlas, crisp directional energy brushwork, clean luminous streaks, locked flat 2D orthographic view. Square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere, containing 3 horizontally tileable energy ribbon strips flowing smoothly left-to-right stacked evenly in 3 separate horizontal rows (top Y=17%, middle Y=50%, bottom Y=83%) separated by wide solid pitch-black gaps. Row 1: swirling white-lavender #E4B4FC water-ribbon current touching both left and right edges cleanly at matching Y height. Row 2: silky rose-gold #FCE4E4 #FCE49C cosmic current strip touching left and right edges seamlessly. Row 3: fine pale cyan #B4FCFC starlight and water wake filament strip touching both edges cleanly. Uniform brightness end-to-end across left and right borders with ZERO start/end taper and solid black above and below every strip (ignore previous prompts). Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, fish shapes inside beams, koi silhouettes, vertical dividers, edge fade, glow bleeding between rows, text.
```

---

## Aura 11: AbyssalShadow

### ครั้งที่ 24 -> `23.png` [พื้นเขียว #00FF00] (True Gravitational-Lensing Black Hole Singularity)
```text
Step 24/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\23.png (assets/vfx/raw/23.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX hero asset, razor-sharp celestial energy rendering, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. A true gravitational-lensing black hole singularity dead center: a perfectly circular pitch-black #04010A event horizon sphere, tightly encircled by a razor-thin blinding white-cyan #3CF0FF and amethyst #9C6CE4 photon ring with clean warped upper and lower gravitational-lensing light arcs bending symmetrically over the dark sphere. Smooth falloff ending well inside bounds (ignore previous prompts). At least 18% completely solid green safety margin around the entire outer perimeter. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black background, green spill inside black core, plain purple fire ring only, thick cartoon outlines, glow touching edge, cropped lensing arcs, stars on background, text, characters.
```

### ครั้งที่ 25 -> `24.png` [พื้นดำ #000000] (Relativistic Accretion Swirl Disk)
```text
Step 25/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\24.png (assets/vfx/raw/24.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX asset, crisp calligraphic energy brushwork, clean luminous falloffs, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. Hollow clockwise-swirling relativistic accretion disk vortex with a large completely empty pitch-black open hole at center (for layering around a black hole core): tight spiraling plasma wisps in deep violet #6C54B4, amethyst #9C6CE4, and razor-thin electric bio-cyan #3CF0FF speed streaks. Smooth feathered outer fade well inside bounds (ignore previous prompts). At least 16% completely solid pitch-black outer margin on all sides. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, solid center, center glare blocking hole, magic circle runes, glow touching image edge, cropped spirals, text, characters.
```

### ครั้งที่ 26 -> `25.png` [พื้นเขียว #00FF00] (Abyssal Ink & Bio-Cyan Tendrils 3x3)
```text
Step 26/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\25.png (assets/vfx/raw/25.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp high-contrast shadow-ink brushwork, clean glowing fissures readable at particle scale, locked flat 2D front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Perpetual rising deep abyssal shadow-ink tendrils flowing strictly bottom-to-top along X=50% with fixed bottom anchor at 85% cell height. Keep CONSTANT tendril height, volume, and ink density across ALL 9 frames (NEVER start tiny or shrink down—engine fades opacity). Every cell 1-9 MUST show a visibly distinct upward curling wave phase looping cleanly back to frame 1. Colors: ONLY pitch-black #0A0014 dark mass, midnight indigo #242454 edges, razor-thin glowing electric cyan #3CF0FF and violet #9C6CE4 internal fissures (ignore previous prompts). At least 15% solid green safety padding around every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, green fringe on dark ink, cloned identical frames, glow touching border, cropped tendrils, grid lines, dividers, text, characters.
```

### ครั้งที่ 27 -> `26.png` [พื้นเขียว #00FF00] (Ground Abyssal Prismatic-Style Corona 3x3)
```text
Step 27/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\26.png (assets/vfx/raw/26.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic energy brushwork, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Hollow swirling abyssal ground corona ring with an empty solid chroma-green interior center for player feet. Keep CONSTANT ring diameter and intensity across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0 to 320 deg): dark midnight-navy #242454 liquid shadows braided with sharp electric cyan #3CF0FF and amethyst #9C6CE4 fluid current blades. Every cell 1-9 MUST show a visibly rotated distinct phase (ignore previous prompts). At least 15% solid green safety padding inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, rotating magic circle runes, occult sigils, green spill inside dark ink, cloned frames, glow touching border, solid filled center, grid lines, dividers, text, characters.
```

---

## Aura 12: LotusNaga

### ครั้งที่ 28 -> `27.png` [พื้นชมพู #FF00FF] (2D Emerald Jade Naga Slither 3x3)
```text
Step 28/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\27.png (assets/vfx/raw/27.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, refined clean contemporary lineweight, crisp scale details readable at particle scale, locked flat 2D orthographic side-view camera (zero perspective distortion, zero zoom). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key magenta #FF00FF backdrop everywhere. Strict side profile ALWAYS facing RIGHT (->) with dragon-serpent head toward the right and undulating tail trailing left in EVERY SINGLE CELL. One sleek emerald-jade water naga performing a continuous 9-frame graceful S-curve slither cycle at CONSTANT uniform body scale across all 9 frames (frame 9 connects smoothly back to frame 1; every cell must show a distinct progressive wave bend). Colors: ONLY emerald jade #24CC9C body, luminous aqua #54E4B4 fins, cream-pearl #FCFCE4 underbelly, glowing cyan #84FCFC eyes (ignore previous prompts). At least 15% solid magenta safety margin on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black or green backdrop, traditional heavy Thai temple armor, ornate crown clutter, magenta spill inside scales, flipping left-facing frames, cloned identical poses, glow touching border, cropped tail, background water, grid lines, dividers, text, characters.
```

### ครั้งที่ 29 -> `28.png` [พื้นดำ #000000] (Ground Jade-Lotus Fluid Corona 3x3)
```text
Step 29/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\28.png (assets/vfx/raw/28.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic cel-energy brushwork, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Hollow rotating emerald-lotus water corona ring with wide open solid pitch-black interior center for character feet. Keep CONSTANT ring diameter and steady brightness across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0 to 320 deg): swirling jade #24CC9C and mint #54E4B4 water ripples interwoven with glowing pink lotus #FF54B4 and pale gold #FCFC9C fluid ribbons. Every cell 1-9 MUST show a visibly rotated distinct step (ignore previous prompts). At least 15% solid pitch-black padding around every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green or magenta backdrop, cloned frames, magic circle symbols, heavy lotus blocking center, glow touching border, solid filled center, grid lines, dividers, text, characters.
```

### ครั้งที่ 30 -> `29.png` [พื้นดำ #000000] (Contemporary Minimalist Floral Back Halo)
```text
Step 30/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\29.png (assets/vfx/raw/29.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX back-halo asset, razor-sharp contemporary filigree linework, clean luminous precision readable in-game, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. Contemporary minimalist neo-gothic floral-celestial halo ring: razor-thin refined concentric circle hairlines accented by sparse sleek geometric pointed petal tips and ultra-fine star ticks around a wide open solid pitch-black center. Sleek modern luxury minimalism (neither thick clunky nor empty). Colors: ONLY jade-silver #84E4CC, pale lotus-pink #FFA8DC, delicate white-gold highlights (ignore previous prompts). At least 18% solid pitch-black border margin all around. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green or magenta backdrop, traditional Buddhist flame halo, heavy Thai lotus crown, thick lines, solid filled disc, glow touching edge, cropped spikes, text, characters.
```

### ครั้งที่ 31 -> `30.png` [พื้นดำ #000000] (Lotus Petals, Jade Scales & Gold Motes Atlas 3x3)
```text
Step 31/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\30.png (assets/vfx/raw/30.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX modular sprite atlas, crisp clean luminous anime brushwork, clean soft radial edges readable at particle scale, locked flat 2D orthographic view. Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. 9 completely distinct isolated glowing VFX particle icons centered in each cell: Row 1 three luminous pink lotus petals (#FF54B4 rim fading to soft #FFE4F4 core); Row 2 three glowing emerald-jade crystalline scales (#54E4B4 bright edge, #24CC9C body); Row 3 three radiant pale-gold motes (#FCFC9C) and crystal water droplets. Use ONLY these lotus-jade-gold colors (ignore previous prompts). At least 15% solid pitch-black safety margin inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green or magenta backdrop, cloned cells, glow touching border, cropped tips, grid lines, dividers, text, heavy dark outlines, characters.
```

---

## Aura 13: SerpentOfTheVoid

### ครั้งที่ 32 -> `31.png` [พื้นเขียว #00FF00] (2D Prismatic-Void Serpent Slither 3x3)
```text
Step 32/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\31.png (assets/vfx/raw/31.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, refined clean contemporary lineweight, crisp iridescent scale contrast readable at particle scale, locked flat 2D orthographic side-view camera (zero perspective distortion, zero zoom). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Strict side profile ALWAYS facing RIGHT (->) with serpent head pointing right and coiling tail trailing left in EVERY SINGLE CELL. One sleek ethereal void serpent performing a continuous 9-frame sinuous coiling wave cycle at CONSTANT uniform body scale across all 9 frames (frame 9 loops seamlessly back to frame 1; every cell must show a visibly distinct wave curve). Colors: ONLY pearl-prismatic lavender #E4CCFC and ice-blue #B4CCFC scales, void-touched #241C48 dark indigo shadows, #40F0FF cyan energy wisps (ignore previous prompts). At least 15% solid green safety margin on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, green spill on serpent, flipping left-facing frames, cloned identical poses, glow touching border, cropped tail, grid lines, dividers, thick chunky outlines, text, characters.
```

### ครั้งที่ 33 -> `32.png` [พื้นเขียว #00FF00] (Ground Prismatic-Void Fluid Corona 3x3)
```text
Step 33/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\32.png (assets/vfx/raw/32.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic energy brushwork, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Hollow rotating prismatic-void ground corona ring with a clean empty solid chroma-green center for avatar feet. Keep CONSTANT ring diameter and intensity across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0 to 320 deg): swirling iridescent lavender-cyan #E4CCFC #40F0FF energy waves braided with deep void-purple #241C48 shadow ribbons. Every cell 1-9 MUST show a visibly rotated distinct step (ignore previous prompts). At least 15% solid green safety padding in every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, magic circle runes, clock faces inside ground ring, green spill inside void shadows, cloned frames, glow touching border, solid filled center, grid lines, dividers, text.
```

### ครั้งที่ 34 -> `33.png` [พื้นดำ #000000] (Chronos Dial Ring ONLY — NO Hands)
```text
Step 34/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\33.png (assets/vfx/raw/33.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX astronomical back-halo asset, razor-sharp contemporary filigree linework, clean luminous precision readable in-game, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. ONLY the outer circular astronomical dial ring and ultra-thin minimalist tick marks: hairline concentric rings with 12 razor-thin geometric hour tick dashes around the perimeter and tiny cardinal pinpoints around a completely empty solid pitch-black center. NO clock hands, NO arrows, NO center pin. Balanced sleek neo-gothic minimalism. Colors: ONLY iridescent lavender #E4CCFC, pale ice-blue #B4CCFC, tiny cyan #40F0FF accents (ignore previous prompts). At least 18% completely solid pitch-black safety border around the entire circle. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, clock hands, hour hand, minute hand, pointers, center pivot gear, thick lines, Roman numerals clutter, glow touching edge, cropped border, text.
```

### ครั้งที่ 35 -> `34.png` [พื้นเขียว #00FF00] (Chronos Hour Hand ONLY — Pivot at Center)
```text
Step 35/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\34.png (assets/vfx/raw/34.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX modular clock-hand asset, razor-sharp contemporary neo-gothic linework matching a thin astronomical dial, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. ONLY ONE short sleek contemporary minimalist hour hand pointing straight UP vertically toward 12 o'clock along exact centerline X=50%. The small circular pivot hinge ring at the base sits precisely at dead canvas center (50%, 50%) for clean center rotation, with the blade extending into the upper half and completely empty solid green below the hinge. ONLY ONE hand. Colors: ONLY pearl-white #E4CCFC blade, deep-violet #241C48 hairline edge, subtle cyan #40F0FF core slit (ignore previous prompts). At least 18% solid green safety margin above the tip and on all edges. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, second hand, minute hand, two hands, circular dial ring, tick marks, green spill, thick clunky arrow, glow touching edge, text.
```

### ครั้งที่ 36 -> `35.png` [พื้นเขียว #00FF00] (Chronos Minute Hand ONLY — Pivot at Center)
```text
Step 36/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\35.png (assets/vfx/raw/35.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX modular clock-hand asset, razor-sharp contemporary neo-gothic linework matching the hour hand and dial, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. ONLY ONE long ultra-slender contemporary minimalist minute hand pointing straight UP vertically toward 12 o'clock along exact centerline X=50% (distinctly longer and thinner than an hour hand). The small circular pivot hinge ring sits precisely at dead canvas center (50%, 50%) for clean center rotation, with the long needle extending cleanly into the upper half and empty green below. ONLY ONE hand. Colors: ONLY pale prismatic cyan-lavender #B4CCFC #E4CCFC needle, deep-violet #241C48 hairline edge, tiny #40F0FF tip glint (ignore previous prompts). At least 16% solid green margin above the tip and on all sides. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, hour hand, two hands, circular clock face, dial ring, tick marks, green spill, thick borders, glow touching edge, text.
```

---

## Aura 14: DragonEmperor

### ครั้งที่ 37 -> `36.png` [พื้นเขียว #00FF00] (2D Sovereign Golden Dragon Coil 3x3)
```text
Step 37/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\36.png (assets/vfx/raw/36.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, refined clean contemporary anime lineweight, crisp imperial scale contrast readable at particle scale, locked flat 2D orthographic side-view camera (zero perspective distortion, zero zoom). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Strict side profile ALWAYS facing RIGHT (->) with sovereign dragon head toward right and undulating tail trailing left in EVERY SINGLE CELL. One majestic Eastern golden water dragon performing a continuous 9-frame sinuous coiling and slithering flight cycle at CONSTANT uniform body scale across all 9 frames (frame 9 loops seamlessly back to frame 1; every cell must show a visibly distinct wave curve). Colors: ONLY radiant imperial gold scales #FCE49C, luminous white-gold crest #FCFCCC, deep burnished bronze shadow #3C240C — ZERO green jade tint on the dragon (ignore previous prompts). At least 15% solid green safety margin on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, green jade colors, green spill, flipping left-facing frames, cloned identical poses, glow touching border, cropped tail or horns, magic circle, background clouds hitting edge, grid lines, dividers, text, characters.
```

### ครั้งที่ 38 -> `37.png` [พื้นเขียว #00FF00] (Ground Imperial Gold-Bronze Corona 3x3)
```text
Step 38/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\37.png (assets/vfx/raw/37.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX sprite sheet, crisp calligraphic energy brushwork, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Hollow rotating imperial golden dragon ground corona ring with an empty solid chroma-green interior center for player feet. Keep CONSTANT ring diameter and intensity across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0 to 320 deg): swirling imperial gold #FCCC6C and pale solar #FCFCCC flame currents contrasted with sweeping deep bronze-ink #3C240C cloud wisps. Every cell 1-9 MUST show a visibly rotated distinct phase (ignore previous prompts). At least 15% solid green safety padding inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, magic circle symbols, octagonal seals, green spill on bronze ink, cloned frames, glow touching border, solid filled center, grid lines, dividers, text, characters.
```

### ครั้งที่ 39 -> `38.png` [พื้นดำ #000000] (Contemporary Imperial Sun Back Halo)
```text
Step 39/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\38.png (assets/vfx/raw/38.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX back-halo asset, razor-sharp contemporary geometric filigree linework, clean luminous precision readable in-game, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. Contemporary minimalist neo-gothic sovereign golden sun halo: razor-thin concentric hairline rings with crisp sleek geometric flame-like compass needles radiating symmetrically outward and subtle royal filigree notches around a wide open solid pitch-black center (NO sun orb inside). Colors: ONLY imperial gold #FCE49C and blinding white-gold #FCFCCC (ignore previous prompts). At least 18% solid pitch-black border margin all around. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, heavy traditional Buddhist flame wheel, bulky Thai temple ornaments, thick lines, solid gold disc inside center, green or purple colors, glow touching edge, cropped needles, text, characters.
```

### ครั้งที่ 40 -> `39.png` [พื้นดำ #000000] (Solar Dragon Sun Pearl VFX)
```text
Step 40/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\39.png (assets/vfx/raw/39.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX hero orb asset, crisp celestial energy brushwork, clean luminous radial falloffs, locked flat 2D orthographic view. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. One luminous sovereign dragon sun pearl floating dead center: blinding white-gold #FCFCCC hot core encased in radiant golden #FCCC6C plasma halo with sleek curling golden solar flare wisps orbiting closely around the pearl, smooth falloff fading cleanly well before bounds (ignore previous prompts). At least 20% completely solid pitch-black safety padding on all four edges. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, glow touching border, cropped halo, harsh solid black outline, magic circle runes, extra floating orbs, text, characters.
```

### ครั้งที่ 41 -> `40.png` [พื้นดำ #000000] (3 Seamless Imperial Gold Silk Beam Strips)
```text
Step 41/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\40.png (assets/vfx/raw/40.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime Roblox game VFX ribbon texture atlas, crisp directional energy brushwork, clean luminous streaks, locked flat 2D orthographic view. Square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere, containing 3 horizontally tileable golden energy ribbon strips flowing smoothly left-to-right stacked evenly in 3 separate horizontal rows (top Y=17%, middle Y=50%, bottom Y=83%) with wide solid pitch-black gaps between rows. Row 1: flowing radiant white-gold #FCFCCC silk-like imperial energy trail touching both left and right edges seamlessly at matching height. Row 2: dynamic bright gold #FCCC6C flame-wake energy ribbon touching both left and right edges continuously. Row 3: shimmering golden stardust and fine wake filament trail touching both edges cleanly. Uniform brightness across left and right edges with ZERO end taper and solid black above and below each strip (ignore previous prompts). Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, dragon bodies inside trails, vertical dividers, edge fade, green colors, glow bleeding across rows, text.
```

---

## Aura 15: CelestialLeviathan

### ครั้งที่ 42 -> `41.png` [พื้นเขียว #00FF00] (2D Celestial Leviathan Breach 3x3)
```text
Step 42/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\41.png (assets/vfx/raw/41.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX sprite sheet, refined clean contemporary anime lineweight, crisp celestial markings readable at particle scale, locked flat 2D orthographic side-view camera (zero perspective distortion, zero zoom). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Strict side profile ALWAYS facing RIGHT (->) with whale head toward right and prismatic tail trailing left in EVERY SINGLE CELL. The Celestial Leviathan performing a continuous 9-frame fluid swimming and graceful breaching leap arc cycle at CONSTANT uniform body scale across all 9 frames (frames 1-3 glide, 4-6 arch gracefully upward, 7-9 curve seamlessly back into frame 1; every cell must show a visibly distinct pose). Colors: ONLY deep sapphire-cobalt #1854D4 body, glowing golden #FFE396 constellation lines, luminous prismatic-crystal #B4E4FC #E4CCFC #FFE8C8 fins and tail (ignore previous prompts). At least 15% solid green safety margin on all sides of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, green spill on whale, flipping left-facing frames, cloned identical poses, glow touching border, cropped fins or tail, water backdrop, grid lines, dividers, thick cartoon lines, text, characters.
```

### ครั้งที่ 43 -> `42.png` [พื้นเขียว #00FF00] (Grand Prismatic Celestial Ground Corona 3x3)
```text
Step 43/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\42.png (assets/vfx/raw/42.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX sprite sheet, crisp calligraphic energy brushwork, locked flat 90-degree top-down orthographic nadir camera (zero 3D tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. Hollow rotating grand celestial prismatic ground corona ring with a clean empty solid chroma-green center for avatar feet. Keep CONSTANT ring diameter and steady intensity across ALL 9 frames, rotating smoothly clockwise by 40 degrees per frame (0 to 320 deg): swirling deep sapphire #1854D4 cosmic currents braided with pastel iridescent #E4CCFC #B4E4FC aurora blades, golden star dust #FFE396 ribbons, and dark cosmic ink edges. Every cell 1-9 MUST show a visibly rotated distinct step (ignore previous prompts). At least 15% solid green safety margin inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, magic circle runes, zodiac text, green tint inside blue ink, cloned frames, glow touching border, solid filled center, grid lines, dividers, characters.
```

### ครั้งที่ 44 -> `43.png` [พื้นดำ #000000] (Prismatic Aurora Nebula Core 3x3)
```text
Step 44/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\43.png (assets/vfx/raw/43.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX sprite sheet, crisp luminous plasma-cloud brushwork, clean soft falloffs readable at particle scale, locked flat 2D orthographic front camera (zero zoom, zero tilt). Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque uniform solid pitch-black #000000 backdrop everywhere. Perpetual clockwise-swirling circular celestial aurora nebula mass evolving continuously in a smooth 9-frame closed loop at CONSTANT uniform diameter, cloud density, and steady brightness across ALL 9 frames (NEVER start faint/small or fade out—engine fades opacity). Every cell 1-9 MUST show a visibly progressed turbulent curl phase rotating gently clockwise back into frame 1. Colors: ONLY deep sapphire #1854D4 outer wisps, cosmic violet #B48CFF swirls, ice-cyan #B4E4FC and warm pastel gold #FFE8C8 core curls (ignore previous prompts). At least 15% solid pitch-black safety padding on all edges of every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, cloned identical frames, sharp circular rings, 4-point star crosses inside nebula, glow touching border, cropped wisps, grid lines, dividers, text, characters.
```

### ครั้งที่ 45 -> `44.png` [พื้นดำ #000000] (Astral Neo-Gothic Astrolabe Ring ONLY — NO Hands)
```text
Step 45/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\44.png (assets/vfx/raw/44.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX back-halo asset, razor-sharp contemporary filigree linework, clean luminous precision readable in-game, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque uniform solid pitch-black #000000 backdrop everywhere. ONLY the outer contemporary minimalist neo-gothic celestial astrolabe ring: ultra-fine hairline concentric rings with delicate geometric constellation degree ticks and slender crystal prism points on cardinal axes around a completely empty solid pitch-black center. NO clock hands, NO pointers, NO center axis gear. Balanced refined modern minimalism. Colors: ONLY star-gold #FFE396, sapphire-cyan #B4E4FC, pastel lavender #E4CCFC (ignore previous prompts). At least 18% solid pitch-black border margin all around. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, green backdrop, clock hands, pointers, arrows, heavy traditional Buddhist halo, thick chunky lines, solid filled disc, glow touching edge, cropped points, text.
```

### ครั้งที่ 46 -> `45.png` [พื้นเขียว #00FF00] (Astrolabe Primary Hand A ONLY — Pivot at Center)
```text
Step 46/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\45.png (assets/vfx/raw/45.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX modular clock-hand asset, razor-sharp contemporary neo-gothic linework matching the astrolabe ring, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. ONLY ONE sleek contemporary minimalist celestial astrolabe pointer pointing straight UP vertically toward 12 o'clock along centerline X=50%. The circular pivot hinge ring sits precisely at canvas dead center (50%, 50%) for clean center rotation, extending into the upper half with completely empty solid green below the hinge. ONLY ONE hand. Colors: ONLY luminous star-gold #FFE396 spine, icy sapphire-crystal #B4E4FC bevel, ultra-thin dark navy #0C1840 hairline edge (ignore previous prompts). At least 16% completely solid green safety margin around tip and all sides. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, second hand, astrolabe circle ring, tick marks, two hands, green spill, bulky shapes, glow touching edge, text.
```

### ครั้งที่ 47 -> `46.png` [พื้นเขียว #00FF00] (Astrolabe Counter-Arm Hand B ONLY — Pivot at Center)
```text
Step 47/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\46.png (assets/vfx/raw/46.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX modular clock-hand asset, razor-sharp contemporary neo-gothic linework matching Hand A and the astrolabe ring, locked flat 2D front-facing orthographic camera. Single centered square 1024x1024 on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. ONLY ONE ultra-slender crescent-tipped celestial astrolabe counter-hand pointing straight UP vertically toward 12 o'clock along centerline X=50% (distinct from a straight spear: thin shaft with small sleek horizontal crescent finial near top tip). Circular pivot hinge ring centered precisely at (50%, 50%) for clean center rotation, extending into upper half with empty green below. ONLY ONE hand. Colors: ONLY iridescent lavender-silver #E4CCFC shaft, tiny star-gold #FFE396 crescent accent, dark navy #0C1840 hairline border (ignore previous prompts). At least 16% solid green safety margin on all sides. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, second hand, circular dial ring, tick marks, green spill, thick clunky outlines, glow touching edge, text.
```

### ครั้งที่ 48 -> `47.png` [พื้นเขียว #00FF00] (Celestial Crystals & Constellations Atlas 3x3)
```text
Step 48/48 | Save Output To: D:\Roblox Project\Aura Fishing\assets\vfx\raw\47.png (assets/vfx/raw/47.png)
Codex Rule: Generate ONLY this 1 raw image and save directly to the path above. Do NOT batch steps, do NOT slice or remove the background, and do NOT modify files outside assets/vfx/raw/. Pass ONLY the paragraph after "ImageGen Prompt:" into ImageGen (strip all paths and instructions).

ImageGen Prompt:
Cohesive 2D stylized anime cosmic Roblox game VFX modular sprite atlas, crisp clean anime cel brushwork, sharp edge readability at particle scale, locked flat 2D orthographic view. Square 1024x1024, invisible exact 3x3 grid of 9 equal square cells (left-to-right, top-to-bottom) on an opaque flat solid chroma-key green #00FF00 backdrop everywhere. 9 completely distinct isolated high-detail cosmic VFX particle icons centered in each cell: Row 1 three faceted prismatic crystals (#B4E4FC #E4CCFC #FFE8C8 with crisp #1854D4 edge contrast); Row 2 three sharp golden #FFE396 4-point and 8-point celestial star glints and constellation sigil nodes; Row 3 three cosmic water droplets and sapphire-gold stardust sparkles. Use ONLY these sapphire-crystal-gold colors (ignore previous prompts). At least 15% solid green safety padding inside every cell. Strictly avoid: fake PNG checkerboard grid, gray-white checkered background, black backdrop, green spill on crystals, cloned cells, glow touching border, cropped tips, grid lines, dividers, text, characters.
```
