# บันทึกการตัดสินใจและข้อสรุปการออกแบบเกม Aura Fishing (Design Decisions Log)

**เอกสารอ้างอิง:** การประชุมและข้อสรุปโดย Game Director  
**ผู้บันทึก:** ฟลอร่า (Flora - Secretary & System Architect)  
**อัปเดตล่าสุด (Timestamp):** 2026-11-24T02:15:00+07:00

---

## ตารางสรุปผลการตัดสินใจครบทั้ง 6 ข้อ (Master Decision Dashboard)

| ข้อที่ | ระบบ / ประเด็น (System Topic) | ข้อสรุปและผลการตัดสินใจ (Final Decision) | สถานะ (Status) | รายละเอียดผลกระทบและแผนงาน (Implementation & Notes) |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **ตัวคูณ Luck ของ Gamepass** | กำหนดไว้ที่ **x1.25 เท่า** | **DECIDED** | คุ้มค่าสำหรับผู้เล่นสายเปย์ แต่ไม่ทิ้งห่างสายฟรีจนเกินไป อัปเดตใน `Config/Products.luau` |
| **2** | **ระบบการค้าขาย (Trading System)** | ระบบเทรดจำกัด 4 ชิ้น, ต้องมี Trade License, ห้ามเทรดออร่า, มีภาษี Coins | **DECIDED** | ป้องกัน RMT ด้วยใบอนุญาต, ของแจกฟรี/รางวัล Season ติด Bound ถาวรห้ามเทรด, เก็บภาษีการส่งของเป็น Gold Sink |
| **3** | **ระบบ Mod เบ็ด และ Rod Fusion** | เบ็ดมี 2 Prefix + 2 Suffix, หลอมรวมได้เฉพาะเบ็ดชนิดเดียวกัน | **DECIDED** | คันรอง (Sub) จะสลายไปเพื่อโอน Mod 1 บรรทัดไปยังคันหลัก (Base) มีโอกาสล้มเหลว |
| **4** | **อัตราแจก Gems & Aura Rolls** | ปลา Uncommon+ ดรอป 1 Gem, ตกมือ 50 โล/ชม., ออโต้ 25-30 โล/ชม. | **DECIDED** | ตกมือได้ 250 Gems/ชม. (50 ครั้ง), ออโต้ได้ 125-150 Gems/ชม. ปรับสมดุลในตารางดรอป |
| **5** | **Rebirth, เหยื่อ และ Item Taxonomy** | ใช้ Prestige Tree, ล้างเหยื่อเงินซื้อและปลา, จ่ายเงินล็อกแท็ก Rebirth Protected | **DECIDED** | เหยื่อไม่จำกัดมีเตือนก่อนหาย, เบ็ดไม่หาย, จัดระบบไอเทม 7 หมวดพร้อม Consumables |
| **6** | **AI Agent Workflow & Logging** | ทุก AI Agent ต้องจดบันทึกสรุปงานและประทับ Timestamp ทุกครั้ง | **DECIDED** | บันทึกลงในเอกสารกลางเพื่อส่งต่องานระหว่าง Agent ทุกตัวอย่างไร้รอยต่อ |

---

## รายละเอียดเชิงลึกรายข้อ (Detailed Specifications)

- 2026-11-24T02:15:00+07:00 — ข้อสรุปและการออกแบบระบบเสียงและ Sound Effects (C8):
  1) ปรับโครงสร้าง Gacha SFX จากวงล้อหมุนเดิม ให้เป็นระบบ Altar Charge & Eclipse Reveal (ชาร์จวงแหวนพลังงานบนแท่น Altar และระเบิดคลื่น Shockwave ตาม Rarity Tier)
  2) เพิ่มเสียงง้างคันเบ็ดวนลูป `cast_charge` (รอกหมุนต่อเนื่อง rhythmic ratchet loop) และเสียงจังหวะ `cast_perfect` (เสียงดาวทองกริ๊ง) เชื่อมโยงทั้งการเหวี่ยงเบ็ดและการจบมินิเกมแบบ PERFECT
  3) ปรับลดระดับความอลังการของเสียงจับปลา (`catch` / `catch_rare`) ให้อยู่ในโทน Cozy Lake ไม่สาดน้ำรุนแรงหรือมีเสียงแตรสงคราม โดยคงเสียงน้ำกระเซ็นชัดเจนและระฆังทองระยิบระยับ
  4) ปรับเสียงการเงิน (`coin`) ให้ทำงานครอบคลุมทั้งการใช้จ่ายเงิน (ซื้ออุปกรณ์/เหยื่อ/กระเป๋า/ตีบวก/ช่องตู้ปลา) และการได้รับเงิน (ขายปลา)
  5) พัฒนาสคริปต์ `tools/audio/upload_sfx.py` รองรับการอัปโหลดอัตโนมัติทั้งไฟล์ `.mp3` และ `.wav` ผ่าน Roblox Open Cloud

- 2026-11-23T04:18:15+07:00 — พรีวิว Dark Arcane Aura ใช้เปลวไฟ วงกระแทก และแฟลร์ใน Tier 1 เพิ่มสะเก็ดสีม่วงใน Tier 2 และเพิ่มวงโค้งโคจรสองวงใน Tier 3 โดยใช้ภาพ sprite sheet ที่มีอยู่

- 2026-11-23T03:47:02+07:00 — เลือก [Daily Login แบบ B. Grand Shelf](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3794-1753) ลงเกม การ์ดที่รับแล้วแสดงเครื่องหมายถูกซ้อนทับการ์ด Bake ลง StarterGui และตรวจขนาดจอทั้งสามรูปแบบใน Studio แล้ว

- 2026-11-23T03:22:00+07:00 — ปรับปรุง Full-card Claimed Overlay และจัดระเบียบกระดาน Figma (`3794:1650`) ใหม่ทั้งหมดตาม Feedback:
  1) ปรับ Overlay สถานะ Claimed ให้คลุม **เต็มพื้นที่ทั้งการ์ด (Full Card Frame)** ในทุกออปชัน (Option A, B, C, D, E, F และ After Claiming Day 3) โดยครอบคลุมทั้งหัววัน รูปไอเท็ม และจำนวนรางวัล ด้วย Dark Translucent Slate (`#1E293B`, opacity 0.55) พร้อม Vector SVG Green Checkmark Badge (`#70DE43`) วางเด่นตรงกึ่งกลางการ์ด นำ Overlay เล็กเดิมที่อยู่เฉพาะในไอคอนเวลออกทั้งหมด
  2) จัดระเบียบ Figma Section `3794:1650` (ขนาด 1800 x 2340) ใหม่ทั้งหมด: ปิด auto-layout snapping ที่บอร์ดหลัก จัดวางแบบ 2 คอลัมน์สมบูรณ์แบบ (Col 1 x: 3718, Col 2 x: 4558) เว้นระยะห่างระหว่างแถวอย่างโปร่งสบายแถวละ 64px และระยะห่างระหว่างคอลัมน์ 104px ไร้การเกยทับกัน 100% (Zero Overlap)

- 2026-11-23T03:10:00+07:00 — ปรับดีไซน์ Daily Login (F. Pocket Calendar / Calendar Cards) บนบอร์ด Figma (`3794:1650`) ให้ตรงกับ Reference ของผู้ใช้:
  1) ปรับโครงสร้างตารางเป็นปฏิทินฉีก 3-3-1 (วัน 1-3 แถวบน, วัน 4-6 แถวกลาง, วัน 7 Grand Reward กว้างแถวล่าง)
  2) แสดงสถานะ Claimed ด้วย Dark Translucent Slate Overlay (opacity 0.55) คลุมทับตัวการ์ด/เวลไอเท็ม พร้อม Vector SVG Checkmark Badge วงกลมสีเขียวสด (`#70DE43`) ตรงกลาง (ไม่ใช้อักษร Unicode ต้องห้าม ✓ ตาม Rule 6)
  3) ปรับปรุงส่วน "After claiming Day 3" ตามคำขอของผู้ใช้: เอา Label แปะใต้การ์ดออกทั้งหมด ให้แสดง Dark Overlay + Green Check Badge คลุมทับการ์ดโดยตรง พร้อมปุ่ม disabled "CLAIMED TODAY"
  4) ปรับปรุงสถานะ Claimed ใน Option A-E ให้แสดง Dark Overlay + Green Check Badge ตรงกลางช่องไอคอนเวลแทนแสตมป์ด้านล่าง
  5) จัดระเบียบ Absolute Layout บน Section `3794:1650` (ขนาด 1894 x 2160) ทุกการ์ดและทุกแถวเรียงตัวสวยงาม ไม่มีส่วนใดทับซ้อนกัน

- 2026-11-23T02:33:25+07:00 — ออกแบบ [Daily Login ใหม่ 6 แบบตามธีม Cozy Lake](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3794-1650) โดยใช้กรอบครีม ช่องไอเท็มขาว ไอคอนเดิม และปุ่มจาก Components ของเกม ตรา CLAIMED สีมิ้นต์ทับบริเวณรูปและเว้นพื้นที่สำหรับชื่อกับจำนวนรางวัล รอเลือกแบบ

