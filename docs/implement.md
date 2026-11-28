# แผนสถาปัตยกรรมและแนวทางการสร้างโลก Open World Sea (`docs/implement.md`)

> **สถานะเอกสาร:** Blueprint สำหรับอ่านและตัดสินใจร่วมกัน (ยังไม่มีการแก้โค้ดหรือแก้ไฟล์แมปใดๆ ตามคำสั่ง)
> **เป้าหมาย:** ออกแบบระบบ **Single-World Open Sea** ใน Roblox Studio 1 Place (ไม่มีการ Teleport ข้าม Server) ที่รองรับการขับเรือเดินทางไปเกาะต่างๆ ทำ Activity หลากหลาย ในโลกทะเลกว้างและลึกสุดลูกหูลูกตา พร้อมขอบเขตการ Optimize ที่ชัดเจนและเชื่อมกับโครงสร้างโปรเจกต์ **Aura Fishing** ปัจจุบัน

---

## 1. ภาพรวมและแนวคิดหลัก (Core Mental Model)

คำถามแรกที่ต้องเคลียร์ให้ขาดก่อนปั้นแมปหรือเขียนโค้ด Open World บน Roblox คือ **"ใครถืออะไรอยู่ และโลกยังเดินต่อได้ยังไงโดยไม่ต้องโหลดทั้งหมด?"**

คำตอบคือต้องแยกโลกออกเป็น **2 ชั้น (Two-Layer World Architecture)**:

```
+-----------------------------------------------------------------------+
|  LAYER 1: SERVER WORLD SIMULATION (ตรรกะโลกทั้งหมด — เบาและคงอยู่ 100%) |
|  - พิกัดเกาะทั้งหมด + Bounding Box ของ FishingZone (Config/Locations)  |
|  - สภาพอากาศ, เวลากลางวัน/กลางคืน, Naga Tide, Hotspots, Boss Timer     |
|  - สถานะเรือทุกคัน, ตำแหน่งผู้เล่น, NPC / ร้านค้า / เควสต์                |
|  - ไม่สนใจกราฟิก ไม่อัปเดตพร็อพตกแต่ง (ใช้ RAM ฝั่ง Server ต่ำมาก)        |
+-----------------------------------------------------------------------+
                                   |
        Stream / Replicate เฉพาะสิ่งที่อยู่ในระยะของ Player แต่ละคน
                                   v
+-----------------------------------------------------------------------+
|  LAYER 2: CLIENT RENDERING & STREAMING (สิ่งที่ตาผู้เล่นเห็น — โหลดเท่าที่ใช้) |
|  - รอบตัวผู้เล่น/เรือ: โหลด Terrain, Collision, NPC, Props เต็มรูปแบบ     |
|  - ระยะไกลบนเส้นขอบฟ้า: เห็นเงาเกาะ/ประภาคาร (SLIM / Silhouette LOD)     |
|  - เกาะที่อยู่คนละฟากทะเล: Unload (Stream Out) ออกจาก RAM มือถือทันที     |
|  - ของตกแต่งเบาๆ (ต้นไม้ไหว, ฝูงปลา, ฟองน้ำ): Client เปิด-ปิดเองตามระยะ  |
+-----------------------------------------------------------------------+
```

### สิ่งที่เกิดขึ้นจริงในมุมมองผู้เล่น
1. โลกมีเพียง **1 เวิลด์เดียวกัน (Single Place)**: ทุกคนอยู่ในเซิร์ฟเวอร์เดียวกัน ขับเรือสวนกันกลางทะเลได้ เห็นเพื่อนตกปลาหรือล่าบอสพร้อมกันได้
2. **โลกดำเนินไปตลอดเวลา**: แม้ผู้เล่นจะอยู่เกาะ A แต่ Server ยังคำนวณเวลากลางวัน/คืน จุด `Naga Tide` เกิดที่เกาะ C หรือเรือผู้เล่นอื่นที่กำลังแล่นอยู่อีกฟากได้ตลอด
3. **การโหลดตามการเดินทาง (Progressive Loading)**: ขณะขับเรือออกจากเกาะ A -> เกาะ A ค่อยๆ ถูกคืนหน่วยความจำ (Stream Out) -> เหลือเพียงภาพโครงร่างไกลๆ บนเส้นขอบฟ้า -> เกาะ B ที่กำลังแล่นเข้าไปหาค่อยๆ โหลดรายละเอียดขึ้นมาแบบไร้รอยต่อ

---

## 2. เปรียบเทียบ "ท่า" ในการทำ Open World บน Roblox Studio

ในการทำระบบทยอยโหลดแผนที่ใน Roblox มี 3 แนวทางหลัก ข้อดี-ข้อเสียต่างกันมาก:

