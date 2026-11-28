# Aura Fishing — Island Map & Environment Concept Art Prompts

ชุด Prompt สำหรับสร้างภาพอ้างอิงเกาะ (Bird's-Eye / Top-Down Layout) และ Concept Art บรรยากาศพื้นที่ครบทั้ง **6 เกาะ / โซน** ตามผังโลก [starter_raft_and_world_plan.html](starter_raft_and_world_plan.html) และ [implement.md](../implement.md)

ข้อมูลตำแหน่ง ทางเดิน และจุดสำคัญสำหรับส่งต่อ agent อยู่ใน [World Layout Handoff](HANDOFF_ISLAND_LAYOUTS.md)

- **สไตล์เป้าหมาย:** Cozy Lake Stylized Fantasy RPG (Roblox Low-Poly / Hand-Painted Friendly)
- **การใช้งาน:** ก๊อปปี้บล็อก **Prompt** ไปวางในตัวเจนภาพ (GPT Image / Flux / Midjourney / ImageGen) แล้วใส่ **Universal Negative Prompt** ในช่อง Negative (ถ้ามี)

---

## มาตรฐานกลาง (Universal Prompt Settings)

### 1. สัดส่วนภาพที่แนะนำ
- **แบบ A — Island Overview / Diorama Layout (ภาพรวมเกาะสำหรับดูโครงสร้างและวางผัง):** ใช้สัดส่วน **`1:1`** หรือ **`4:3`** (มุมมองสูง 3/4 Bird's-Eye หรือกึ่ง Top-Down มองเห็นขอบแพ ท่าเรือ และการจัดโซนชัด)
- **แบบ B — Environment Concept Art (ภาพบรรยากาศและแสงเงาของพื้นที่):** ใช้สัดส่วน **`16:9`** (มุมมองกว้างระดับสายตาผู้เล่นหรือมุมสูงระดับโดรน เพื่อกำหนดอารมณ์ แสง สีน้ำ และ Landmark)

### 2. Universal Negative Prompt (ใช้ร่วมกันทุกภาพ)
```text
text, labels, letters, numbers, UI, HUD, health bars, minimap, watermark, signature, logo, photorealistic, hyperrealistic, gritty mud, dark horror gore, noisy micro-detail, messy foliage clutter, flat 2D pixel art, cropped island edges, modern skyscrapers, sci-fi neon cyberpunk
```

---

## เกาะที่ 1: Driftwood Haven (แพเริ่มต้น — Ring 0 Center)
- **บทบาท:** ศูนย์กลางหลักของผู้เล่น (`StarterBay`, Lv. 1–12), พื้นแพลอยน้ำระดับต่ำ (`+0.5` ถึง `+1.2 studs`), ขอบตกปลาเตี้ยโล่ง `0.25 studs` ไม่มีกำแพงสูงบังมุมมอง
- **ผังและจุดสำคัญในภาพ:** ลานกลางพื้นไม้เรียบกว้างเชื่อมทางเดินริมน้ำและลานชมวิวด้านซ้าย แพแต่ละส่วนเยื้องตำแหน่งกัน ร้านปลาหลังคาลายคอรัลสลับครีมกับแท่นตีบวก/หลอมอยู่ริมขวา Aura Altar บ่อน้ำ Moonpool สีฟ้าม่วงกับมุมนั่งพักอยู่ด้านซ้ายบน บ่อ Aquarium กับแท่น Rebirth อยู่ด้านขวาบน ท่าเรือระดับน้ำกับเรือพายไม้สีเขียวอมฟ้าอยู่ด้านขวาล่าง

### 1A. Island Overview / Bird's-Eye Layout (`1:1` หรือ `4:3`)

ภาพมุมสูงของผังแพแบบเยื้องตำแหน่ง [PNG 4:3](driftwood_haven_1a_overview_v2.png)

```text
Cozy fantasy floating raft village island layout diorama seen from a high 3/4 top-down bird's-eye architectural angle, set over calm crystal-clear turquoise lagoon water. Show the full wide, asymmetric footprint of low-profile modular wooden rafts with visible log pontoons and open low-curb casting edges. A broad open plaza of plain timber planks connects to a wide southern waterside promenade and an open southwest lookout deck. Keep most of the plaza clear for walking and move furniture toward the edges. The northwest extension has a circular cyan and lavender Moonpool aura altar and a pastel umbrella lounge. A coral-and-cream striped fish market stall and stone forge anvil sit near the east edge with open space in front. The northeast deck contains a rectangular open-water aquarium with a path leading onward to a quiet lotus-framed Rebirth shrine. Broad shallow steps lead to a water-level harbor offset to the southeast, with a teal wooden rowboat moored on the outer side. Stylized Roblox low-poly game environment, hand-painted warm timber and pastel palette, crisp readable geometry, soft sunny daylight, clean water reflections, no floor emblems, no text, no UI.
```

### 1B. Environment Concept Art (`16:9`)

ภาพจากท่าเรือฝั่งขวาล่าง ใช้ภาพ 1A อ้างอิงตำแหน่งและหน้าตาของแพ [PNG 16:9](driftwood_haven_1b_environment_v2.png)

```text
Wide 16:9 environment concept art of Driftwood Haven, a cozy sunlit floating fishing raft village in the middle of a serene turquoise lagoon. Camera positioned near the offset southeast harbor, looking across the broad clear plaza of plain wooden planks. The wide waterfront promenade opens into the southwest lookout on the left. The glowing Moonpool and umbrella lounge sit farther left, the coral-and-cream striped fish market and blacksmith anvil sit near the right edge, and the aquarium and lotus Rebirth shrine sit behind them at different depths. Keep the warm timber plaza free of furnishings, inlays and floor emblems. The raft sits low on the water with low rope bollards and open plank edges, floating pink water lilies, warm amber dock lanterns, and distant tiny palm sandbars on the horizon. Stylized low-poly cozy fantasy RPG art direction, soft pastel sky, gentle warm sunlight, crystal-clear shallow turquoise water, clean painterly textures, no characters blocking the plaza, no text, no UI.
```

---

## เกาะที่ 2: Coral Atoll (หมู่เกาะปะการังน้ำตื้น — Ring 1 NE)
- **บทบาท:** เกาะ Terrain แห่งแรก (`Lv. 8–20`, `20–150m`), จุดทำเควสต์นักสำรวจ (ปูทางสู่ Unlimited Bait), ชายหาดเก็บหอยมุก และประภาคาร SLIM ที่มองเห็นได้แต่ไกล

### 2A. Island Overview / Bird's-Eye Layout (`1:1` หรือ `4:3`)

ภาพมุมสูงเห็นหาดรูปเสี้ยว ช่องเรือเข้าอ่าว และทางเดินขึ้นประภาคาร [PNG 4:3](coral_atoll_2a_overview.png)

```text
High 3/4 bird's-eye diorama of Coral Atoll, a cozy crescent-shaped tropical coral sandbar island enclosing a sheltered turquoise lagoon. Smooth stylized low-poly sandy beaches, lush rounded coastal pine and palm clusters, colorful pastel coral reefs (peach, coral pink, mint) clearly visible beneath crystal-clear shallow water. On the rocky eastern headland stands a charming white-and-teal striped wooden lighthouse tower serving as a horizon landmark; inside the calm crescent cove sits a low wooden expedition pier with small explorer tents, supply crates, and a moored fishing rowboat. Stylized Roblox low-poly fantasy game asset aesthetic, clean simplified terrain planes, bright cheerful daylight, crisp silhouettes, surrounded by gentle sea water, no text, no labels.
```

### 2B. Environment Concept Art (`16:9`)

ภาพจากปลายท่าเรือสำรวจ มองข้ามแนวปะการังไปยังประภาคารฝั่งตะวันออก [PNG 16:9](coral_atoll_2b_environment.png)

```text
Wide 16:9 environment concept art of Coral Atoll, standing on a sunlit wooden expedition dock extending into a translucent shallow coral lagoon. Below the clear turquoise ripples, vibrant stylized low-poly coral gardens in pastel coral, peach, and lavender glow softly in the sunlight. In the background, white coastal cliffs topped with rounded green pines and a charming teal-and-cream harbor lighthouse rise against a bright breezy morning sky. Explorer crates, rope coils, and pearl shells rest along the sandy shore. Cozy Lake fantasy RPG art style, clean painterly low-poly shapes, soft atmospheric depth, peaceful sunny maritime mood, no text, no UI.
```

---

## เกาะที่ 3: Bamboo Drift Market (แพตลาดลอยน้ำ — Ring 1 SW)
- **บทบาท:** เกาะแพตลาดกลางทะเลแบบ Surface-Floating (`Lv. 12–25`, `50–250m`, ไม่มี Terrain), จุดแวะพักขายปลา เติมเหยื่อ และนัดแลกเปลี่ยน Trade ระหว่างผู้เล่น

### 3A. Island Overview / Bird's-Eye Layout (`1:1` หรือ `4:3`)

ภาพมุมสูงเห็นลานตลาดไม้ไผ่ แพตกปลา และช่องจอดเรือ [PNG 4:3](bamboo_drift_market_3a_overview.png)

```text
High 3/4 top-down diorama of Bamboo Drift Market, an expansive floating sea bazaar built entirely from lashed golden bamboo rafts and weathered cedar pontoons over open teal-blue ocean water (no dirt or island terrain). Multiple interconnected octagonal and rectangular floating raft modules bound with thick nautical ropes, leaving open fishing channels and boat mooring slips on the perimeter. Center plaza features three cozy market stalls with pastel coral, sky-blue, and ochre fabric awnings, hanging fish drying racks, stacked wooden bait crates, and warm amber glass buoy lanterns strung between short bamboo poles. Stylized Roblox low-poly cozy fantasy style, clean modular raft silhouettes, warm late-afternoon sunlight, clear ocean water, no text, no UI.
```

### 3B. Environment Concept Art (`16:9`)

ภาพจากช่องจอดเรือมองเข้าตลาดในแสงเย็น [PNG 16:9](bamboo_drift_market_3b_environment.png)

```text
Wide 16:9 environment concept art of Bamboo Drift Market, a cozy floating sea market drifting peacefully on golden-hour ocean swells. Lashings of warm golden bamboo decks float close to the water surface, supporting rustic open-air merchant booths with striped canvas canopies, woven fish baskets, glowing amber paper and glass buoy lanterns reflecting across gentle cobalt-teal waves, and wooden fishing boats tied along low timber mooring posts. Warm sunset pastel clouds fill the horizon, creating a lively yet relaxed harbor-bazaar mood. Stylized low-poly cozy fantasy RPG aesthetic, clean painterly gradients, high visual clarity, no text, no HUD.
```

---

## เกาะที่ 4: Sky Lantern Sanctum (เกาะลอยฟ้า — Ring 2 NW)
- **บทบาท:** เกาะลอยเหนือทะเลลึก (`Lv. 20–35`, `200–600m`), มองเห็นเงา SLIM ได้ไกล 4,000 studs, มีบ่อน้ำตกลอยฟ้า, แท่นหลอม/Enchant ขั้นสูง และจุดปรุงยาแปรรูปปลา

### 4A. Island Overview / Bird's-Eye Layout (`1:1` หรือ `4:3`)

ภาพมุมสูงเห็นแนวเกาะลอย ฐานคริสตัล และน้ำตกจากบ่อด้านบน [PNG 4:3](sky_lantern_sanctum_4a_overview.png)

```text
High 3/4 bird's-eye diorama of Sky Lantern Sanctum, a magical hovering sky island suspended high above deep sapphire ocean waters. The island underside is composed of sculpted low-poly slate stone and glowing cyan-lavender crystal roots, with a shimmering ethereal waterfall pouring off the edge into a ring of soft clouds and sea mist below. On the flat grassy-mint upper terrace sits a crystal-clear celestial sky pond fed by floating stone conduits, crossed by arched wooden footbridges leading to an open timber alchemy pavilion and a glowing arcane forge shrine. Warm floating lanterns hover gently around rounded stylized trees. Cozy Lake stylized low-poly fantasy game art, clean iconic silhouette readable from afar, bright dreamy daylight, no text, no labels.
```

### 4B. Environment Concept Art (`16:9`)

ภาพจากสะพานไม้มองข้ามบ่อไปยังศาลาปรุงยาและแท่นหลอม [PNG 16:9](sky_lantern_sanctum_4b_environment.png)

```text
Wide 16:9 environment concept art of Sky Lantern Sanctum, viewed from a terraced wooden bridge overlooking a serene glowing sky-pond high above an endless ocean. Soft lavender and mint-cyan energy crystals frame an open-air stone and timber alchemy pavilion with glass potion flasks and an ornate celestial forge anvil. Delicate floating paper and glass star lanterns drift around pastel blossoms while a luminous waterfall spills over the cliff rim into sunlit clouds and deep blue ocean far below. Stylized low-poly cozy fantasy RPG atmosphere, serene ethereal lighting, crisp painterly geometry, no text, no UI.
```

---

## เกาะที่ 5: Basalt Storm Spire (ยอดเขามรสุม & บ่อน้ำร้อน — Ring 2 SE)
- **บทบาท:** เกาะภูเขาไฟหินบะซอลต์โซนทะเลลึก (`Lv. 30–45`, `250–800m`), มีบ่อน้ำร้อนสีมินต์-อำพันและร่องคลื่นมรสุมสำหรับล่าปลาระดับยากและ Storm Bait

### 5A. Island Overview / Bird's-Eye Layout (`1:1` หรือ `4:3`)

ภาพมุมสูงเห็นยอดบะซอลต์สองฝั่ง บ่อน้ำร้อน และทางขึ้นหอพายุ [PNG 4:3](basalt_storm_spire_5a_overview.png)

```text
High 3/4 bird's-eye diorama of Basalt Storm Spire, a dramatic yet stylized low-poly volcanic sea-stack island surrounded by deep slate-teal ocean swells. Twin faceted charcoal-grey basalt rock peaks rise around a sheltered central geothermal caldera lagoon glowing in misty turquoise and warm amber mineral colors, with gentle rising steam clouds. Stepped, weathered dark-oak fishing docks hug the inner water edge at low elevation, connected by sturdy timber walkways to a brass-and-copper storm beacon tower housing a glowing cyan storm crystal. Jagged coastal sea rocks and warm amber storm lanterns accent the perimeter. Stylized Roblox low-poly fantasy game asset look, clean faceted planes, moody teal twilight lighting with warm lantern contrast, no text, no labels.
```

### 5B. Environment Concept Art (`16:9`)

ภาพจากลานตกปลามองเลียบอ่าวน้ำร้อนไปยังหอคริสตัลพายุ [PNG 16:9](basalt_storm_spire_5b_environment.png)

```text
Wide 16:9 environment concept art of Basalt Storm Spire at moody twilight. Towering faceted dark-basalt sea cliffs shelter a steaming geothermal turquoise-and-gold mineral cove, ringed by low weathered timber docks strung with warm glowing brass storm lanterns. At the summit of the smaller spire, a copper weather-beacon hums with pale cyan lightning mist against deep indigo storm clouds on the horizon. Cozy yet thrilling fantasy fishing RPG mood, stylized low-poly hand-painted aesthetic, clean readable silhouettes, glowing water reflections, no text, no HUD.
```

---

## โซนที่ 6: Abyssal Trench & Void Maw (ร่องลึกอเวจี & ลานบอส — Ring 3 North)
- **บทบาท:** จุดลึกสุดขอบโลก (`Lv. 40–50+`, `801–2,000m+`), ร่องน้ำลึกมืดและหมอกใต้น้ำ, แท่น Summon Bait และลานปะทะบอส Co-op (`The Grand Naga`, `Kraken`, `World Whale`)

### 6A. Zone Overview / Bird's-Eye Layout (`1:1` หรือ `4:3`)

ภาพมุมสูงเห็นวงซากหิน ทางเรือเข้า ท่าตกปลาสองฝั่ง และแสงใต้ร่องน้ำลึก [PNG 4:3](abyssal_trench_void_maw_6a_overview.png)

```text
High 3/4 bird's-eye diorama of Abyssal Trench and Void Maw, an ancient sunken oceanic ruin ring circling a deep midnight-indigo abyssal sea trench. Broken circular ring of stylized low-poly weathered stone arches, carved pillars inlaid with softly glowing mint-cyan and violet bioluminescent runes, and low salvaged timber boss-fishing piers framing the inner arena water. At the center of the circle, the water drops abruptly into a dark deep-sea trench glowing faintly from beneath with swirling emerald-mint aurora currents; at the northern arch sits a raised circular Summoning Altar platform with twin dragon-horn stone braziers. Stylized low-poly cozy-epic fantasy RPG aesthetic, clean geometric ruins, mysterious twilight atmosphere, no text, no UI.
```

### 6B. Environment Concept Art (`16:9`)

ภาพจากท่าตกปลาฝั่งตะวันออก มองข้ามร่องน้ำไปยังแท่นอัญเชิญ [PNG 16:9](abyssal_trench_void_maw_6b_environment.png)

```text
Wide 16:9 environment concept art of Abyssal Trench and Void Maw, standing on an ancient weathered stone-and-timber fishing pier inside a colossal broken ring of sunken ocean arches. Towering carved stone monoliths etched with soft glowing mint-emerald and violet runes rise from calm, ultra-deep midnight-indigo trench water. Faint bioluminescent wisps and emerald aurora light shimmer deep beneath the dark surface around a mysterious central whirlpool, while soft mist drifts across the ancient Summoning Altar ahead. Majestic yet accessible stylized low-poly fantasy RPG aesthetic (Cozy Lake dark-deep tier), clean shapes, dramatic atmospheric lighting, no monster fully blocking the view, no text, no HUD.
```

---

## ภาพเสริม (Optional): กิจกรรมกลางทะเล (Naga Tide & Boat Fishing Concept)
- **บทบาท:** ภาพอธิบายเกมเพลย์ระหว่างเดินเรือจากเกาะหนึ่งไปอีกเกาะหนึ่ง (ทอดสมอเรือกลางทะเล ตกในวงเรืองแสง Naga Tide)

### 7. Open-Sea Event & Boat Fishing Concept Art (`16:9`)

ภาพมุมใกล้ผิวน้ำ เห็นเรือทอดสมอ ทุ่นในวง Naga Tide และเงาเกาะบนเส้นขอบฟ้า [PNG 16:9](naga_tide_7_boat_fishing.png)

```text
Wide 16:9 environment concept art of open-sea boat fishing during a Naga Tide event in a stylized cozy fantasy ocean world. In the foreground, a charming teal-and-oak wooden fishing boat sits anchored on calm deep-blue waves with a warm brass bow lantern. Just ahead in the open water glows a wide circular patch of luminous emerald-mint tide magic sending a delicate vertical aurora light beam skyward. Along the distant horizon, silhouettes of a tropical lighthouse atoll on the right and a hovering waterfall sky-island on the left invite exploration. Stylized low-poly Roblox cozy fantasy aesthetic, clean bright painterly lighting, inviting sense of adventure, no text, no UI.
```