- 2026-11-23T02:18:08+07:00 — สถานะรับรางวัลแล้วใน [Daily Login 6 แบบ](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3792-1019) ใช้ชั้นสีมิ้นต์โปร่งทับเฉพาะการ์ดกับตรา CLAIMED กรอบคู่ วางตราโดยเว้นพื้นที่ให้ชื่อและจำนวนรางวัล

- 2026-11-23T02:08:48+07:00 — จัดทำ [Daily Login 6 แบบ](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3792-1019) ใน Figma สำหรับเลือกหน้าต่างใหม่ ทุกแบบใช้รางวัลจริงจาก C23 และเทียบด้วยสถานะวันที่ 3 พร้อมรับ มีทั้งเลย์เอาต์แนวนอนแถวเดียวและปฏิทินสำหรับจอแคบ

- 2026-11-23T01:35:29+07:00 — ใช้ภาพ Magical Lavender Fishing Codex เป็นไอคอน Stats Codex ใน Main Menu อัปโหลดและผูก Image Asset ID `122180566876353` แล้ว

- 2026-11-23T00:25:22+07:00 — Stats Codex ใช้ปุ่มปิดร่วมของ `Window.Shell` และเพิ่มระยะขอบทั้งสองส่วนที่เลื่อนดูได้ แผนตรวจ responsive ของเมนูทั้งหมดอยู่ที่ [แผนตรวจ Responsive ของเมนู](RESPONSIVE_MENU_PLAN.md)

- 2026-11-22T23:36:49+07:00 — เลือก A. Searchable Index จาก [บอร์ด Stats Codex](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3785-25180) สำหรับเมนูแยกใน Main Menu ใช้ปุ่มข้อความ Stats Codex ผู้เล่นค้นและอ่านคำอธิบาย Stats, Rod Mods และ Item Attributes ได้ในหน้าต่างเดียว

### 1. ตัวคูณค่า Luck ของ Gamepass
- **ตัวเลขสรุป:** กำหนดที่ **x1.25 เท่า**
- **เหตุผลการออกแบบ:** ลดทอนจากเดิม x2.0 หรือ x1.5 ลงมาที่ x1.25 เพื่อป้องกันปัญหาช่องว่างระหว่างผู้เล่นสายฟรีกับสายสนับสนุนไม่ให้ห่างกันจนเสียบาลานซ์

### 2. ระบบการค้าขาย (Trading System & Economy Protection)
- **สิทธิ์การเปิดเทรด:** ผู้เล่นที่จะกดส่งคำขอเทรดกับผู้อื่นได้ จะต้องซื้อ **Trade License (ใบอนุญาตการค้าขาย)** ผ่านระบบเติมเงิน เพื่อป้องกันไอดีบอทฟาร์มของไปขายเป็นเงินจริงนอกเกม (RMT)
- **ขนาดหน้าต่างเทรด:** จำกัดการส่งไอเทมได้สูงสุด **4 ชิ้นต่อรอบการเทรด**
- **ขอบเขตไอเทม:**
  - **ห้ามเทรดโดยเด็ดขาด:** ออร่า (Auras) ทุกระดับ
  - **ไอเทมที่เทรดได้:** ปลา (Fish), คันเบ็ด (Rods), เหยื่อบางประเภท (Selected Baits), และไอเทม Consumable บางชนิด
- **สถานะการผูกมัด (Bound / Unbound):** ไอเทมบางชนิดจะถูกกำหนดสถานะผูกมัด หากเป็นสถานะ Bound จะไม่สามารถนำไปเทรดได้ โดยมีกฎตายตัวคือ:
  - **ไอเทมของแจกและรางวัล:** ไอเทมที่ได้รับจากการแจกฟรี, กิจกรรมโค้ดของขวัญ (Giveaways), และรางวัลประจำซีซัน (Season Rewards) จะถูกตั้งเป็น **Bound ถาวร** ทันที
  - **ไอเทมที่มีแท็ก [Rebirth Protected]:** ไอเทมใดก็ตามที่ผ่านการจ่ายเงินล็อกสถานะป้องกันการหายตอน Rebirth จะ **กลายเป็น Bound ทันที ไม่สามารถนำมาเทรดได้อีกเด็ดขาด**
  - **เหยื่อผูกมัดเมื่อใช้งาน (Bound on Use):** หากเหยื่อ (โดยเฉพาะ Unlimited Bait หรือ Super Rare Bait) ถูกนำไปสวมใส่หรือใช้งานแม้เพียง 1 ครั้ง จะเปลี่ยนสถานะเป็น **Bound ทันที** ป้องกันการนำเหยื่อที่ใช้แล้วไปเวียนขายต่อ
  - **กลไกป้องกันการกักตุนของเควส (Anti-Stockpiling & Anti-RMT):** ผู้เล่นสายรับจ้างทำเควสหรือล่า Super Rare Item เพื่อขาย จะ **ไม่สามารถ Stock ดองไอเทมข้ามรอบ Rebirth ได้**:
    - หากไม่ล็อกไอเทม: ของจะหายไปทั้งหมดเมื่อ Rebirth (บีบให้หามาแล้วต้องรีบขายภายในรอบนั้น)
    - หากจ่ายเงินล็อกไอเทม: ของจะติดสถานะ [Rebirth Protected] และกลายเป็น Bound ทันที ทำให้ไม่สามารถนำไปขายต่อได้อีกเช่นกัน
- **ระบบภาษีการค้าขาย (Trade Tax / Delivery Fee):**
  - มีสูตรคำนวณมูลค่ารวมของไอเทมในหน้าต่างเทรด (อิงตาม Rarity, Item Value, Stats)
  - ทั้งผู้ส่งและผู้รับจะต้องจ่ายภาษีเป็น **Coins** ตามอัตราส่วนมูลค่า
  - ไอเทมระดับเริ่มต้นจะมีภาษีต่ำมากหรือฟรี แต่ไอเทมระดับสูงใน End-game จะถูกหักภาษี Coins สูง เพื่อทำหน้าที่เป็น **Gold Sink** ช่วยกำจัดเงินเฟ้อออกจากระบบ

### 3. ระบบสเตตัสคันเบ็ด (Itemization) และการหลอมรวม (Rod Fusion)
- **ระบบ Mod บนคันเบ็ด:**
  - คันเบ็ดตั้งแต่ระดับ Uncommon ขึ้นไป จะมีออฟชั่นสุ่มติดตัวแบบ Unique
  - ประกอบด้วย **Prefix สูงสุด 2 บรรทัด** และ **Suffix สูงสุด 2 บรรทัด** (รวมสูงสุด 4 บรรทัด)
  - หาได้จากร้านค้า, รางวัลเควส, หรือการสุ่ม/ดรอปจากการตกปลา
- **ระบบ Rod Fusion (การสลับ Mod ข้ามคันเบ็ด):**
  - **เงื่อนไขสำคัญ:** ต้องเป็น **คันเบ็ดโมเดล/ชนิดเดียวกันเท่านั้น** (Same Rod Type)
  - ผู้เล่นเลือกคันหลัก (Base Item) และคันรองที่จะนำมาย่อย (Sub Item)
  - เลือกประเภท Mod ว่าต้องการย้าย Prefix หรือ Suffix
  - เลือกว่าจะถอด Mod บรรทัดไหนของ Base ออก แล้วนำ Mod บรรทัดที่ต้องการของ Sub มาใส่แทนที่
  - เมื่อกดยืนยัน คันรอง (Sub Item) จะสลายไป
  - มีโอกาสเกิดความล้มเหลวหรือเสียหาย (Failure Chance)
  - **การสืบทอด:** ระดับการตีบวก (+Enhance) หรือ Enchant ของคันรองจะไม่ตามมา จะคงอยู่เฉพาะของคันหลัก (Base) เท่านั้น
- **แบบหน้าจอ 2026-11-22T22:47:43+07:00** — [Screen 19 - Rod Fusion steps](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3782-24507) ให้เลือกคันหลัก ตามด้วยคันวัตถุดิบชนิดเดียวกัน แล้วเลือก Prefix หรือ Suffix ขั้น Compare เทียบช่องคันหลักกับ Mod ของคันวัตถุดิบ เมื่อติ๊กเลือกหนึ่งรายการ ตัวอื่นในฝั่งนั้นจะถูกปิดจนกว่าจะติ๊กตัวเดิมออก เปิดปุ่ม FUSE เมื่อเลือกครบทั้งสองฝั่ง พร้อมแสดงพรีวิวและค่าใช้จ่าย ระบบในเกมรอพัฒนา

### 4. อัตราการแจก Gems และความถี่การสุ่มออร่า (Aura Roll Economy)
- **ดรอปพื้นฐาน:** ปลาตั้งแต่ระดับ **Uncommon ขึ้นไป** จะการันตีได้อย่างน้อย **1 Gem** ต่อตัว
- **เป้าหมายความถี่การสุ่มออร่า (ราคาครั้งละ 5 Gems):**
  - **สายตกมือ (Manual / Macro Allowed):** อัตราเฉลี่ย 1 ชั่วโมง สามารถสุ่มได้ **50 ครั้ง (ใช้ 250 Gems/ชั่วโมง)** หรือตก 2 ชั่วโมง สุ่มได้ 100 ครั้ง
  - **สายตกออโต้ (Auto-Fishing / AFK):** ได้รับอัตราประมาณครึ่งหนึ่ง อยู่ที่ **25 ถึง 30 ครั้งต่อชั่วโมง (ใช้ 125 ถึง 150 Gems/ชั่วโมง)**