| แนวทาง | วิธีการทำงาน | ข้อดี | ข้อเสีย / กับดักที่ต้องระวัง | เหมาะกับ |
| :--- | :--- | :--- | :--- | :--- |
| **ท่าที่ 1: Native `StreamingEnabled`** | เปิด `Workspace.StreamingEnabled = true` ให้ Engine ของ Roblox จัดการโหลด-ถอด Terrain และ Model รอบตัวผู้เล่นอัตโนมัติ | 1. ปลอดภัยจากโปร (Server กับ Client มีพื้นชนตรงกัน)<br>2. รองรับ `Workspace.Terrain` เต็มระบบ<br>3. มี `SLIM` ทำโมเดลหยาบระยะไกลให้อัตโนมัติ<br>4. จัดการ RAM มือถือให้เอง | 1. ถ้าไม่ตั้ง `ModelStreamingMode` ดีๆ เรือหรือเกาะอาจโหลดครึ่งๆ กลางๆ<br>2. สคริปต์ Client ห้ามเรียก `workspace.Map.X` ตรงๆ เพราะของไกลจะยังไม่โหลด (`nil`)<br>3. Terrain น้ำลึกทั้งแผ่นยังกิน Memory ถ้าปั้นหนาเกินไป | เกม Open World ที่ใช้ Terrain + เกาะ + เรือ |
| **ท่าที่ 2: Custom Client Chunk (`ReplicatedStorage` -> `Workspace`)** | เอาเกาะทั้งหมดใส่ `ReplicatedStorage` แล้วเขียนสคริปต์ฝั่ง Client `Clone` ย้ายเข้า `Workspace` เฉพาะเกาะที่อยู่ใกล้ | 1. ควบคุมลำดับการโผล่ของเกาะเองได้ 100%<br>2. ทำ Animation ตอนเกาะโผล่ได้ | 1. **กับดักใหญ่:** ของใน `ReplicatedStorage` ยังถูกโหลดเข้า RAM Client อยู่ดีตอน Join (ไม่ได้ลด RAM เท่าที่คิด)<br>2. Server ไม่เห็น Collision ของเกาะฝั่ง Client -> Raycast ตกปลา (`FishingSpot`) และ Anti-Cheat เช็กตกแมปพัง<br>3. **ใช้กับ `Terrain` ไม่ได้** | แมพขนาดกลางที่ไม่มี Terrain และเน้นสลับฉากปิด |
| **ท่าที่ 3 (แนะนำ): Hybrid Open-World** | ใช้ **Native `StreamingEnabled`** เป็นแกนหลัก + **Thin/Hybrid Ocean** + **`SLIM`/Landmark Silhouette** สำหรับขอบฟ้า + **Client-Only Micro-Dressing** | 1. Server และ Client เห็น Collision/Water/FishingZone ตรงกัน 100%<br>2. คืน RAM บนมือถือได้จริง (`Opportunistic`)<br>3. มองเห็นเงาเกาะไกลๆ ชวนสำรวจบนเส้นขอบฟ้าได้<br>4. ของตกแต่งจุกจิกไม่กิน Network Bandwidth | ต้องวางโครงสร้าง Folder, Tag และเขียนสคริปต์ฝั่ง Client แบบ Streaming-Safe ตั้งแต่ต้น | **เกมตกปลา/ขับเรือ Open World ระดับ Production** |

---

## 3. เจาะลึกโจทย์สำคัญ: ทะเลกว้าง + น้ำลึกสุดลูกหูลูกตา (Ocean & Abyssal Depth)

นี่คือจุดที่คนทำ Open World บน Roblox พลาดบ่อยที่สุดจนเกมแลคหรือแครชบนมือถือ

### 3.1 กับดัก Voxel ของ Roblox Terrain
`Workspace.Terrain` ของ Roblox เก็บข้อมูลเป็นลูกบาศก์ Voxel ขนาด **`4 x 4 x 4` studs** (1 Voxel = 64 ลูกบาศก์ studs)
ลองคำนวณดูถ้าเผลอถมทะเลแบบตรงไปตรงมา:
- สมมติสร้างทะเลกว้าง `16,000 x 16,000` studs (`4,000 x 4,000` voxels)
- แล้วถม `Enum.Material.Water` ลึกลงไป `400` studs (`100` voxels)
- **จำนวน Voxel = `4,000 x 4,000 x 100` = `1,600,000,000` (1.6 พันล้าน Voxels!)**
- ผลลัพธ์: ไฟล์แมป `.rbxlx` ใหญ่เกินรับไหว, Server RAM บวมตั้งแต่เปิดห้อง, Client มือถือโหลดไม่จบหรือเด้งหลุด (และ API `Terrain:ReadVoxels` / `WriteVoxels` ยังจำกัดสูงสุดแค่ `4,194,304` voxels ต่อหนึ่งคำสั่ง)

### 3.2 ข้อเท็จจริงสำคัญของเกมแนว Fishing RPG
ใน **Aura Fishing** ปัจจุบัน:
- ความลึกของสายเบ็ด (0m ถึง 1,000m+ เช่น Abyss Line / Star Line ใน `Config/Locations.luau`) **เป็นความลึกเชิง Gameplay** ที่คำนวณจาก Slider และ Stat
- ระบบตกปลา (`src/shared/FishingSpot.luau`) ยิง Raycast ลงผิวน้ำเช็กแค่ **`hit.Material == Enum.Material.Water`** ที่ผิวน้ำด้านบน ไม่ได้ต้องการน้ำลึก 1,000 studs จริงๆ ใต้ท้องเรือ!
- สิ่งที่ผู้เล่นต้องการจาก "น้ำลึกมาก ๆ สุดท้องโฮลึกตา" คือ:
  1. ขับเรือออกนอกฝั่งแล้วมองลงไปในน้ำเห็น **ความเวิ้งว้าง มืดลึก ไม่มีก้นตื้นๆ มาขวางตา**
  2. เวลาตกน้ำหรือดำน้ำลงไป รู้สึกถึง **ความลึก มืด และน่าเกรงขามของท้องทะเลลึก**
  3. ขอบทะเลกลืนไปกับท้องฟ้า ไม่อยากเห็น "ขอบสี่เหลี่ยมตัดขาด" ของแผ่นน้ำ

### 3.3 สองแนวทางสร้างทะเลกว้าง + ลึกสุดตา โดยไม่กินพื้นที่

#### ตัวเลือก A: Thin Terrain Water Crust + Abyssal Void Illusion (ทำไว เข้ากับโค้ดเดิม 100%)
1. **ปูผิวน้ำบางๆ แค่เปลือกบน (Surface Crust):**
   - ถม `Enum.Material.Water` ความหนาเพียง **`12 - 16 studs`** (3-4 Voxels: เช่น `Y = 0` ลงไป `Y = -16`)
   - ประหยัด Voxel ลงได้ **25-30 เท่า** ทันที เมื่อเทียบกับการถมลึก 400 studs
   - ใต้ `Y = -16` ลงไป **ปล่อยเป็นอากาศ (`Air`) ไม่ต้องถมดิน/ทราย** ยกเว้นบริเวณรอบเกาะหรือโซนน้ำตื้น
