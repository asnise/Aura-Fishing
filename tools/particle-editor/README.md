# Aura Particle Editor

เครื่องมือในเครื่องสำหรับแก้ไฟล์เอฟเฟกต์ JSON แล้วดูผลบนหุ่นอ้างอิง เป็นแอป Electron (Node.js + TypeScript) และใช้หน้าพรีวิวร่วมกันทุกโปรเจกต์

## เปิดใช้งานบน Windows

ดับเบิลคลิก **AuraParticleEditor.exe** ใน `build/aura-particle-editor/` เป็นแอป Electron ในตัว ไม่ต้องติดตั้ง Node.js เพิ่ม หน้าต่าง editor เปิดเองและเปิดไฟล์ JSON ได้โดยลากไปวางบน EXE

เมื่อแก้ซอร์ส ให้รันจากโฟลเดอร์รากของ Aura Fishing

~~~powershell
npm.cmd --prefix tools/particle-editor run exe
npm.cmd --prefix tools/particle-editor test
~~~

โหมดพัฒนา (ต้อง `npm install` ในโฟลเดอร์เครื่องมือก่อน และรัน `node node_modules/electron/install.js` ถ้าไม่ได้ดาวน์โหลดไบนารี Electron)

~~~powershell
npm.cmd --prefix tools/particle-editor run build
npm.cmd --prefix tools/particle-editor run start
~~~

คำสั่ง build ใช้ TypeScript ใน `node_modules` ของเครื่องมือหรือของ Figma plugin ในโปรเจกต์

## แก้เอฟเฟกต์

1. กด **Open** เลือก JSON หรือใช้ **New** เริ่มโปรเจกต์ว่าง
2. เลือกเลเยอร์เดิมหรือเพิ่ม **Sprite**, **Emitter** หรือ **Ribbon** ใน Layers จากนั้นเปิดแท็บ **Sheet** กด **Change sheet** เพื่อเลือกไฟล์ภาพ หรือใช้ช่อง **Texture** เลือกภาพที่นำเข้าแล้ว การเปลี่ยนภาพใช้ค่าจำนวนช่อง กรอบตัด และ FPS ของเลเยอร์ที่เลือก
3. ปรับตำแหน่ง ขนาด สี การผสมแสง ความเร็ว และช่วงเฟดใน Properties ใช้ Sheet กำหนดกรอบตัด จำนวนช่อง ช่วงเฟรม และวิธีเล่น Flipbook
4. ลากหัวอ่านเวลาหรือกด Play เพื่อตรวจจังหวะของหลายเลเยอร์ ใช้ Tier เพื่อตรวจเลเยอร์ตามระดับ
5. ใช้ **Save** บันทึกกลับไฟล์เดิม หรือ **Save As** ทำสำเนาที่เก็บพาธอ้างอิงภาพไว้

โปรเจกต์ตัวอย่างใช้ชีตจากเกม [Tidal Bloom](../../assets/vfx/aura/TidalBloom/project.json) [Moonlit Ripple](../../assets/vfx/aura/MoonlitRipple/project.json) [Nebula Koi](../../assets/vfx/aura/NebulaKoi/project.json) [Dragon Emperor](../../assets/vfx/aura/DragonEmperor/project.json)

เปิด **Examples > Perpetual Void-Violet Surge** เพื่อแก้ [โปรเจกต์วงพลังสีม่วง](examples/PerpetualVoidViolet/project.json) ใน Editor ได้ทันที วงหลักที่พื้นมีขนาดคงที่ทุก Tier และเล่นวน 9 วินาที เลือก Tier 3 เพื่อดูสายฟ้าและประกายครบทุกชั้น ไฟล์ PNG ทั้งห้าอยู่ในโฟลเดอร์เดียวกับโปรเจกต์

ถ้าจะเพิ่ม Core จากตัวอย่าง ให้เลือก **Fixed core plume** แล้วกด **Duplicate** ก่อนเปลี่ยนชีตในสำเนา ตั้ง **Columns** และ **Rows** ให้ตรงกับภาพ เช่น 4 x 4 สำหรับชีต 16 เฟรม

## Animation (Keyframe, Rec และ Curve)

เลเยอร์แต่ละตัวมี `tracks` เก็บ Keyframe ของ Property ที่ขยับได้ (Position X/Y/Z, Size W/H, Rotation, Opacity, Tilt, Rate, Speed, Spread, Radius, Gravity, Arc, Phase) เวลาใช้วินาทีของโปรเจกต์ ดูรูปแบบใน [project.schema.json](project.schema.json)