- **การปรับสมดุล:** นำตัวเลขนี้ไปปรับความถี่ของเควสประจำวันและอัตรารางวัล Gems จากการตกปลาให้ลงตัว

### 5. โครงสร้าง Rebirth, การจัดการเหยื่อ และแท็ก Rebirth Protected
- **ระบบรางวัล:** ใช้ระบบ **Prestige Tree (ผัง Perk 3 สาย)** มอบ 1 Rebirth Point ต่อครั้ง
- **สิ่งที่สูญหายและถูกรีเซ็ต (Reset Items):**
  - **ปลาทั้งหมด:** ทั้งปลาในกระเป๋า และ **ปลาในตู้ Aquarium** จะถูกล้างทั้งหมด (ระบบจะมีหน้าต่างแจ้งเตือนและคำนวณเงิน Coins จากการขายปลาทั้งหมดให้ทราบก่อนกดยืนยัน)
  - **เหยื่อทั่วไปที่ซื้อด้วยเงิน:** ไม่ว่าจะซื้อตุนไว้มากเพียงใด จะ **สูญหายทั้งหมด 100%** เมื่อกด Rebirth
- **เหยื่อไม่จำกัด (Unlimited / Infinite Bait - โมเดล Blox Fruits):**
  - เป็นเหยื่อระดับ Super Rare ที่ใช้ได้ไม่จำกัดจำนวนครั้ง ไม่ต้องซื้ออีกต่อไป
  - ผู้เล่นต้องผ่านเควสระยะยาวที่มี Sequence ซับซ้อน, ไข Puzzle, และเดินเนื้อเรื่องเฉพาะตัวกว่าจะได้รับ
  - **กลไกการแจ้งเตือน (First-Receive Warning):** เมื่อได้รับเหยื่อนี้ครั้งแรก ระบบจะแสดงป๊อปอัปแจ้งเตือนทันทีว่า "เหยื่อชิ้นนี้มีโอกาสสูญหายเมื่อ Rebirth"
- **แท็กพิเศษป้องกันการหาย (Rebirth Protected Tag / Paid Lock):**
  - ผู้เล่นสามารถ **จ่ายเงิน (Robux) เพื่อประทับแท็ก [Rebirth Protected]** บนเหยื่อพิเศษหรือไอเทมสำคัญบางประเภท เพื่อล็อกให้ไอเทมชิ้นนั้นคงอยู่ข้ามรอบ Rebirth ได้อย่างถาวร
  - **เงื่อนไขสำคัญ:** การติดแท็ก [Rebirth Protected] จะส่งผลให้ไอเทมชิ้นนั้น **กลายเป็น Bound ถาวรทันที** (ไม่สามารถเทรดให้ผู้เล่นอื่นได้อีก) เพื่อป้องกันการใช้แท็กนี้ในการกักตุนของเพื่อการค้าข้ามรอบ Rebirth
- **สิ่งที่คงอยู่ถาวรตามธรรมชาติ:**
  - **คันเบ็ดทั้งหมด (Rods):** อยู่ติดตัวละคร ไม่สูญหาย

### 6. โครงสร้างการจัดหมวดหมู่ระบบไอเทม (Item Taxonomy) และระบบ Consumables
กำหนดกรอบการมองไอเทมในเกมให้เป็นมาตรฐานเดียวกัน แบ่งออกเป็น 7 หมวดหลัก:
1. **ปลา (Fish):** ผลผลิตจากการตกปลา ใช้ขายเป็น Coins, ใส่ตู้ปลา Aquarium เพื่อผลิต Pearls, หรือนำไปแปรรูปในระบบ Consumable
2. **เหยื่อ (Bait):** ไอเทมใช้ช่วยตกปลา มีทั้งเหยื่อทั่วไป (ใช้หมดไป) และเหยื่อไม่จำกัด (Unlimited Bait)
3. **หีบสมบัติ (Chests / Treasure):** กล่องสมบัติที่ตกได้จากน้ำ เปิดสุ่มไอเทม, เงิน, หรือ Gems
4. **คันเบ็ด (Rods):** อุปกรณ์หลักที่มีสเตตัสเฉพาะตัว, ระบบตีบวก, และระบบสุ่ม Mod (Prefix/Suffix)
5. **สายเบ็ด (Lines):** อุปกรณ์กำหนดเพดานความลึกและค่า Resilience
6. **ออร่า (Auras):** ไอเทมสวมใส่เพื่อความสวยงามและเพิ่มสเตตัส (แยกโมดูลเฉพาะ)
7. **คอนซูเมเบิล (Consumables):** หมวดหมู่ไอเทมกดใช้งานชั่วคราว:
   - **น้ำยาบัฟ (Buff Potions):** กดใช้เพื่อเพิ่ม Luck ชั่วคราว (เป็นนาที/ชั่วโมง), เพิ่มอัตราดรอปของหายาก, หรือเร่งปลาติดเบ็ดไวขึ้น
   - **กล่องของขวัญ/กล่องกิจกรรม (Gift Boxes):** กดเปิดเพื่อรับไอเทมสุ่ม, ของแจก, หรือรางวัลพิเศษ
   - **ระบบแปรรูปปลา (Fish Repurposing System):** วางแผนนำปลาหายากที่ตกได้มาเป็นวัตถุดิบในการปรุงยาบัฟ Consumable เพื่อเพิ่มมูลค่าให้ปลาในระยะยาว

### 7. มาตรฐานระเบียบการทำงานของ AI Agent (AI Workflow Policy)
- **การบันทึกงาน:** ไม่ว่า AI Agent ตัวใดเข้ามาทำงาน เมื่อเสร็จสิ้นงานในแต่ละรอบ **ต้องสรุปผลงานและประทับ Timestamp กำกับไว้ในเอกสารกลางเสมอ**
- **เป้าหมาย:** เพื่อให้ AI ทุกตัวและทีมงานทุกคนสามารถอ่านประวัติ ย้อนรอยการเปลี่ยนแปลง และส่งต่องานกันได้อย่างแม่นยำ 100%

### 8. Web Balance Dashboard — 2026-11-22T02:39:31+07:00

- ใช้รูปแบบตารางเดียวกันใน Fish, Equipment และ Tuning โดย Tuning เรียงคอลัมน์ตามแท็บ Constants ของ Google Sheets และเปิดให้แก้ Value
- ใช้สีตามระดับ rarity และแยกสีสถานะแก้ไขออกจากสีข้อผิดพลาด
- แยก JavaScript ตามหน้า และแยกการจัดการ draft ออกจากการเชื่อม Google Sheets ใช้ OAuth และส่งเฉพาะเซลล์ Value ที่แก้หลังอ่านค่าล่าสุด

- 2026-11-22T14:02:33+07:00 — Dashboard คงพื้นขาว ใช้คอรัลและฟ้าตาม Cozy Lake แยกหมวด Tuning ออกจากมุมมองงาน สถานะระบบอ้างอิง project.json และบันทึกเวลาอ่านจาก TASKS.md