2. **สร้างความลึก "สุดลูกหูลูกตา" ด้วยแสง หมอก และ Abyssal Floor ปลอม:**
   - ตั้ง `Terrain.WaterTransparency` ให้อยู่ช่วง `0.15 - 0.30` และ `Terrain.WaterColor` เป็นน้ำเงินเข้มอมเขียวลึก
   - วางแผ่น Mesh/Part ขนาดใหญ่สีน้ำเงินดำ (ไม่กี่ชิ้น, `CanCollide = false`, `CastShadow = false`) ลึกลงไปใต้ผิวน้ำ เช่น `Y = -120` ถึง `-180` เพื่อไม่ให้มองทะลุลงไปเห็น Skybox ด้านล่างเวลาตั้ง WaterTransparency สูง
   - **Underwater Dynamic Fog (Client Controller):** เมื่อกล้องผู้เล่น (`Camera.CFrame.Position.Y`) ต่ำกว่า `Y = 0`:
     - สลับค่า `Atmosphere` / `Lighting.FogEnd` เป็นโหมดใต้น้ำทันที (เช่น ยิ่งลึก `Y` ยิ่งต่ำ -> หมอกใต้น้ำยิ่งทึบและมืดลงเรื่อยๆ จากฟ้าใส -> น้ำเงินเข้ม -> ดำสนิทภายในความลึก 40 studs)
     - ผลลัพธ์คือคนเล่นจะรู้สึกเหมือนทะเลลึกหลายพันเมตร ทั้งที่ใช้ความหนา Water Voxel แค่ 16 studs!
   - **Pocket Deep Trenches:** ถ้ามีเกาะหรือร่องน้ำที่อยากให้ผู้เล่นดำน้ำลงไปสำรวจซากปรักหักพังจริงๆ ค่อยเจาะ Water Volume ลึกลงไปเฉพาะโซนนั้น (เช่น รัศมี 250 studs ลึก 120 studs) ไม่ต้องเจาะทั้งมหาสมุทร
3. **ข้อดีของตัวเลือก A:**
   - ระบบว่ายน้ำของ Roblox ทำงานอัตโนมัติ
   - `FishingSpot.WaterAt` ที่เขียนไว้ในโปรเจกต์ปัจจุบันใช้งานต่อได้ทันทีโดยไม่ต้องรื้อ

#### ตัวเลือก B: Skinned Mesh / `EditableMesh` Ocean (คลื่นสมจริง + ใช้พื้นที่เกือบศูนย์)
1. **ผืนทะเลเดียวตามตัวผู้เล่น (Camera-Following Wave Grid):**
   - สร้างแผ่น Mesh ที่มี Bone Grid หรือ `EditableMesh` เพียง 1 ชุด ขนาดพอคลุมระยะสายตา (เช่น `4,000 x 4,000` studs ที่ละเอียดใกล้ตัวและหยาบไกลตัว)
   - ใช้สคริปต์ฝั่ง Client เลื่อนตำแหน่ง Grid ตามแกน XZ ของกล้อง (Snap ตามขนาดช่อง Grid เพื่อไม่ให้ลาย Texture สั่น) และขยับ Vertex สูง-ต่ำด้วยสูตรคณิตศาสตร์ **Gerstner Waves** โดยอิง `workspace:GetServerTimeNow()`
2. **ข้อดี:**
   - **กิน RAM น้อยที่สุดในทุกวิธี** ต่อให้โลกกว้าง `20,000 x 20,000` studs ก็ใช้ผืนน้ำขนาดเท่าเดิม ไม่กิน Voxel เลยสักก้อน
   - มีคลื่นทะเลพัดขึ้นลงจริง เรือโคลงเคลงตามลูกคลื่นได้สวยระดับเกม AAA
3. **ข้อควรระวัง (งานเพิ่มที่ต้องแลก):**
   - Roblox ไม่มีระบบว่ายน้ำบน Mesh -> ต้องเขียน Custom Swimming + น้ำหนักลอยตัว (Buoyancy) เองทั้งหมด
   - ต้องแก้ `FishingSpot.WaterAt` จากการเช็ก `Enum.Material.Water` เป็นการคำนวณระดับน้ำ `OceanMath.GetWaveHeight(x, z, t)` แทน (ยกเว้นบ่อน้ำบนเกาะที่ยังใช้ Terrain Water ได้)

#### ทริคซ่อนขอบทะเลทั้งสองแบบ (Infinite Horizon)
- ใช้ `Lighting.Atmosphere` (`Density`, `Offset`, `Haze`) กลืนผิวน้ำระยะไกลเข้ากับสีฟ้า/สีหมอกของ Skybox (ลักษณะเดียวกับที่ `tools/map/boardwalk.luau` วางฐานไว้แล้ว)
- วางขอบเขตโลก (`PlayArea` ใน `src/shared/PlayArea.luau`) ไว้ที่รัศมีนอกสุดด้วยเอฟเฟกต์ "พายุ/กระแสน้ำวน" ที่พัดเรือและผู้เล่นหันหัวกลับอย่างนุ่มนวล

---

## 4. การออกแบบ "เกาะ 2 ประเภท" ให้โหลดเบาและไม่พังตอน Stream

### 4.1 เกาะประเภทที่ 1: เกาะที่มี Terrain ผุดขึ้นมาจากพื้นทะเล (Seabed-Grounded Terrain Islands)

**ปัญหาที่พบบ่อย:**
- ถม Terrain เป็นภูเขาตันๆ จากก้นทะเล `Y = -200` ขึ้นมา `Y = +120` -> พื้นที่ตันด้านในที่ผู้เล่นไม่มีวันเข้าไปเห็นจะถูกเก็บเป็น Voxel เปล่าๆ มหาศาล
- ลาก Terrain กว้างเกินความจำเป็นเพื่อทำชายฝั่ง

**วิธีออกแบบที่ถูกต้อง:**
1. **ทำฐานตื้น + เปลือกกลวง (Hollow / Thin-Shell Terrain):**
   - ไม่ต้องลากตอ Terrain ยาวลงไปก้นทะเล 300 studs! ให้ปั้นฐานเกาะลงไปลึกแค่ `Y = -36` ถึง `-48` (พ้นระยะที่มองเห็นจากผิวน้ำและเข้าใกล้แนวหมอกใต้น้ำพอดี)
   - ใช้เครื่องมือ/สคริปต์ **Voxel Thinning** เจาะเนื้อดิน/หินที่อยู่ลึกเข้าไปด้านในภูเขาออกให้เหลือเพียง "เปลือกหนา 2-3 Voxels (8-12 studs)" เพื่อลดจำนวน Voxel ในไฟล์แมปลง 60-80%