- **Timeline (Dope Sheet):** กดลูกศรหน้าชื่อเลเยอร์เพื่อกางแถว Property แต่ละแถวมีข้าวหลามตัดของ Key และแถวเลเยอร์มีข้าวหลามตัดรวม (ลากแล้วเลื่อนทุก Property พร้อมกัน) คลิกเลือก, Ctrl/Shift+คลิก, ลากกรอบเลือก, ลากเพื่อย้ายเวลา (Alt+ลาก = ยืดหดจังหวะ), Ctrl+C / Ctrl+V คัดลอกวางที่ตำแหน่ง Playhead, Delete ลบ, คลิกขวาเพื่อเปลี่ยนโหมดโค้ง, ดับเบิลคลิก Key เพื่อกระโดดไปเวลานั้น Ctrl+Wheel ซูมเวลา และ MMB ลากเลื่อน
- **Rec:** ปุ่มวงกลมแดง เมื่อเปิด การแก้ค่าใน Inspector หรือลาก Gizmo ใน Viewport จะสร้างหรืออัปเดต Key ที่ Playhead (ถ้าเริ่มที่เวลาหลัง 0 จะใส่ Key ค่าเดิมที่เวลา 0 ให้) เมื่อปิด Rec ยังกดข้าวหลามตัดข้างช่องใน Inspector เพื่อเพิ่ม/ลบ Key ที่ Playhead ได้ และ Property ที่มี Track จะแก้ได้เฉพาะตรงที่มี Key
- **ปุ่มช่วย:** `K` เพิ่ม Key, `,` `.` ถอยหน้า 1 เฟรม, `[` `]` ข้ามไป Key ก่อน/ถัดไป, Snap เวลาตามเฟรม (24/30/60) และ Snap ไป Playhead หรือ Key อื่น พร้อมเส้นไกด์
- **Curves:** แท็บ Curves แสดงกราฟของเลเยอร์ที่เลือก ลาก Key ได้ทั้งเวลาและค่า (Shift ล็อกแกน), Snap ค่า, ดับเบิลคลิกบนเส้นเพื่อเพิ่ม Key, โหมด Auto / Linear / Step / Free และ Broken tangents (ลากแขนโค้ง), Wheel ซูมเวลา, Ctrl+Wheel ซูมค่า, MMB ลากเลื่อน, F จัดกรอบ
- **ในเกม:** ตัวเล่นใน Roblox ขยับ Position, Size, Rotation และ Opacity ตาม Keyframe แล้ว (Property ของ Emitter/Ribbon/Tilt ดูใน Editor ก่อน)
- **ไอคอน:** ใช้ Lucide จาก [react-icons](https://react-icons.github.io/react-icons/) เพิ่มชื่อใน `scripts/icons.mjs` แล้วรัน `node scripts/icons.mjs`

## Export Video

**File > Export Video...** เรนเดอร์เอฟเฟกต์ทั้งไทม์ไลน์เป็นไฟล์วิดีโอ แต่ละเฟรมเรนเดอร์ที่ขนาดจริงด้วยตัวเรนเดอร์แยกจากหน้าต่างพรีวิว (ไม่กระทบมุมกล้องหรือการเลือกในหน้าจอ) แล้วเข้ารหัสด้วย WebCodecs เร็วกว่าเวลาจริงและเฟรมตรงเป๊ะ

- **ขนาด:** เท่าหน้าต่างพรีวิว, 720p, 1080p, จัตุรัส 1080 หรือ 1440p
- **เฟรมเรต:** 30 หรือ 60 fps และเลือกวนซ้ำ 1, 2, 3 หรือ 5 รอบ
- **คุณภาพ:** Standard, High, Max (บิตเรตปรับตามขนาด)
- **รูปแบบ:** MP4 (H.264) ถ้าเครื่องเข้ารหัสได้ ไม่เช่นนั้น WebM (VP9) และมีตัวเลือกพื้นหลังโปร่งใสแบบ WebM alpha เมื่อเครื่องรองรับ
- **มุมกล้อง:** ใช้มุมที่ตั้งไว้ในพรีวิวตอนกดส่งออก มีตัวเลือกซ่อนกริดและหุ่น
- เมื่อเสร็จ ระบบเปิดหน้าต่างบันทึกไฟล์ให้เลือกที่เก็บ

## Parent และ Child

ลากเลเยอร์ใน Hierarchy ไปวางบนอีกเลเยอร์ (กลางแถว = เป็น Child, ขอบบน/ล่าง = เรียงลำดับ) หรือเลือก **Parent** ใน Inspector และเพิ่มด้วย **Child sprite / emitter / ribbon / group** Group (empty) คือเลเยอร์ไม่มีภาพที่ใช้เป็นจุดอ้างอิงสำหรับขยับหรือหมุนทั้งชุด

- Position ของ Child คือระยะจาก Parent และหมุนตาม Rotation ของ Parent (รอบแกน Y) Rotation ของ Child บวกกับของ Parent ส่วน Size ไม่สืบทอด
- ซ่อน Parent จะซ่อน Child ทั้งหมด ลบ Parent จะลบ Child ด้วย Ctrl+D ทำซ้ำทั้งกิ่ง
- ย้ายใน Hierarchy จะคงตำแหน่งเดิมในฉาก (ยกเว้นเลเยอร์ที่ Position หรือ Rotation มี Keyframe) Gizmo ลากในพิกัดโลกแล้วแปลงกลับเป็นค่าเทียบ Parent ให้เอง
- ใช้ใน Keyframe ได้เหมือนเดิม ขยับ Parent ด้วย Keyframe แล้ว Child ตามไปทั้งใน Editor และในเกม

## นำเอฟเฟกต์เข้า Roblox Studio

ใช้ Local Plugin **Aura Particle Importer** จาก `build/aura-particle-editor/AuraParticleImporter.rbxm` คัดลอกไฟล์ลง `%LOCALAPPDATA%\Roblox\Plugins` แล้วเปิด Studio ใหม่ สร้างไฟล์ปลั๊กอินจากซอร์สได้ด้วย `npm.cmd --prefix tools/particle-editor run studio`

1. เปิดเพลส Aura Fishing ในโหมด Edit แล้วเชื่อม Rojo ให้ตัวเล่นเอฟเฟกต์ใน `src/client` โหลดเข้าเพลส เปิดปลั๊กอินจาก **Plugins > Aura Fishing > Aura Importer**
2. กด **Open project + PNGs** เปิดโฟลเดอร์ของออร่า (เช่น `assets/vfx/aura/TidalBloom`) กด Ctrl+A เลือก `project.json` กับ PNG ทั้งหมดพร้อมกัน ปลั๊กอินจับคู่ภาพตามชื่อไฟล์ อัปโหลดภาพ (ไปที่เจ้าของเพลส หรือบัญชี Studio ถ้าเพลสยังไม่ได้เซฟบนคลาวด์) แล้วสร้าง `ReplicatedStorage.AuraVFX.<AuraId>` ให้ในคลิกเดียว ช่อง **Aura ID** ตั้งจากชื่อโปรเจกต์ ให้ตรงกับ ID ใน `Config.Auras` เช่น `TidalBloom`, `MoonlitRipple` หรือ `NebulaKoi` (แก้ได้ก่อนกด Open ไม่ได้ ให้แก้แล้วกด **Import aura** ซ้ำ)
3. ถ้ามีภาพที่หาไม่เจอหรือชื่อซ้ำ แถวภาพจะค้างให้กด **Choose PNG** หรือ **Use ID** ที่แถวนั้น แล้วกด **Import aura**
4. สวมออร่านั้นใน Play เพื่อตรวจผล นำเข้า ID เดิมซ้ำเพื่ออัปเดตโมเดล และใช้ Undo ใน Studio ย้อนการนำเข้าได้ ภาพที่เคยอัปโหลดแล้วใช้ ID เดิมจากแคช ไม่อัปโหลดซ้ำ [Roblox AssetService](https://create.roblox.com/docs/reference/engine/classes/AssetService#CreateAssetAsync) PNG กว้างและสูงไม่เกิน 1024 px

ตัวเล่นในเกมใช้ชั้น Sprite, Emitter และ Ribbon จาก JSON พร้อมกรอบตัด ช่วงเฟรม จังหวะและการเฟด หากเลือก Normalize frames ตัวนำเข้าจะวัดขอบภาพจากพิกเซล เลเยอร์ที่อ่านภาพไม่ได้จะใช้ขนาดเต็มช่องจนกว่าจะนำเข้าใหม่ ภาพอัปโหลดอาจต้องรอ Roblox อนุมัติก่อนแสดงในเกม ส่วนแสงผสมของ Sprite ในเกมขึ้นกับการเรนเดอร์ของ Roblox

รุ่นโปรเจกต์และลำดับงานแก้ต่ออยู่ใน `project.json` ส่วน Aura Model เก็บค่าที่ตัวเล่นในเกมใช้และ Asset ID ของภาพ

## สร้างหรือแก้โปรเจกต์ด้วย AI

โครงสร้างอ้างอิงอยู่ใน [project.schema.json](project.schema.json) `assets` ระบุ ID พาธ และวิธีอ่าน Alpha ส่วน `layers` อ้างภาพด้วย `assetId` และเก็บค่าเวลา ตำแหน่ง และเลเยอร์ไว้ในไฟล์เดียว

- พาธภาพสัมพันธ์กับโฟลเดอร์ของ JSON พาธแบบเต็มใช้กับไฟล์ที่อยู่คนละไดรฟ์ได้
- ใช้ `matte: "luma"` กับชีตขาวบนดำ และ `matte: "rgba"` กับภาพที่มี Alpha ของตัวเอง
- `sheet.first` และ `sheet.last` นับจาก 0 เรียงซ้ายไปขวาและบนลงล่าง โดยรวมเฟรมสุดท้ายด้วย `crop`, `margin` และ `gap` ใช้หน่วยพิกเซล
- ตำแหน่งกับขนาดในฉากใช้หน่วย stud เวลาใช้วินาที และมุมของเลเยอร์ใช้หน่วยองศา
- `sprite.spin` ใช้หน่วยองศาต่อวินาที และ `ribbon.plane: "ground"` วาดความกว้างของ Ribbon ขนานกับระนาบวง
- `emitter.prewarm` เติมอนุภาคตั้งแต่เฟรมแรก ถ้าเปิด Loop และ Emitter อยู่ตลอดไทม์ไลน์ อนุภาคที่มีอายุคาบเกี่ยวจะเคลื่อนต่อจากท้ายรอบไปหัวรอบ
- Editor เฝ้าดูไฟล์ที่เปิดอยู่ เมื่อเซฟ JSON จากเครื่องมืออื่นจะแสดงการเปลี่ยนแปลงให้อัตโนมัติ ถ้ามีงานค้างใน Inspector ให้เลือกโหลดไฟล์ล่าสุดหรือเก็บงานเป็นสำเนา

ตัวอย่างคำสั่งจากโฟลเดอร์รากของโปรเจกต์

~~~powershell
npm.cmd --prefix tools/particle-editor run project -- new "assets/vfx/aura/MyAura/project.json" --name "My Aura"
npm.cmd --prefix tools/particle-editor run project -- add "assets/vfx/aura/MyAura/project.json" sprite --name Core --texture "assets/vfx/aura/MyAura/01_core.png" --columns 4 --rows 4 --fps 14
npm.cmd --prefix tools/particle-editor run project -- duplicate "assets/vfx/aura/MyAura/project.json" "layer-id"
npm.cmd --prefix tools/particle-editor run project -- validate "assets/vfx/aura/MyAura/project.json"
~~~

ให้สร้างโฟลเดอร์ `MyAura` และเตรียมไฟล์ภาพก่อนใช้ตัวอย่างนี้ คำสั่ง `add` และ `duplicate` คืน ID ของเลเยอร์ในรูป JSON

## ส่วนประกอบของซอร์ส

| ส่วน | หน้าที่ |
| --- | --- |
| [Model](src/model.ts) | ค่าเริ่มต้น รูปแบบข้อมูล และการตรวจ JSON |
| [Renderer](src/render) | การตัดชีต ฉากพรีวิว กล้อง และการวาดเลเยอร์ |
| [UI](src/ui) | Layers, Inspector, Texture sheet และ Timeline |
| [Server](src/server) | เปิดและเซฟไฟล์ แก้พาธภาพ และเฝ้าดูการแก้จากภายนอก |
| [Electron shell](electron/main.mjs) | หน้าต่างแอป เปิด server และ `scripts/pack.mjs` แพ็กเป็น `AuraParticleEditor.exe` |

## เพิ่มออร่าตัวใหม่ (ขั้นตอนสั้น)

1. ทำโปรเจกต์ใน Particle Editor เก็บ `project.json` กับ PNG ไว้ใน `assets/vfx/aura/MyAura/` (ภาพอยู่ใน `textures/`)
2. เปิดปลั๊กอิน Aura Importer ใน Studio กด **Open project + PNGs** เลือก `project.json` กับ PNG ทั้งหมด ปลั๊กอินแปลง luma อัปโหลดภาพ (ครั้งแรกครั้งเดียว ครั้งต่อไปใช้ ID จากแคช) และสร้าง `ReplicatedStorage.AuraVFX.<AuraId>` ให้เอง ไม่ต้องใช้ `export/` หรือ `luma_export.py` อีก
3. ตั้ง Aura ID ให้ตรงกับ ID ใน `Config.Auras` แล้วสวมใน Play เพื่อตรวจ
4. จัดระเบียบโฟลเดอร์ด้วย `node tools/particle-editor/scripts/tidy-assets.mjs assets/vfx/aura assets/vfx/Out --apply` (ย้ายไฟล์ที่ไม่มีเลเยอร์ใดใช้ไปไว้ที่ `build/aura-cleanup/` ไม่ลบทิ้ง)