- 2026-11-22 — Item rework (ตามแผน `docs/ITEM_REWORK_PLAN.md`) ข้อตกลงที่ใช้จริง: 1) ปลา, คันเบ็ด, สายเบ็ดเป็นไอเทมเดี่ยวมี UUID ใน Bag ไม่รวมกอง (หีบสมบัติรวมได้ 5) 2) ของที่สวมอยู่ (คันเบ็ด, สายเบ็ด) ไม่กินช่อง ของสำรองกินช่อง กระเป๋าและเหยื่อไม่กินช่อง 3) ขายคืนคันเบ็ด/สายเบ็ด 40% ของราคาซื้อ + เหรียญที่ลง Enhance (ป้องกันซื้อแล้วขายเอากำไร), ของราคา 0 และของ Bound ขายไม่ได้ 4) ความจุกระเป๋าใหม่ 10 / 16 / 24 / 36 / 50 + Infinite เพราะปลาไม่รวมกองแล้ว 5) ผู้เล่นซื้อคันใหม่แล้วสวมให้อัตโนมัติเมื่อดีกว่าคันที่สวมอยู่ ถ้าไม่ดีกว่าเก็บไว้ใน Bag (ไว้ทำ Fusion ภายหลัง) 6) เซฟ v6 ล้างไอเทมเก่า คงสกุลเงิน เลเวล สกิล รีเบิร์ธ สมุดปลา Gamepass 7) ยังไม่ทำ: สุ่ม Mod, Rod Fusion, เทรดจริง
- 2026-11-22T22:20:00+07:00 — ออกแบบสเปกระบบ Modifier (Prefix / Suffix) ฉบับสมบูรณ์ใน `docs/MODIFIER_SYSTEM_SPEC.md` และเตรียมเอกสารส่งต่อใน `docs/HANDOFF_MODIFIERS.md` (เฉพาะไฟล์ .md ไม่แตะสคริปต์): รองรับการสุ่ม 1-2 ช่องตาม Drop Conditions, แคตตาล็อก Attribute 6 ระดับ Rarity, กลไกสุ่มค่าตัวเลข -N ถึง +N (มีทั้งค่าบวกและค่าลบ/Cursed Roll) และระบบพิเศษ Stat Max Cap Breaker ขยายเพดานสเตตัสสูงสุด (CatchBarSize, Resilience, AutoSpeed, FishStability, BiteSpeed) สเกลตาม Rarity ตั้งแต่ Rare ถึง Mythic พร้อม Absolute Safety Ceiling เพื่อคุมสมดุลมินิเกม
- 2026-11-22 — ค่าใช้จ่ายและโอกาสล้มเหลวของ Rod Fusion: ดู `docs/ROD_FUSION_COST.md` (Coins ตามราคาคัน x ความหายากของ Mod, Pearls เฉพาะ Epic ขึ้นไป, โอกาสล้มเหลว 0-40%, Guard ด้วย Gems เป็นตัวเลือก)
- 2026-11-22 — Rod Fusion: ล้มเหลว 5% ตายตัว ล้มเหลวแล้วหายแค่คัน Material (ไม่หัก Coins/Pearls) UI แสดงบรรทัดเตือน 5% FAIL ก่อน FUSE และหน้าผล FUSION FAILED (Figma 3782:24507) รายละเอียดใน `docs/ROD_FUSION_COST.md`
- 2026-11-22 — C16 Enhance Popup Main Design: ยืนยันใช้แบบ Attribute Comparison Table (`3788:26962` ในหน้า Out Space) เป็นดีไซน์หลักสำหรับ C16 Enhance Popup แสดงตาราง Before (+3) สีฟ้าอ่อน, After (+4) สีเขียวมิ้นต์อ่อน, ป้าย Gain สีเขียว และตัวเชื่อมบอกขั้นเป็น Clean Chevron (>)
- 2026-11-22 — Store Pass Card "OWNED" State Standard: แทนที่ป้าย Pill ลอยๆ ใต้คำอธิบาย ให้เปลี่ยนมาใช้ Global Button Component ในสถานะ Disabled (ขนาดมาตรฐาน 118 × 48 px, ข้อความ "OWNED", สี Theme.Disabled / Lip) เพื่อคงตำแหน่ง Action Slot และ Baseline ของการ์ดใน Store ให้เท่ากันทุกใบ
- 2026-11-23T02:33:18+07:00 — A9/C33 ให้ Upgrade Bag ใช้การย่อแบบเดียวกับหน้าต่างอื่นตามพื้นที่ปลอดภัยของจอ เว้นขอบ 24 px และให้ป้ายสถานะตกปลามีระยะขอบซ้ายขวา 16 px บนล่าง 6 px ก่อนคูณสเกล HUD