2. **ผสม Terrain + Modular `MeshPart` (สูตรมืออาชีพ):**
   - ใช้ **Terrain** เฉพาะพื้นผิวที่ตัวละครเดิน (ชายหาด, ทางลาด, เนินหญ้า)
   - ใช้ **`MeshPart`** สำหรับหน้าผาหินชัน, โขดหินริมทะเล, รากไม้, ท่าเรือ, อาคาร -> ทำ Mesh หลักแค่ 6-12 ชิ้นแล้วหมุน/ย่อขยายซ้ำ (GPU Instancing ทำให้ Draw Call ต่ำมากและโหลดไว)
3. **กฎเหล็กของ Terrain:**
   - Terrain ใน `Workspace.Terrain` **ไม่สามารถย้ายเข้า `ReplicatedStorage`, หมุน, หรือเคลื่อนที่ระหว่างเล่นได้** ดังนั้นเกาะที่ใช้ Terrain ต้องอยู่กับที่ถาวร และปล่อยให้ `StreamingEnabled` ทยอย Stream เข้า-ออกตามระยะทาง

### 4.2 เกาะประเภทที่ 2: เกาะที่ลอยน้ำอยู่ (Floating Islands)

คำว่า "เกาะที่ลอยน้ำอยู่" สามารถออกแบบได้ 2 รูปแบบย่อย ซึ่งใช้วิธีสร้างต่างกัน:

#### แบบ 2A: เกาะลอยบนผิวน้ำ / เกาะแพ / เกาะเคลื่อนที่ได้ (Surface-Floating / Dynamic Islands)
*(ตัวอย่าง: เกาะแพตลาดกลางน้ำ, เกาะหลังเต่า/วาฬยักษ์ที่ว่ายวนทะเล, เกาะอีเวนต์ที่โผล่แล้วหาย)*
- **ห้ามใช้ `Terrain` เด็ดขาด** (เพราะ Terrain ขยับไม่ได้และ Weld กับเรือ/โมเดลไม่ได้)
- **วิธีสร้าง:** สร้างด้วย `Model` + `MeshPart` / `Part` ทั้งหมด
- **การ Streaming:** ตั้ง `Model.ModelStreamingMode = Enum.ModelStreamingMode.Atomic` เพื่อให้มาทั้งเกาะ ไม่ขาดหายเป็นท่อน
- **การเคลื่อนที่/โคลงตามคลื่น:**
  - ถ้าเป็นเกาะที่ "โยกเบาๆ ตามคลื่นอยู่กับที่": **ห้ามส่ง CFrame จาก Server ทุกเฟรม!** ให้ Server ส่งแค่พิกัด Anchor แล้วให้ Client ขยับภาพ (Visual Model) ตามสูตร `sin(time)` หรือ `OceanMath` 60 FPS ส่วนตัว Hitbox พื้นเดินอยู่นิ่งหรือขยับช้าๆ เฉพาะบนเรือ
  - ถ้าเป็นเกาะที่ "เคลื่อนที่เดินทางข้ามทะเล" (เช่น เกาะเต่ายักษ์): ใช้เส้นทาง Deterministic ตาม `workspace:GetServerTimeNow()` หรือส่ง Waypoint นานๆ ที แล้วคำนวณ CFrame ให้ตรงกัน

#### แบบ 2B: เกาะลอยเหนือน้ำ / ลอยกลางอากาศเหนือทะเลลึก (Hovering / Sky Islands)
*(ตัวอย่าง: เกาะหินลอยฟ้าเหนือหุบเหวมหาสมุทร, แท่นบูชาลอยน้ำไม่มีเสายันพื้นทะเล)*
- **วิธีสร้างที่ประหยัดที่สุด:**
  - ฐานหินย้อยด้านล่าง + เกาะหลักสร้างด้วย **`MeshPart` แบบ Modular** (ลด Polygon ช่วงใต้ท้องเกาะเพราะคนมองจากระยะไกล)
  - ใส่เอฟเฟกต์น้ำตกลอยฟ้า (Particle / Beam จากฐานเกาะตกลงทะเล) + หมอกคลุมฐาน ช่วยให้ดูอลังการโดยไม่ต้องปั้นรายละเอียดหนัก
  - ตั้ง `Model.ModelStreamingMode = Enum.ModelStreamingMode.Atomic` และ `Model.LevelOfDetail = Enum.ModelLevelOfDetail.SLIM`
  - ข้อดีสุดๆ ของวิธีนี้คือ: **แม้ผู้เล่นล่องเรืออยู่ห่าง 4,000 studs ก็ยังมองเห็นเกาะลอยฟ้าเป็นจุด Landmark ลอยเด่นบนท้องฟ้าได้ทันที** โดยแทบไม่กิน RAM!
- **จุดตกปลาบนเกาะลอย:** สามารถวางบ่อน้ำ `Terrain Water` แอ่งเล็กๆ ไว้บนเกาะ (หรือใช้ Part น้ำตก/สระศักดิ์สิทธิ์) แล้วครอบด้วย `FishingZone` Part แท็ก `LocationId` ใหม่ได้เลย

---

## 5. ขอบเขตการ Optimize และงบประมาณ (Budgets & Guardrails)

เพื่อไม่ให้แมป Open World บวมจนเล่นบนมือถือไม่ได้ ควรล็อกเพดานเหล่านี้ไว้เป็นกติกาของโปรเจกต์:

### 5.1 ขนาดโลกที่ปลอดภัย (Floating-Point Precision Limit)
- **Safe Zone บน Roblox:** พิกัดตั้งแต่ **`0` ถึง `±10,000` studs** (เส้นผ่านศูนย์กลาง `20,000` studs) เป็นระยะที่ตัวเลขทศนิยม (Floating-Point) ยังแม่นยำ กล้องไม่สั่น ฟิสิกส์เรือไม่เพี้ยน
- **ขนาดแนะนำสำหรับเกมนี้:** รัศมี **`7,500 - 8,500` studs** (พื้นที่ประมาณ **`16,000 x 16,000` studs**)
  - ถ้าความเร็วเรือเฉลี่ย `70 - 110 studs/s`: การขับจาก Hub กลางแมปไปเกาะไกลสุดขอบโลกใช้เวลาประมาณ `70 - 110 วินาที` (ประมาณ 1-2 นาที) และข้ามฟากโลกสุดฝั่งหนึ่งไปอีกฝั่งใช้เวลา ~2.5-4 นาที กำลังสนุก ไม่น่าเบื่อ
  - *คำเตือน:* ถ้าขยายเกิน `15,000 - 20,000` studs จาก `(0,0,0)` จะเริ่มเจอปัญหา Mesh สั่น / รอยต่อแตก / ฟิสิกส์กระตุก จนต้องเขียนระบบ **Floating Origin (ย้ายโลกทั้งใบถอยหลังเมื่อผู้เล่นเดินไกล)** ซึ่งเพิ่มความซับซ้อนในระบบ Multiplayer สูงมาก — ไม่แนะนำถ้าไม่จำเป็น

### 5.2 การตั้งค่า `Workspace` Streaming (ค่าตั้งต้นแนะนำ)
| Property | ค่าที่แนะนำ | เหตุผล |
| :--- | :--- | :--- |
| `Workspace.StreamingEnabled` | `true` | หัวใจหลักของการโหลด-ถอดเกาะและ Terrain อัตโนมัติ |
| `Workspace.StreamingMinRadius` | `128` - `192` | ระยะปลอดภัยรอบตัวละคร/เรือที่ห้ามเอาออกจาก RAM เด็ดขาด |
| `Workspace.StreamingTargetRadius` | `1024` - `1280` | ระยะที่จะพยายามโหลดเกาะ/พื้นที่รอบตัว (อย่าตั้ง 4,000+ เพราะจะโหลดหลายเกาะพร้อมกันจน RAM เต็ม) |
| `Workspace.StreamOutBehavior` | `Enum.StreamOutBehavior.Opportunistic` | บังคับคืน RAM เกาะเก่าทันทีเมื่อผู้เล่นขับเรือห่างออกมา ป้องกันมือถือแครช |
| `Workspace.StreamingIntegrityMode` | `Enum.StreamingIntegrityMode.PauseOutsideLoadedArea` | หากผู้เล่นขับเรือเร็วจัดหรือวาร์ปแล้วพื้นที่ข้างหน้ายังโหลดไม่เสร็จ จะหยุดรอโหลดสั้นๆ แทนการตกน้ำทะลุเกาะ |

### 5.3 การแบ่งชั้น Model ของแต่ละเกาะ (Island Hierarchy Blueprint)
ทุกเกาะไม่ควรโยนทุกอย่างไว้ใน Model เดียวแล้วตั้ง `Atomic` ทั้งก้อน (เพราะจะโหลดช้าและกระตุกตอนเข้าใกล้!) ให้แยกเป็น 3 ชั้น:

```
Workspace/
  World/
    Ocean/                  -- ผิวน้ำ + Abyssal Plane
    Islands/
      Island_CoralAtoll/
        Structure/          -- [ModelStreamingMode = Atomic, LevelOfDetail = SLIM]
                            -- พื้นเดิน, ท่าเรือ, หน้าผา, อาคารหลัก (ต้องมาพร้อมกันทั้งชุด)
        Landmarks/          -- [ModelStreamingMode = Persistent หรือ SLIM]
                            -- ประภาคาร/ภูเขา/เสาสูง 1-3 ชิ้นที่อยากให้เห็นเงาจากไกลสุดขอบโลก
        Props_Detail/       -- [ModelStreamingMode = Default]
                            -- ถังไม้, ม้านั่ง, ตะเกียง, รั้ว (ทยอยโหลดทีหลังได้ ไม่ขวางทางเดิน)
        Gameplay/           -- [ModelStreamingMode = Atomic]
                            -- NPC Merchant, Altar, Quest Board, ProximityPrompts, Spawn
        Zones/              -- [ModelStreamingMode = Persistent หรือ Server-side Bounds]
                            -- FishingZone parts (Invisible, CanCollide=false, CanQuery=false)
```

### 5.4 งบประมาณทรัพยากร (Resource Budget)
- **Client RAM Ceiling:** คุมภาพรวมทั้งเกมให้ต่ำกว่า **`900 MB - 1.1 GB`** (เพื่อรอดบนมือถือ RAM 2-3 GB)
- **Part Count ต่อ 1 เกาะ:**
  - เกาะเล็ก / จุดพัก / เกาะอีเวนต์: `250 - 700 Parts`
  - เกาะกลาง: `700 - 1,400 Parts`
  - เกาะหลัก (Hub / Port Town): `1,200 - 2,500 Parts`
- **Asset Reuse (Instancing):**
  - ต้นไม้ หิน รั้ว โคมไฟ ใช้ Mesh ต้นแบบชุดเดียวกันทั้งเกม เปลี่ยนแค่ขนาด/มุม/สี เพื่อประหยัด Texture Memory และ Draw Calls
- **Collision & Shadows (ตัวกิน CPU/GPU ลับๆ):**
  - ของตกแต่งที่ไม่ต้องชน (ใบไม้, เชือก, หญ้า, พุ่มไม้, ปะการังเล็ก): `CanCollide = false`, `CanQuery = false`, `CanTouch = false`, `CastShadow = false`
  - `MeshPart.CollisionFidelity`: ใช้ `Box` สำหรับกล่อง/บ้าน/เสา และ `Hull` สำหรับหิน/หน้าผา — **ห้ามใช้ `PreciseConvexDecomposition` กับของทั่วไป**
  - แสงไฟ (`PointLight`/`SpotLight`): เกาะละไม่เกิน 15-25 ดวง และปิด `Shadows = false` กับไฟตกแต่ง
- **Client-Side Micro-Dressing (ไม่วางใน `Workspace` ของ Server):**
  - หญ้าไหวตามลม, นกบินวนเหนือเกาะ, ฝูงปลาว่ายน้ำ, ละอองฟองคลื่นกระทบโขดหิน -> เก็บ Template ไว้ใน `ReplicatedStorage` ให้ Client ใช้ Object Pool สร้างเฉพาะรัศมี `150 - 250 studs` รอบกล้อง ช่วยลดการส่งข้อมูล Replication จาก Server เป็นศูนย์!

### 5.5 กฎการเขียนโค้ดเมื่อเปิด `StreamingEnabled` (Streaming-Safe Luau Rules)
1. **ห้ามเขียน `workspace.World.Islands.IslandB.Merchant` ตรงๆ ใน LocalScript:**
   - เพราะตอนผู้เล่นอยู่ที่เกาะ A เกาะ B จะยังไม่ถูก Stream ลง Client และค่าจะเป็น `nil`
   - **ให้ใช้ `CollectionService` Tag** คู่กับ `GetInstanceAddedSignal` / `GetInstanceRemovedSignal` แทน