- 2026-11-23T05:08:16+07:00 — ชุดภาพต้นทาง Aura VFX เลือก Tidal Bloom, Moonlit Ripple และ Nebula Koi ใช้ ImageGen ทีละชีตครบ 5 ชีตต่อออร่า จากแผ่นทดลองรวม 1 ครั้งและการสร้างชีตแยก 15 ครั้ง ใช้ PNG ขาวบนดำและขนาดตาม [คู่มือ Aura VFX](../assets/vfx/aura/AURA_VFX_PIPELINE_GUIDE.md)
- 2026-11-23T05:38:59+07:00 — พรีวิว Tidal Bloom, Moonlit Ripple และ Nebula Koi ใช้ตัวเรนเดอร์ HTML ร่วมกันเพื่อเทียบ VFX กับสเกลหุ่นอ้างอิง วางระลอกน้ำราบกับพื้น และเรียงความลึกของแถบ Orbital รอบเอวตามมุมกล้องที่ Tier 3
- 2026-11-23T05:48:52+07:00 — พรีวิว Tidal Bloom, Moonlit Ripple และ Nebula Koi ใช้ 01 core เป็นแกนพลังหนึ่งอันปะทุจากกลางเท้า ภาพ 05 ทำหน้าที่เป็นอนุภาคลอยรอบหุ่น
- 2026-11-23T06:03:51+07:00 — ทิศทาง Aura VFX ใช้แกน 01 เดียวขนาดคงที่ที่เฟดตาม Flipbook ระลอก 02 และละออง 05 แผ่จากกลางเท้า Tier 3 เพิ่มริ้วตามสายน้ำ โดยไล่ระยะและความหนาแน่นตามความหายากในธีม Cozy Lake
- 2026-11-23T13:12:26+07:00 — Tidal Bloom, Moonlit Ripple และ Nebula Koi ใช้ preview.html เป็นหน้าเดียวในแต่ละโฟลเดอร์ เพื่อให้ชื่อทางเข้าเหมือนออร่าอื่น
- 2026-11-23T13:43:29+07:00 — เอฟเฟกต์ที่แก้ต่อใช้ project.json เป็นไฟล์หลักของ Particle Editor เก็บพาธภาพแบบสัมพันธ์และแยก Sprite, Emitter และ Ribbon เป็นเลเยอร์ แก้ในแอปหรือบันทึกจากภายนอกแล้วโหลดใหม่ได้
- 2026-11-23T14:06:31+07:00 — Particle Editor เปลี่ยนชีตเฉพาะเลเยอร์ที่เลือก ค่ากริด กรอบตัด และ Flipbook ผูกกับเลเยอร์ และกลับทิศการลากกล้องแนวตั้งในฉากพรีวิว
- 2026-11-23T14:26:01+07:00 — การนำ Aura VFX เข้าเกมใช้ PNG โปร่งใสที่อ้างด้วย Roblox Asset ID และ Model ตาม ID ออร่าใน ReplicatedStorage.AuraVFX โดยเก็บ project.json เป็นข้อมูลเลเยอร์สำหรับแก้ต่อใน Editor
- 2026-11-23T14:51:33+07:00 — Aura Particle Importer ใช้ Local Plugin ใน Studio เลือก JSON และ PNG ผ่านตัวเลือกไฟล์ของ Studio อัปโหลดผ่านบัญชีและเจ้าของภาพที่เลือก เก็บ Asset ID แยกตามเนื้อหาภาพและวิธีแปลง ตัวเล่นฝั่งเกมใช้ข้อมูลเลเยอร์ใน AuraVFX เพื่อเล่นเอฟเฟกต์หลังสวมออร่า
- 2026-11-23T18:57:23+07:00 — Patch Note Card ใช้หน้ากระดาษเส้นบรรทัดสีครีมและโพยรายหมวดติดเทปใส หัวเรื่องใช้หมึกคอรัลหม่น รายการใช้วงกลมโปร่งและเว้นระยะ สี Tag เลือกจากห้าสีสำเร็จรูปรายหมวด สติกเกอร์ใช้ภาพเกมเดิมและสุ่มใหม่จาก Seed สำหรับสร้างแบบซ้ำ ใช้ WebP จากภาพเดิมเพื่อบันทึกหรือคัดลอก PNG 2x เมื่อเปิด HTML โดยตรง
- 2026-11-23T19:32:47+07:00 — ตรวจสถานะเทรดจากซอร์ส Inventory.CanTrade ตรวจสิทธิ์รายไอเทม สถานะ Bound และของที่สวมอยู่ ค่าเริ่มต้นของ Registry ยังอนุญาตสายเบ็ดและหีบ ส่วนเหยื่อเก็บเป็นกองตามชนิด งานเทรดจริงยังต้องใช้รายการไอเทมที่อนุญาตตามข้อ 2 และรองรับการกู้คืนเมื่อเซฟผู้เล่นได้เพียงฝั่งเดียว
- 2026-11-23T20:15:32+07:00 — C41 เริ่มเทรดในเซิร์ฟเวอร์เดียว จำกัด 4 ชิ้นรวม รายการเริ่มต้นคือปลา คันเบ็ด และ Worm/Shrimp ที่มีสิทธิ์ ภาษีเริ่มต้น 5% ของมูลค่าส่วนที่เกิน 100 Coins ต่อคน เซฟ v7 คงจำนวนเหยื่อและหีบเดิมพร้อมติด Bound เพราะแยกที่มาไม่ได้ ใช้ Game Pass สำหรับ Trade License และรอ PassId จริง
- 2026-11-23T20:31:04+07:00 — C41 ผูก Game Pass 2092411225 กับ Trade License แล้ว ใช้ 75 Robux ที่ Studio อ่านได้เป็นราคาสำรองในเกม ราคาเรียกเก็บจริงมาจาก Roblox
- 2026-11-23T20:45:33+07:00 — C41 เพิ่มช่องซื้อ Trade License ที่ Store > Passes ใช้ไอคอนร้านชุดเดียวกับเมนู Trade และใช้ปุ่มเปลี่ยนหน้าเดิมเมื่อการ์ดไม่พอดีกับหน้าต่าง
- 2026-11-23T21:09:29+07:00 — C41 ทำ [บอร์ดเลือกแบบ Trade](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3805-1143) ให้เทียบข้อเสนอสองฝั่ง กระเป๋าด้านข้าง ช่องร่วมสี่ช่อง และหน้าทบทวน ทุกแบบแสดงเพดานรวม ค่าธรรมเนียม และการยืนยันตามระบบปัจจุบัน รอผู้ใช้เลือกแบบ
- 2026-11-23T21:49:47+07:00 — C41 [Trade Grid](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3807-1398) ใช้ Inventory กริดเลื่อนสามคอลัมน์และ Offer พื้นทรายอ่อนแยกผู้เล่นที่ใช้เพดานร่วมสี่ชิ้น ใช้ช่องว่าง Bubbles สถานะเลือกและ Add to Trade สีฟ้า ของที่สวมใช้ล็อกและปุ่มเทา การ์ดของอีกฝ่ายมีไว้ดูรายละเอียด กำหนดให้ Roblox ใช้ VirtualGrid เดิมเพื่อใช้เซลล์ซ้ำระหว่างเลื่อน
- 2026-11-23T21:58:01+07:00 — C41 [Trade Grid](https://www.figma.com/design/givb0hmQYmmaOy7p7DGtb2/Ro-Offline?node-id=3807-1398) แสดง Inventory 4 คอลัมน์ × 3 แถวและ Offer 2 ช่องต่อฝั่ง ถอดป้าย Total และใช้ช่องว่าง Bubbles ที่เหลือในข้อเสนอของแต่ละคน ผลรวมในกติกาเซิร์ฟเวอร์ปัจจุบันคือ 4 ชิ้น และแบบใหม่กำหนดเพดาน 2 ชิ้นต่อฝั่งสำหรับตอนนำไปใช้ในเกม
- 2026-11-25T02:23:00+07:00 — 04A ออกแบบตัวเลือก Catch Card 4 แบบบน Figma Section `3816:1886` ("04A · Catch Card — 4 options", Out Space x=4500 y=7855) ใช้ธีม Cozy Lake และรูปที่มีอยู่จริง (`fish/GlowEel`, `fish/mut_glowing`, `ui/status/coin`, `ui/status/gem`): A Trophy Stage, B Split Showcase, C Ribbon Crest, D Compact Banner เพื่อเทียบกับ Catch Card เดิม (`3492:16825`) ก่อนเลือกทำ FINAL และแก้โค้ดเกม
- 2026-11-25T02:29:00+07:00 — 04B ออกแบบตัวเลือก Catch Card แนวสดใสตาม Main Menu (`3539:30646`) เพิ่มอีก 4 แบบบน Figma Section `3817:2089` (Out Space x=4500 y=9220): กรอบกระจกฝ้าขาว, หัวไล่เฉดฟ้าขอบคลื่นหลายลอน, เหรียญและแคปซูลพาสเทลขอบขาว (`A Sunny Wave Showcase`, `B Glass Pop Tiles`, `C Pastel Bubble Split`, `D Sky Ribbon Toast`) รอผู้ใช้เลือกแบบก่อนทำ FINAL
- 2026-11-25T02:37:00+07:00 — 04C ปรับ Catch Card จากฐาน D. Sky Ribbon Toast บน Figma Section `3817:2321` (Out Space x=4500 y=10580) เป็น 3 รูปแบบย่อย (D1, D2, D3): ใช้ Item Slot card แสดงปลา, Pill tag กลับเป็นแบบไม่มี stroke, และใช้ Rarity Tag แบบปัจจุบันวางบนพื้นครีม รอผู้ใช้เลือกเพื่อทำ FINAL และนำไปแก้โค้ดเกม
- 2026-11-25T02:58:00+07:00 — 04D สรุปเลย์เอาต์ D2 ฉบับเต็มบน Figma Section `3819:2704` (Out Space x=4500 y=11260): กว้าง 528 (กระจกฝ้า 552) คอลัมน์ขวา 368px แบบ auto-wrap แบ่งโซนแถบฟ้า (Weight + PERFECT/HOTSPOT/HOT) กับพื้นครีม (Rarity + Mode + Streak, ชื่อปลา, CurrencyChip, Breakdown) และตรวจครบ 3 เคส (ปกติ / Max Stress / Auto Common) ไม่หลุดขอบ รอยืนยันลงโค้ดเกม
- 2026-11-25T03:07:00+07:00 — 04E ปรับการจัดวางตามตัวอย่างที่ผู้ใช้แก้เองใน `3817:2387` (Sky Ribbon สะอาดล้วน, Item Slot ไม่มี NEW! เกาะมุม, Tag ทั้งหมดอยู่ในพื้นครีมพร้อม wrap ไม่ล้นขอบ) บน Figma Section `3820:2889` (Out Space x=4500 y=11980) 3 แบบ + Max Stress Test (1. Weight Under Slot, 2. Identity Top + Meta Under Name, 3. Full-Width Breakdown Footer) รอเลือกแบบเพื่อทำ FINAL และแก้โค้ดเกม
- 2026-11-25T03:21:00+07:00 — 04G ออกแบบ Catch Card สไตล์ Sunny Wave + Left Alignment โดยตัด Tag ซ้ำออกทั้งหมด (ไม่แสดง Manual + Manual x1.5 หรือ PERFECT + Perfect +0.25 ซ้ำกัน) 4 แบบบน Figma Section `3821:3406` (Out Space x=4500 y=13980): A Single Unified Row, B Facts Above / Icon Multipliers Below, C 3492:16825 Top Tags + Split Non-Dup, D Compact Identity Row + Bonus Strip รอเลือกแบบเพื่อทำ FINAL และลงโค้ดเกม
- 2026-11-25T03:26:00+07:00 — 04H สร้างตัวอย่าง Full Tag ของทั้ง 4 แบบใน `04G` บน Figma Section `3821:3603` (Out Space x=4500 y=15430) ด้วยเคสสูงสุด (`Void-Touched Ancient Coelacanth` + `LEGENDARY` + ครบทุกโบนัสแบบไม่ซ้ำ) ตรวจแล้วไม่ล้นขอบ รอผู้ใช้เลือกแบบสุดท้าย
- 2026-11-25T03:35:00+07:00 — นำ Catch Card แบบ D (Compact Identity Row + Bonus Strip, Figma `04G`/`04H` `3821:3554` / `3821:3763`) ลงเกมจริงใน `Components.luau` และ `HUDController.luau`: กรอบกระจกฝ้าขาว + หัวคลื่นฟ้า `shape_wave_edge` + แถบ `IdentityRow` + `Bonuses` แบบไม่ซ้ำ (เพิ่มการแสดง `Streak` และ `HOT xN` ด้วย) และ bake `StarterGui.Components` แล้ว รอผู้ใช้ Save (Ctrl+S) และทดสอบใน Play
- 2026-11-25T03:45:00+07:00 — 04I สร้างและ export `shape_wave_catch.png` (800x44, คลื่น 8 ลอนตรงตาม Catch Card D) และ `icon_sparkle.png` (128x128, ประกาย 4 แฉก) จาก Figma Section `3823:3816` ลง `assets/ui-global/` พร้อมลงทะเบียนใน `catalog.json` / `extract_assets.py` / `Components.luau` และซิงค์ `UIAssets.luau` แล้ว รอผู้ใช้รัน `upload_assets.py` และ `resolve_decals.mjs`
- 2026-11-25T04:47:45+07:00 — คัตซีนกาชา The Drowned Meridian ใช้ธีมเข็มทิศทะเลและบทต้นฉบับในงานขาวดำตามจังหวะ 16 วินาทีจากบรีฟ จัดส่งเป็น Animux clip Gacha Reveal ขนาด 1920x1080 และให้จังหวะเสียงอยู่ใน Marker สำหรับผูก SFX
- 2026-11-25T04:58:36+07:00 — พรีวิววิดีโอ The Drowned Meridian ส่งออกจากตัวเรนเดอร์ Animux เป็น MP4 H.264 1080p30 โชว์เฉพาะภาพในคัตซีนและคงไทม์ไลน์ 16 วินาที
- 2026-11-25T12:09:53+07:00 — Boreal Undertow ใช้ลายแผนที่กระแสน้ำและบทต้นฉบับในโทนฟ้าน้ำแข็ง คงจังหวะ 24 วินาทีของบรีฟ แยกเลเยอร์ลำแสงและข้อความพิมพ์ในคลิป Boreal Reveal พร้อมกำหนด Marker เป็นจุดอ้างอิงสำหรับเสียงสังเคราะห์ใน MP4
- 2026-11-25T16:42:09+07:00 — Nebula Koi เป็นต้นแบบ Epic Reveal 5.6 วินาที เปิดจากผิวน้ำแล้วเข้าสู่บ่อดาว ให้คาร์ปคู่พาเข้าภาพออร่าจริงก่อนขึ้นชื่อในคลิป Nebula Koi Reveal ส่วน Tidal Bloom (Common) ใช้กลีบบัวกับฟองน้ำ และ Moonlit Ripple (Rare) ใช้เงาจันทร์สีเงินเป็นทิศทางภาพ
- 2026-11-25T16:54:56+07:00 — อินโทร Nebula Koi ใช้ช่วงเปิดจอดำ ตามด้วยสัญญาณสีลาเวนเดอร์และชมพู ใช้ความเงียบกับการดึงวงน้ำเข้าหาศูนย์กลางก่อนจังหวะ Epic ที่ 3.78 วินาที ภาพคาร์ปคู่และชื่อออร่าเป็นผลตอบแทนหลังระลอกแตก
- 2026-11-25T17:07:51+07:00 — Nebula Koi ฉบับจอดำใช้วงเวทลาเวนเดอร์กับชมพูหมุนสวนกัน เรียกคาร์ปคู่ที่ 4.70 วินาที แล้วเฟด CanvasGroup รวมพื้นดำและ VFX จนโปร่งใสที่ 8.27 วินาที ก่อนส่งไปช็อตตัวละครที่ 8.4 วินาที
- 2026-11-25T17:43:01+07:00 — Nebula Koi ใช้วงพลังงานน้ำที่เข้ากับคาร์ปคู่และระลอกโปร่งใสสองชิ้นที่สร้างใหม่ ลดความฟุ้งของแสงและเผื่อขอบโปร่งใสของ PNG เคลื่อนองค์ประกอบจากจุดกึ่งกลางร่วมกันด้วย FastCenterZoom ช่วงท้าย พร้อมเฟดพื้นดำกับภาพไปช็อตตัวละคร
- 2026-11-25T18:53:55+07:00 — คาร์ปลาเวนเดอร์ใน Nebula Koi Reveal ใช้ทรงออร่าเรียบและแสงฟุ้งบาง วางจุดหมุนที่หัวและเปลี่ยนท่าลำตัวตามจังหวะเลี้ยว แอตลาสโปร่งใส 2x2 ใช้ภาพเดียวกับเลเยอร์ใน Animux
- 2026-11-25T19:07:53+07:00 — ช่วงว่ายของ Nebula Koi ให้วงโคจรบางเว้นพื้นที่สำหรับคาร์ปสองสี เกล็ดดาวอยู่ด้านนอก วงน้ำรวมพลังและระลอกเปิดออร่าทำงานต่างจังหวะ สไปรต์คาร์ปทั้งคู่ใช้แอตลาส 2x2 และจุดหมุนที่หัว
- 2026-11-25T21:51:46+07:00 — Dragon Emperor ใช้ไฟสุริยะสีทองกับสายฟ้าหยก วางภาพมังกรและประตูด้านหลัง มงกุฎเหนือหัว โคมหยกสองข้าง และตราแปดเหลี่ยมบนพื้น จุดพีกเริ่มที่ 3.0 วินาทีในรอบ 9.2 วินาที เก็บงานใน Particle Editor และใช้ระดับ Mythic โอกาสพื้นฐาน 1 ใน 50,000 ตามคอนฟิกเกม
- 2026-11-25T22:25:45+07:00 — Perpetual Void-Violet Surge ใช้วงหมึกและพลาสมาขนาดคงที่ตลอดลูป 9 วินาที ให้การหมุนสวนทาง สายฟ้าขอบ และอนุภาคแนวตั้งสร้างการเคลื่อนไหว จัด Tier 3 ให้เห็นครบทุกเลเยอร์ใน Particle Editor
- 2026-11-25T22:39:52+07:00 — Perpetual Prismatic Frost เก็บชีตพื้นดำและพรอมป์ ImageGen เป็นไฟล์ต้นฉบับ ส่งออก PNG RGBA เพื่อเก็บสเปกตรัมของแฟลร์และความฟุ้งของหมอก คงวงพายุหิมะใน Flipbook 2x2 และปรับริ้วลมทั้งสองให้ต่อแนวนอนได้
- 2026-11-25T22:47:39+07:00 — Common-Tier Perpetual Anime Flame ใช้ชุดภาพขาว เทา และดำร่วมกันสำหรับ Azure, Crimson และ Magenta จัดฐานของทั้งสอง Flipbook ให้ตรงกัน คงพื้นดำของไฟชั้นในและใช้ Alpha กับหมึกและสไปรต์ประกอบ
- 2026-11-25T22:49:29+07:00 — ชุดภาพ Crimson-Rose Tri-Star ใช้เนบิวลา 4 เฟรมในชีต T01 จัดแกนดาวและวงโคจรให้อยู่กึ่งกลางสไปรต์ และส่ง T02 กับ T03 เป็น PNG โปร่งใสแยกตามช่องโดยเก็บชีตพื้นดำและต้นฉบับ ImageGen ไว้ใน assets/vfx/Out/PerpetualCrimsonRoseTriStar
- 2026-11-28T04:41:34+07:00 — สำรวจเอกสารโมเดล 3D สำหรับจัดฉาก: `docs/MODEL_3D_SHEETS_PROMPTS.md` หมวด B/C รวมพรอมต์ภาพอ้างอิงของใน Hub และพร็อพฉาก, `docs/implement.md` หัวข้อ 4 และ 5.3 เป็นแผนประกอบเกาะ, `docs/TASKS.md` หัวข้อ B19 และ C9 อธิบายแมพที่มีและงานแมพจริง
- 2026-11-28T04:53:31+07:00 — C9 สร้างต้นแบบ Altar Hub แบบ Moonpool ตามภาพอ้างอิงและพรอมต์ Version B ใน Blockbench บันทึก `assets/models/AltarHub/Prop_Altar_Moonpool.bbmodel` และตรวจมุมเฉียงกับกลุ่มโมเดลทั้ง 5 กลุ่มแล้ว
- 2026-11-28T14:27:02+07:00 — C9 ลด Altar Hub จาก 24,612 เหลือ 3,740 สามเหลี่ยม ตัดทุ่นลูกแก้วเล็กและรายละเอียดเส้นย่อย คืนตะข่ายหน้าแพแบบช่องใหญ่ และตรวจ `animation.Idle` วน 8 วินาทีใน `assets/models/AltarHub/Prop_Altar_Moonpool.bbmodel`
- 2026-11-28T14:31:10+07:00 — C9 จัด `assets/models/AltarHub/` ให้มีโมเดล `Prop_Altar_Moonpool.bbmodel` และ PNG ต้นฉบับ 2 ไฟล์ใน `textures/` พร้อมเทียบรายการ 30 แบบใน `docs/MODEL_3D_SHEETS_PROMPTS.md` สำหรับเลือกงานต่อไป
- 2026-11-28T14:39:03+07:00 — C9 สร้างชุดท่าเรือ `Kit_Boardwalk` ใน Blockbench ครบ 4 ชิ้น รวม 906 สามเหลี่ยม เก็บโมเดลและเท็กซ์เจอร์ใน `assets/models/BoardwalkKit/` และตัด NPC 3 รายการออกจากแผนทำโมเดลเพื่อใช้ตัวละคร Roblox แทน
- 2026-11-28T14:48:28+07:00 — C9 สร้างรายการ 02 `Prop_Rowboat` ลำเรือไม้ทาสีเขียวอมฟ้า ม้านั่งไม้ ไม้พาย 2 อัน เชือกและโคมหัวเรือ รวม 1,428 สามเหลี่ยม ตรวจ Idle ลอยและโคลงวน 8 วินาทีใน Blockbench และเก็บโมเดลกับ PNG 2 ไฟล์ใน `assets/models/Rowboat/`
- 2026-11-28T14:54:40+07:00 — C9 สร้างรายการ 03 `Prop_DockFurniture` มีเสาไม้โค้ง โคมเหล็กแสงอำพัน และม้านั่งไม้พนักเอน รวม 1,244 สามเหลี่ยม ตรวจจุดแขวนและ Idle โคมแกว่ง 8 วินาที เก็บโมเดลกับ PNG 2 ไฟล์ใน `assets/models/DockFurniture/`
- 2026-11-28T15:00:31+07:00 — C9 ปรับ `Lantern_Post` ตามภาพอ้างอิงเป็นเสาไม้เหลี่ยม คานค้ำเฉียง ฐานไม้ซ้อน และโคมสี่เหลี่ยมแขวนเชือก 682 สามเหลี่ยม ย้ายจุดหมุนไปที่ห่วงแขวนและตรวจ Idle 8 วินาทีใน `assets/models/DockFurniture/Prop_DockFurniture.bbmodel`
- 2026-11-28T15:10:36+07:00 — C9 เพิ่มเสาโคมตามภาพอ้างอิงครบ 3 แบบใน `assets/models/DockFurniture/Prop_DockFurniture.bbmodel` ได้แก่ โคมคู่ใต้คานขวาง โคมแขวนคานค้ำ และโคมบนหัวเสา ลดหน้าแกนไม้ประมาณ 20–32% พร้อมตรวจจุดต่อและ Idle 8 วินาทีของโคมแขวน
- 2026-11-28T15:16:42+07:00 — C9 สร้างรายการ 04 `Kit_Nature` ครบต้นสน กลุ่มหินชายฝั่ง และกอบัวชมพู รวม 1,170 สามเหลี่ยม ใช้เฉดสีจากอาร์ตเดิมและตรวจ Idle 8 วินาทีใน Blockbench เก็บโมเดลกับ PNG วัสดุใน `assets/models/NatureKit/`
- 2026-11-28T15:24:36+07:00 — C9 สร้างรายการ 05 `Prop_FishCounter` มีเคาน์เตอร์ไม้ กันสาดคอรัลสลับครีม ลังปลาแช่น้ำแข็ง 2 ลัง ถังเกลือ และตาชั่งทองเหลือง รวม 1,763 สามเหลี่ยม ตรวจ Idle ตาชั่ง 8 วินาทีและเก็บโมเดลกับ PNG วัสดุใน `assets/models/FishMarket/`
- 2026-11-28T15:30:47+07:00 — C9 สร้างรายการ 06 `Prop_ForgeStation` แยกแท่นทั่งบนตอไม้ เตาหิน และราวเครื่องมือหลอมคันเบ็ด รวม 1,436 สามเหลี่ยม ตรวจ Idle ไฟในเตา 8 วินาที เก็บโมเดลกับ PNG วัสดุและถ่านเรืองแสงใน `assets/models/ForgeStation/`
- 2026-11-28T15:32:57+07:00 — C9 ลบกลุ่ม `Ember_Flicker` และเปลวไฟจาก `Prop_ForgeStation` พร้อมเอาคลิป Idle ที่ใช้กับกลุ่มนั้นออก เก็บถ่านเรืองแสงที่ก้นเตาและลดโมเดลเหลือ 1,336 สามเหลี่ยม
- 2026-11-28T15:39:07+07:00 — C9 สร้างรายการ 07 `Prop_QuestBoard` กระดานไม้สนซีดาร์ หลังคามุงฟาง ใบประกาศ 4 ใบ และโคมแขวน รวม 814 สามเหลี่ยม ตรวจ Idle 8 วินาที เก็บโมเดลกับ PNG วัสดุและโคมใน `assets/models/QuestBoard/`
- 2026-11-28T15:49:37+07:00 — C9 ลดกระดานเควสต์จาก 814 เหลือ 480 สามเหลี่ยม ใช้ Cube 10 ชิ้นกับสันหลังคา โครง และเสา ตัดหมุดเล็กและลดขอบย่อยของหลังคา พร้อมเพิ่มกฎ Cube และ Mesh สำหรับโมเดล Roblox ใน `AGENTS.md`
- 2026-11-28T15:49:37+07:00 — C9 ข้ามคิว NPC และสร้างรายการ 11 `Prop_Altar_PearlRaft` ครบแพไม้ Cube 13 ชิ้น ถังพยุง ฝาหอยเปิด ลูกแก้ว ตาข่าย และโคมทุ่น รวม 2,194 สามเหลี่ยม ตรวจ Idle 8 วินาทีและเก็บโมเดลกับ PNG 2 ไฟล์ใน `assets/models/AltarPearlRaft/`
- 2026-11-28T15:57:09+07:00 — C9 ปรับ `Open_Clam_Shell` โดยเทียบสเกลและโทนขอบกับ `assets/models/AltarHub/Prop_Altar_Moonpool.bbmodel` ฝาบนกับฝาล่างป่องด้านนอกและเว้าด้านใน ขอบม้วนสีทองอ่อน ตรวจระยะลูกแก้วตลอด Idle แล้ว โมเดลรวม 2,358 สามเหลี่ยม
- 2026-11-28T16:23:29+07:00 — C9 ชีตอ้างอิง `Boss_Naga` สำหรับ Naga Tide ใช้พญานาค Low Poly สีเขียวมรกต เขาทอง และสันคอสีมิ้นต์ วางมุมหน้า หลัง ซ้าย และเฉียงในแถวเดียว โดยใช้ฐานคอแทนระดับผิวน้ำเพื่อให้เห็นรูปทรงสำหรับขึ้นโมเดล เก็บที่ `assets/models/BossNaga/Boss_Naga_turnaround.png`
- 2026-11-28T18:45:00+07:00 — ออกแบบแปลนแมพ 2D Top-Down ธีม Minimal Light ใน `docs/map/starter_raft_and_world_plan.html` (พร้อมภาพ `plan_island1_raft.png`, `plan_world_roadmap.png`, `plan_specs_table.png`): กำหนดเกาะที่ 1 เป็นแพลอยน้ำระดับ +1.2 st (ท่าเรือ +0.5 st) ขอบตกปลาเตี้ย 0.25 st และเสาเชือกเตี้ย 0.9 st ขนาดรวม 174 x 142 studs รองรับระบบปัจจุบันและอนาคต (Market/Forge, Altar, Aquarium Pool, Rebirth Shrine, Trade Plaza, Alchemy Bench, Boat Slips) เชื่อมกับแผนที่ใหญ่โรดแมพ Single-World Open Sea Ring 0–3 (16,000 x 16,000 st)
- 2026-11-28T20:49:00+07:00 — จัดทำคลัง Prompt สำหรับเจนภาพแปลนเกาะ 3/4 Bird's-Eye Diorama และ Concept Art 16:9 ครบทั้ง 6 เกาะ/โซน (Driftwood Haven, Coral Atoll, Bamboo Drift Market, Sky Lantern Sanctum, Basalt Storm Spire, Abyssal Trench & Void Maw) พร้อมภาพกิจกรรมกลางทะเลใน `docs/map/ISLAND_CONCEPT_PROMPTS.md` โดยล็อกสไตล์ Cozy Lake Low-Poly Roblox-friendly และ Universal Negative Prompt เดียวกันทั้งหมด
- 2026-11-28T20:54:59+07:00 — ใช้แปลน Driftwood Haven เป็นฐานสำหรับภาพมุมสูง และใช้ภาพมุมสูงเป็นภาพอ้างอิงตอนสร้างมุมมองจากท่าเรือใต้ เพื่อให้ลานเข็มทิศและแพแต่ละโซนอยู่ตำแหน่งเดียวกันทั้งสองภาพ [ภาพมุมสูง 1A](map/driftwood_haven_1a_overview.png) และ [ภาพจากท่าเรือใต้ 1B](map/driftwood_haven_1b_environment.png)
- 2026-11-28T21:01:32+07:00 — ปรับผังภาพอ้างอิง Driftwood Haven ให้แพแต่ละส่วนเยื้องกัน ขยายลานพื้นไม้เรียบต่อเนื่องถึงทางเดินริมน้ำกับลานชมวิวฝั่งซ้าย และเยื้องท่าเรือไปด้านขวาล่าง [ภาพมุมสูง 1A](map/driftwood_haven_1a_overview_v2.png) และ [ภาพจากท่าเรือ 1B](map/driftwood_haven_1b_environment_v2.png)
- 2026-11-28T21:05:55+07:00 — ภาพอ้างอิง Coral Atoll ใช้หาดรูปเสี้ยวเปิดอ่าวทางใต้ วางแนวปะการังขนาบช่องเรือเข้าอ่าว และร่นแคมป์จากแนวหาดให้เดินต่อถึงประภาคารบนแหลมหินฝั่งตะวันออกได้ [ภาพมุมสูง 2A](map/coral_atoll_2a_overview.png) และ [ภาพจากท่าเรือ 2B](map/coral_atoll_2b_environment.png)
- 2026-11-28T21:09:43+07:00 — ภาพอ้างอิง Bamboo Drift Market จัดร้านขายปลา ร้านเหยื่อ และจุดแลกของไว้ตามขอบลานไม้ไผ่ วางแพตกปลาแปดเหลี่ยมฝั่งซ้ายและช่องจอดเรือฝั่งขวา [ภาพมุมสูง 3A](map/bamboo_drift_market_3a_overview.png) และ [ภาพจากท่าเรือ 3B](map/bamboo_drift_market_3b_environment.png)
- 2026-11-28T21:14:23+07:00 — ภาพอ้างอิง Sky Lantern Sanctum วางตาน้ำคริสตัลด้านซ้ายให้ไหลผ่านรางหินลงบ่อกลางเกาะ แล้วล้นเป็นน้ำตกที่ขอบเกาะ เว้นลานหินให้เดินเชื่อมศาลาปรุงยากับแท่นหลอมด้านขวา [ภาพมุมสูง 4A](map/sky_lantern_sanctum_4a_overview.png) และ [ภาพจากสะพาน 4B](map/sky_lantern_sanctum_4b_environment.png)
- 2026-11-28T21:23:40+07:00 — ภาพอ้างอิง Basalt Storm Spire วางแอ่งน้ำร้อนกลางยอดบะซอลต์สองฝั่ง ใช้ทางไม้เลียบอ่าวเชื่อมลานตกปลากับบันไดขึ้นหอพายุบนยอดที่เตี้ยกว่าทางขวา [ภาพมุมสูง 5A](map/basalt_storm_spire_5a_overview.png) และ [ภาพจากลานตกปลา 5B](map/basalt_storm_spire_5b_environment.png)
- 2026-11-28T21:26:27+07:00 — ภาพอ้างอิง Abyssal Trench & Void Maw เว้นช่องกลางวงซากหินด้านใต้เป็นทางเรือเข้า จัดท่าตกปลาเลียบร่องน้ำทั้งสองฝั่ง และยกแท่นอัญเชิญด้านเหนือให้เห็นจากท่า [ภาพมุมสูง 6A](map/abyssal_trench_void_maw_6a_overview.png) และ [ภาพจากท่าตกปลา 6B](map/abyssal_trench_void_maw_6b_environment.png)
- 2026-11-28T21:30:36+07:00 — ภาพเสริม Naga Tide & Boat Fishing ใช้ทุ่นกับสายเบ็ดแสดงจุดเหวี่ยงจากเรือที่ทอดสมอ ให้หอประภาคาร Coral Atoll และน้ำตก Sky Lantern Sanctum เป็น Landmark ไกลบนขอบฟ้าคนละฝั่ง [ภาพกิจกรรมกลางทะเล](map/naga_tide_7_boat_fishing.png)
- 2026-11-28T22:38:34+07:00 — บันทึกผังพื้นที่จากภาพอ้างอิงชุดล่าสุด รวม Driftwood Haven v2 ที่ใช้ลานไม้โล่งและท่าเรือเยื้องตะวันออกเฉียงใต้ พร้อมทางเข้า ทางเดิน และพิกัดอ้างอิงจากโรดแมพ [World Layout Handoff](map/HANDOFF_ISLAND_LAYOUTS.md)
- 2026-11-28T19:57:29+07:00 — C1 เตรียมไอคอน NagaHatchling พาสเทล PNG โปร่งใส 512×512 จากไฟล์ต้นฉบับของผู้ใช้ใน `assets/upload/2026-11-28_naga_hatchling/` สคริปต์ `tools/art/upload_naga_hatchling.py` ตั้งค่าเริ่มต้นเป็น Image เพื่อรับ Image ID โดยตรง และรับคีย์จาก `ROBLOX_API_KEY` หรือช่องป้อนแบบซ่อน
- 2026-11-28T21:08:00+07:00 — C9 เพิ่มสเปกและพรอมต์โมเดล 3D สำหรับ `Prop_AquariumPool` (Aquarium Sea-Pen & Pearl Totem, Zone C2) ลงใน `docs/MODEL_3D_SHEETS_PROMPTS.md` หมวด B ข้อ 5 รองรับผังแพ 40 x 24 st (บ่อน้ำเปิด 20 x 12 st) และระบบ Aquarium (`StartSlots = 3`, `MaxSlots = 12`) ตาม `GameConfig.Aquarium` และสไตล์ Moonpool 128x128
- 2026-11-28T21:28:00+07:00 — C9 สร้างโมเดล `Prop_AquariumPool` ใน Blockbench ตามแนว Moonpool (Cube 54 ชิ้นสำหรับกรอบแพ 40 x 24 st / บ่อเปิด 20 x 12 st / คานล่าง / เสาโคม 4 มุม และ Mesh 11 ชิ้นสำหรับทุ่นมุม เชือกพันเสา โคมแขวน ตาข่าย ผิวน้ำ กอบัว แท่นหินหอยทองเหลือง และไข่มุกลอยพร้อมวงแหวน) รวม 2,236 faces (3,924 tris, 0 n-gons/open/non-manifold) ใช้เทกซ์เจอร์ 128x128 3 แผ่น พร้อม `animation.Idle` 8 วินาที และแก้ปัญหา element ซ้ำใน Outliner เรียบร้อย เก็บที่ `assets/models/AquariumPool/Prop_AquariumPool.bbmodel`
- 2026-11-28T21:57:02+07:00 — C9 [Tile Water ของ Driftwood Haven](map/tile_water_design.html) ใช้ผิวน้ำ Terrain ต่อเนื่องที่ Y = 0 วางตามกริด 128 × 128 studs ให้ความลึกของพื้นทรายช่วยไล่โทน ลดแรงสะท้อนกับความสูงคลื่นเพื่อให้ทุ่นเด่น และใช้สีเขียวเรืองกับวง Naga Tide เฉพาะจุดเกิดกิจกรรม
- 2026-11-28T22:09:27+07:00 — C9 วาด [Color Map ของ Tile Water](../assets/materials/TileWater/Color.png) ด้วย ImageGen ในตัวเป็น PNG 1:1 ขนาด 1254 × 1254 px ใช้ลายแสงนุ่มสีฟ้าอมเขียว แยกไฟล์ภาพเพื่อเปลี่ยนผ่านช่อง Color ของ MaterialVariant `TileWater` โดยคงค่าเริ่มต้น `StudsPerTile = 32` ชีตดูตัวอย่างสลับภาพเดี่ยวและปูซ้ำได้พร้อมกัน

<details>
<summary>พรอมต์ ImageGen สำหรับ Tile Water Color Map</summary>

```text
Use case: stylized-concept. Create exactly one game-ready tileable albedo texture for the Calm Bay water material in Aura Fishing, a cozy stylized Roblox fishing game. Output an exact square 1024 by 1024 image, 1:1 ratio, orthographic straight down. Single tile of a continuous flat surface filling the whole canvas edge to edge.

Warm inviting shallow lagoon water in muted teal and turquoise, roughly #2297AD as a base with muted sea-glass mint highlights around #75D8D3. Hand-painted low-poly friendly art direction. Sparse, soft, organically branching curved caustic ribbons, with rounded irregular cells and restrained contrast. A few broad softly shaded lobes suggest slow ripples. Keep the brushwork readable at gameplay distance and the pattern density and mean luminance homogeneous over the entire square. The overall surface is calm, clear and quiet enough for an orange fishing bobber to read in front. Opaque RGB albedo. Use only soft tonal shading with no dominant light direction.

Design as a periodic seamless PBR color map: the left edge exactly flows into the right edge, the top exactly flows into the bottom edge, including line shape and background color, with continuity at all four corners, as if painting on a wraparound toroidal canvas. Draw the caustic branches crossing and continuing across opposing edges. Only one repeat unit. No central focus, no border or fading around edges, no grid, no seam, no prominent white reflections, no foam, no gradient across the whole square, no glow, no islands, no shoreline, no props, no text, no horizon, no perspective, no shadows, no product presentation, no spritesheet.
```

</details>

- 2026-11-28T22:17:48+07:00 — C9 เพิ่ม Tile Water โทนสดใส 4 แบบด้วย ImageGen ในตัว ใช้ขนาด 1254 × 1254 px เท่ากันเพื่อสลับในชีตได้ ผู้ใช้เลือก Sunny Turquoise สำหรับ Driftwood Haven จัดสำเนา RGB จากไฟล์ต้นทางไว้ใน [ชุดเตรียมอัปโหลด](../assets/upload/2026-11-28_tile_water/TileWater_SunnyTurquoise_Color.png) สำหรับช่อง Color ของ `TileWater`

<details>
<summary>พรอมต์ ImageGen สำหรับ Tile Water โทนสดใส</summary>

```text
Use case: stylized-concept. Asset type: replaceable tileable water material albedo.
The attached image is the original albedo Color Map for Aura Fishing. Create one brighter alternate Color Map for the same cozy stylized fishing game. Keep a single complete 1:1 square water texture, exact top-down view, full-bleed coverage, opaque RGB, softly hand-painted stylized brushwork, and the reference's useful consistency of scale and energy. Keep the colors light enough to look sunny, with restrained local contrast so an orange bobber stays legible. Use a true two-axis periodic pattern with no discontinuity: the last pixel row flows into the first row, the last column flows into the first column, and lines continue across edges and corners. Use similar luminance and visual density everywhere with no focal point. Only the texture tile, not a picture of water. No border, no foam streaks, no lens glints, no land, no objects, no sun disc, no gradient across the full tile, no text, no frame, and no sample grid.

Variant Sunny Turquoise. Shift the lagoon water to noticeably brighter vivid tropical turquoise, base #44C6D3 and soft aqua shadows #269DB4. Calm wide, irregular cells bordered with mint-white #A4EFE3 caustic ribbons, slightly brighter than the reference but soft and evenly distributed. Midday clear water and warm friendly lighting.
Variant Mint Shoal. Shift the water to unmistakable fresh pastel mint seafoam with a green-leaning base #70D9BD, slightly deeper jade-aqua #3FB8A8, and soft pale green-pearl caustics #CEF2D2. Use delicate softly rounded small branches interspersed with clearer open water. A sheltered shallow cove, bright but gentle, with a naturally lighter green palette than the other water styles.
Variant Sky Ripple. Shift the dark teal reference to a visibly clearer cool blue, saturated spring sky blue #58B8EC and light azure #409FD7, with silver-blue #B9E7FA accents. Stretch the softly curved caustic cells into broad, gently elongated uneven ripple shapes with mostly open blue between them. Read as bright blue water, with scarcely any green tint.
Variant Peach Lagoon. Create an airy aqua lagoon in bright sea-glass turquoise #60C8CC and pale teal #48B5BE, distinguished by soft pale-apricot #F7C9A9 and cream #FDE6CA reflections threaded through some of the narrow caustic lines. Keep most of the surface aqua, with the warm accents diffused and distributed throughout the tile like sunlight. No pink water patches and no landscape lighting gradient.
```

</details>

- 2026-11-29T01:45:00+07:00 — C9 คัดรายการปลาจริง 30 ชนิดตาม `src/shared/Config/Fish.luau` จาก `assets/art/fish/` (คัดไฟล์ที่ไม่ใช่ตัวปลาออก 7 ไฟล์ ได้แก่ `MysteryFish`, `deco_bubbles`, `deco_seaweed`, `mut_glowing`, `mut_golden`, `mut_sunforged`, `mut_voidtouched`) เพื่อจัดทำชุด Prompt สำหรับ Image-to-3D AI พร้อมคำเตือนจุดระวังเฉพาะตัว (`BubbleCarp` ไม่เอาฟองหน้าปาก, `VoidKoi` ไม่เอาควันลอย, หนวดแมงกะพรุน/ครีบต้องมีความหนา) และ Path รูปอ้างอิงทุกตัวใน `docs/FISH_3D_AI_PROMPTS.html` และ `docs/FISH_3D_AI_PROMPTS.md`