2. **ห้ามใช้ `WaitForChild` กับของที่ไม่ใช่ `Persistent`:** เพราะอาจค้างตลอดกาลถ้าผู้เล่นยังไม่ขับเรือไปถึงเกาะนั้น
3. **การ Teleport / Fast Travel / Spawn ข้ามเกาะ:**
   - ก่อน `PivotTo` ตัวละครไปพิกัดปลายทาง Server ต้องเรียก **`player:RequestStreamAroundAsync(targetPos, 5)`** ก่อนเสมอ เพื่อโหลดพื้นและท่าเรือรอไว้ก่อนตัวละครหล่นลงไป

---

## 6. สถาปัตยกรรมระบบเรือ (Boat System & Physics)

ระบบเรือใน Open World มีปัญหาคลาสสิก 3 ข้อบน Roblox คือ: **แลคเวลาขับ, เรือหายกลางทะเลตอน Stream, และยืนตกปลาบนเรือไม่ได้** — แนวทางแก้มีดังนี้:

### 6.1 การคุมเรือและ Network Ownership
1. **Spawning:** ผู้เล่นกดคุยกับ Dockmaster / UI เรียกเรือที่ท่าเรือ -> Server สร้าง Boat Model จาก Template ใน `ServerStorage` (จำกัดผู้เล่นละ 1 ลำ ถ้าเรียกลำใหม่ให้เก็บลำเก่าอัตโนมัติ)
2. **Network Ownership (หัวใจความลื่น):**
   - ทันทีที่ผู้เล่นนั่ง `VehicleSeat` -> Server สั่ง `boat.PrimaryPart:SetNetworkOwner(driver)`
   - เครื่องคนขับจะคำนวณฟิสิกส์การเลี้ยว/เร่งทันที **0ms Input Lag**
   - เมื่อคนขับลุกจากที่นั่ง -> Server คืน Ownership หรือ Anchor เรือตามสถานะสมอ
3. **Replication Focus (กันเรือหรือน้ำหายตอนขับเร็ว):**
   - เมื่อขึ้นขับเรือ Server สั่ง `driver:AddReplicationFocus(boat.PrimaryPart)` (หรือตั้ง `driver.ReplicationFocus = boat.PrimaryPart`)
   - ตั้ง `ModelStreamingMode` ของเรือเป็น **`Enum.ModelStreamingMode.PersistentPerPlayer`** และเพิ่มคนขับ+ผู้โดยสารด้วย `boat:AddPersistentPlayer(player)` -> รับประกันว่าเรือจะไม่ถูก Stream Out หายไปต่อหน้าต่อตาแม้ขับห่างจากจุดเกิดหรือเดินออกจากเรือชั่วคราว!

### 6.2 ฟิสิกส์เรือในน้ำ (เสถียร ไม่คว่ำ ไม่เด้ง)
อย่าพึ่งแรงลอยตัวตามธรรมชาติของ Terrain Water เพียงอย่างเดียว เพราะเรือจะสั่นเวลาชนคลื่นหรือพลิกคว่ำเมื่อมีผู้เล่นหลายคนที่ยืนไม่สมดุลบนเรือ:
- **Structure มวลเดียว (`Hull`):**
  - ให้ `Hull` (ท้องเรือ/Collider หลัก) เป็นชิ้นเดียวที่มีน้ำหนักจริง (`Massless = false`)
  - พาร์ทตกแต่งทั้งหมดบนเรือ (เสากระโดง, ใบเรือ, หลังคา, ที่นั่ง, ตะเกียง) ตั้ง **`Massless = true`** -> จุดศูนย์ถ่วงต่ำและนิ่งสนิท คนกระโดดบนเรือ 10 คนเรือก็ไม่คว่ำ!
- **ชุด Constraint แนะนำ (Modern Mover Constraints):**
  - `LinearVelocity`: ขับเคลื่อนเดินหน้า/ถอยหลังบนระนาบ `XZ` (`VelocityConstraintMode = Plane`)
  - `AlignOrientation`: คุมมุมเลี้ยว (Yaw) + เอียงนิดๆ ตอนเลี้ยว (Banking Roll) + ปรับระดับ Pitch ตามคลื่น (ถ้าใช้ Gerstner)
  - `AlignPosition` (เฉพาะแกน `Y`) หรือ Spring `VectorForce`: ตรึงระดับความสูงของเรือให้อยู่ที่ระดับผิวน้ำ `Y = WaterY + DraftOffset` ทำให้เรือวิ่งนุ่มเหมือนไถบนรางน้ำ ไม่มีอาการจมหรือดีดขึ้นฟ้า

### 6.3 การยืนตกปลาบนเรือ & ระบบสมอเรือ (Anchor Mode)
- เพิ่มปุ่ม **Drop / Raise Anchor (`G` / ปุ่มบนหน้าจอ)**:
  - **ขณะขับเรือ:** ยกสมอ -> ขับแล่นได้เต็มความเร็ว (ปิดปุ่ม `CAST` ชั่วคราว หรืออนุญาตเฉพาะตอนจอด)
  - **เมื่อจอดตกปลากลางทะเล:** ทอดสมอ -> Server สั่งลดความเร็วเหลือ 0 และตั้ง `boat.PrimaryPart.Anchored = true` (หรือล็อก Constraint นิ่งสนิท)
  - **ข้อดีของ Anchor Mode:** ตัวละครผู้เล่นและเพื่อนร่วมเรือสามารถเดินไปมาบนดาดฟ้าเรือและ **เหวี่ยงเบ็ดตกปลาลงทะเลเปิดรอบเรือได้ทันทีแบบนิ่ง 100%** ไม่มีปัญหา Bobber หรือสายเบ็ดหลุดตามเรือ!

### 6.4 Anti-Cheat ฝั่งเรือ (Server Validation)
- เนื่องจากคนขับถือ Network Ownership จึงต้องกันโปร Speed Hack / Fly Hack:
  - Server เก็บตำแหน่ง `lastPos` ของเรือทุก `0.5 - 1.0` วินาที
  - เช็ก `(currentPos - lastPos).Magnitude / dt` เทียบกับ `BoatConfig.MaxSpeed * 1.35` (เผื่อ Lag Spike) และเช็ก `Y` ไม่ให้ลอยเหนือระดับน้ำผิดปกติ (เว้นแต่มี Animation กระโดดคลื่นที่กำหนดไว้)
  - หากเกินผิดปกติให้ดึง CFrame กลับตำแหน่งล่าสุด + แจ้งเตือน

---

## 7. โครงสร้างแผนที่และ Loop การเล่น (World Layout & Pacing)

ปัญหาใหญ่ที่สุดของเกมเรือ Open World คือ **"ทะเลโล่งน่าเบื่อ ขับเรือนานแต่ไม่มีอะไรทำ"** จึงควรวางผังเกาะเป็นวงแหวน (Zone-Ring Design) และวางสิ่งกระตุ้นระหว่างทาง:

```
                      [ Ring 3: Abyssal / Boss Waters (5,500 - 7,500 st) ]
                                 |
              [ Ring 2: Mid-Deep & Floating Islands (3,000 - 5,000 st) ]
                                 |
         [ Ring 1: Starter Archipelago (1,200 - 2,500 st) ]
                                 |
                (0, 0, 0) Starter Hub: Stilt Boardwalk / Main Port
```

### กฎ Pacing ระหว่างการเดินเรือ
1. **กฎ 30-45 วินาที (Line of Sight Rule):** จากท่าเรือหรือเกาะหนึ่งๆ ผู้เล่นควรมองเห็น "เงาเกาะถัดไป" หรือ "Landmark (ประภาคาร / เกาะลอยฟ้า / เสาแสงอีเวนต์)" บนเส้นขอบฟ้าเสมอ เพื่อให้อยากขับเรือไปดูโดยไม่ต้องเปิดดูแผนที่ตลอดเวลา
2. **Activity ระหว่างทาง (Open-Sea Encounters):**
   - **Floating Treasure / Driftwood Crates:** กล่องลอยน้ำกลางทะเล เก็บได้ Coins/Gems/Bait
   - **Dynamic Bubble Hotspots (`HotspotService`):** วงฟองปลากลางทะเลเปิด จอดสมอตกได้โบนัส Luck +50%
   - **Sea Events (`TideEventService`):** เช่น `Naga Tide` หรือ `Abyssal Storm` ที่ปรากฏบนท้องฟ้าเป็นเสาแสงเห็นได้จากไกล 4,000 studs เพื่อดึงผู้เล่นทุกเกาะขับเรือมารวมตัวกันจุดเดียว (Social Convergence!)
3. **Activity ประจำเกาะ (ให้แต่ละเกาะมีเหตุผลที่ต้องไป):**
   - เกาะ 1 (Shallow Coral Atoll): ปลาแนวปะการัง + NPC เควสต์นักสำรวจ + จุดเก็บเปลือกหอย
   - เกาะ 2 (Floating Sky Market / Bamboo Raft): เกาะลอยน้ำที่สลับสินค้า/เหยื่อพิเศษ หรือมีแท่น Enchant/Fusion พิเศษ
   - เกาะ 3 (Volcanic / Storm Spire): เกาะ Terrain ภูเขาไฟ มีบ่อลาวา/น้ำร้อนสำหรับปลา Rare ประจำถิ่น
   - เกาะ 4 (Abyssal Trench / Void Shrine): ร่องน้ำลึกมืดสำหรับสาย End-game 1,000m+ และบอส Kraken / Leviathan

---

## 8. การเชื่อมเข้ากับสถาปัตยกรรม `Aura Fishing` ปัจจุบัน

โครงสร้างโค้ดที่วางไว้ใน `src/` ออกแบบมาดีและต่อยอดสู่ Open World ได้โดย **ไม่ต้องรื้อระบบตกปลาหรือเศรษฐกิจเดิมทิ้ง**:

| ไฟล์ / ระบบที่มีอยู่แล้ว | สถานะปัจจุบัน | แนวทางอัปเกรดสู่ Open World |
| :--- | :--- | :--- |
| [Locations.luau](file:///d:/Roblox%20Project/Aura%20Fishing/src/shared/Config/Locations.luau) | มีแค่ `StarterBay` (`MaxDepth = 1000`) | ขยายเพิ่มรายการเกาะ/โซนทะเลทั้งหมด พร้อม Field `Center`, `Radius`/`Bounds`, `RecommendedLevel`, `IslandType`, `DockSpawn` สำหรับเข็มทิศ/แผนที่/UI |
| [FishingSpot.luau](file:///d:/Roblox%20Project/Aura%20Fishing/src/shared/FishingSpot.luau) | เช็ก `FishingZone` Tag ใน `Workspace` + `Enum.Material.Water` | จุดสำคัญ: เมื่อเปิด `StreamingEnabled` ฝั่ง **Server** ยังเห็น `FishingZone` ทุกอันใน `Workspace` เสมอ (Server ไม่ stream out) แต่ฝั่ง **Client** ถ้ายืนบนเรือกลางทะเลไกลๆ อาจยิงเช็ก HUD ด้วย Math Bounds จาก `Locations.luau` เสริม เพื่อไม่ต้องพึ่ง Part ที่ยังไม่โหลด |
| [PlayArea.luau](file:///d:/Roblox%20Project/Aura%20Fishing/src/shared/PlayArea.luau) + [BoundaryController.luau](file:///d:/Roblox%20Project/Aura%20Fishing/src/client/Controllers/BoundaryController.luau) + [BoundaryService.luau](file:///d:/Roblox%20Project/Aura%20Fishing/src/server/Services/BoundaryService.luau) | ล็อกผู้เล่นในรัศมี `SOFT = 560, HARD = 680` รอบ Boardwalk | ขยาย `SOFT` / `HARD` ออกไปเป็นขอบมหาสมุทรทั้งโลก (เช่น `7,500` / `8,000` studs) พร้อมรองรับการผลักเรือทั้งลำกลับเข้าเขตแทนการเด้งแค่ตัวละคร |
| [WorldBuilder.luau](file:///d:/Roblox%20Project/Aura%20Fishing/src/server/World/WorldBuilder.luau) & [boardwalk.luau](file:///d:/Roblox%20Project/Aura%20Fishing/tools/map/boardwalk.luau) | สร้าง Boardwalk ที่ `(0,0,0)` + ทะเล `2,000 x 2,000` | ใช้ `Stilt Boardwalk` เป็น **Starter Hub กลางโลก `(0,0,0)`** แล้วขยายวงทะเลและเพิ่มจุดเทียบเรือ (`BoatSlot` มี Slot เตรียมไว้แล้วใน `boardwalk.luau` บรรทัด 480!) |
| `TideEventService.luau` & `HotspotService.luau` | สุ่มเกิดจุดพิเศษรอบทะเลเดิม | ขยายพิกัดสุ่มให้เกิดตามเส้นทางเดินเรือระหว่างเกาะต่างๆ เพื่อเติมชีวิตชีวากลางทะเล |

### โมดูลใหม่ที่ควรเพิ่มเมื่อเริ่มลงมือ (Preview โครงสร้าง)
- `src/shared/Config/Boats.luau`: ข้อมูลเรือ (ชื่อ, ราคา, MaxSpeed, TurnSpeed, Acceleration, Capacity, ModelName)
- `src/shared/World/OceanMath.luau`: ศูนย์กลางระดับน้ำ/ความลึก (รองรับทั้ง Thin Water และ Gerstner Waves ในอนาคต)
- `src/server/Services/BoatService.luau`: เสก/เก็บเรือ, Network Ownership, ReplicationFocus, Anchor Mode, Anti-cheat
- `src/client/Controllers/BoatController.luau`: คอนโทรลขับเรือ (PC/Mobile), กล้องขับเรือ, HUD เข็มทิศ/ความเร็ว/ปุ่มสมอ
- `src/client/Controllers/WorldStreamingController.luau`: แสดงชื่อเกาะเมื่อเข้าเขต (Region Banner), Dynamic Underwater Fog/Lighting, Client-side Micro-Props Pool

---

## 9. แผนการพัฒนาทีละขั้น (Implementation Phases)

1. **Phase 1: Streaming & Thin Ocean Foundation**
   - เปิด `Workspace.StreamingEnabled = true` ตั้งค่าตาม Section 5.2
   - ทดสอบแปลง `FishingSpot`, `PlayArea`, `BoundaryService` และ Client Controllers ให้เป็น Streaming-Safe (เปลี่ยนการอ้าง Path ตรงเป็น Tag/Bounds)
   - ทดสอบปูทะเลกว้าง `16,000 x 16,000` (Thin Crust หรือ Mesh Ocean) + Dynamic Underwater Fog
2. **Phase 2: Boat Core & Sea Travel**
   - สร้าง `Config/Boats.luau`, `BoatService`, `BoatController` + ระบบ Drop Anchor
   - ทดสอบขับเรือจาก `(0,0,0)` ออกไปรัศมี `6,000` studs แล้ว **ยืนตกปลาจากบนเรือกลางทะเล** + เช็ก Memory บน Device Emulator มือถือ
3. **Phase 3: Multi-Island Architecture & LOD**
   - วางผัง 3-4 เกาะแรก (1 Terrain Island + 1 Floating Island + 1 Deep Abyssal Trench) แบ่ง Folder ตาม Section 5.3 (`Structure`/`Landmarks`/`Props_Detail`/`Zones`)
   - เปิด `SLIM` และตรวจสอบระยะมองเห็นบนเส้นขอบฟ้า
4. **Phase 4: Living Sea & Navigation UX**
   - ทำเข็มทิศ / Minimap หรือ Waypoint Marker ชี้ทางไปเกาะและ Server Event
   - เชื่อม `TideEventService`, `HotspotService`, และ Floating Crates ลงบนเส้นทางเดินเรือ
5. **Phase 5: Mobile Stress Test & Optimization Audit**
   - ทดสอบเล่นจริงบนมือถือ RAM ต่ำ, ตรวจ Memory (`Developer Console -> Memory`), ตรวจ Packet Recv/Send (`Network`), และทำ Voxel Thinning / Mesh Cleanup

---

## 10. จุดที่อยากให้คุณตัดสินใจก่อนเริ่มลงมือ (Open Decisions)

รบกวนอ่านแล้วเลือกแนวทางใน 4 ข้อนี้เพื่อใช้เป็นสเปกหลักตอนเริ่มสร้างจริง:

1. **รูปแบบของผืนน้ำทะเล (สำคัญที่สุด):**
   - **ตัวเลือก 1 (แนะนำสำหรับเริ่มไวและเสถียร):** ใช้ **Thin Terrain Water (`16 studs` thick) + Abyssal Void Illusion + Dynamic Underwater Fog** — เข้ากับระบบว่ายน้ำ Roblox และ `FishingSpot.luau` ปัจจุบันได้เลยทันที
   - **ตัวเลือก 2 (เน้นกราฟิกคลื่น 3D ล้ำสุด):** ใช้ **Skinned/EditableMesh Ocean + คลื่น Gerstner** — คลื่นขยับจริงและเบากว่าสำหรับแผนที่ขนาดมหึมา แต่ต้องเขียนระบบว่ายน้ำ ลอยตัว และแก้ระบบเช็กผิวน้ำของเบ็ดใหม่ทั้งหมด
2. **ขนาดโลกเป้าหมาย:**
   - รัศมี **`8,000` studs (`16,000 x 16,000`)** เพียงพอหรือไม่ (ขับเรือ ~1-2 นาทีถึงเกาะขอบโลก) หรือต้องการใหญ่กว่านั้น?
3. **ความหมายของ "เกาะที่ลอยน้ำอยู่":**
   - หมายถึง **(ก) เกาะแพ/เรือเมืองที่ลอยบนผิวน้ำ (ขยับ/โคลงได้)**, **(ข) เกาะลอยฟ้า/ลอยเหนือทะเลลึกโดยไม่มีเสาเชื่อมก้นทะเล**, หรือ **อยากมีทั้งสองแบบ**?
4. **การตกปลาจากบนเรือ:**
   - ต้องการให้ผู้เล่น **กดทอดสมอเรือแล้วตกปลาจากบนเรือกลางทะเลลึกได้เลย** (ต้องออกแบบสมอ + พื้นเรือ + Camera) หรือให้ขับเรือไปจอดเทียบท่าแล้วตกจากบนเกาะ/ท่าเรือเป็นหลัก?
