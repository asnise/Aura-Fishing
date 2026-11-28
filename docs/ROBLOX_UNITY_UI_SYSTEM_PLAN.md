# Roblox Unity-like UI System & Editor Architecture Specification

เอกสารการออกแบบและวางแผนระบบเครื่องมือสร้าง UI สำหรับ Roblox Studio ในรูปแบบ Unity-like Workflow (RectTransform, Component-based, Animation Timeline, Asset Management ผ่าน Open Cloud และ Standalone Editor)

---

## 1. บทนำและปัญหาที่ต้องการแก้ไข (Overview & Problem Statement)

### 1.1 ปัญหาของระบบ UI ใน Roblox Studio ปัจจุบัน
- **ขาดระบบ Animation Timeline สำหรับ UI:** นักพัฒนาต้องเขียนสคริปต์ TweenService หรือ Spring physics ด้วยมือ (Hard-coded) ทุกครั้งที่ต้องการทำ Motion หรือ Transition
- **ข้อจำกัดของ UDim2 vs RectTransform:** การคำนวณ Anchor, Pivot, และ Scale/Offset ใน Roblox ขาดความยืดหยุ่นเมื่อเทียบกับระบบ Anchors Min/Max ของ Unity RectTransform ทำให้เกิดปัญหากราฟิกเบี้ยวหรือหลุดกรอบบนหน้าจอขนาดต่างกัน
- **ระบบ Reusable Component (Prefab) อ่อนแอ:** การทำ UI ซ้ำต้องใช้วิธี Clone Instance ซึ่งยากต่อการ Override สไตล์หรืออัปเดตแบบ Cascading
- **Asset Pipeline แยกส่วน:** การอัปโหลดภาพ Decal ต้องทำผ่านหน้าต่าง Asset Manager หรือหน้าเว็บ Roblox ทีละไฟล์ ขาดระบบ Asset Manifest และการแทนที่อัตโนมัติ

### 1.2 เป้าหมายของระบบ
1. **Unity-like Workflow:** ใช้งานแบบ Anchors, Pivot, RectTransform, CanvasGroup, LayoutGroup ได้อย่างเป็นธรรมชาติ
2. **Animation Timeline ในตัว:** มี DopeSheet / Curve Editor สามารถบันทึก Keyframe, Easing, และ Event Triggers ได้
3. **Standalone Editor + Studio Bridge:** สามารถออกแบบผ่านโปรแกรมแยก (Standalone Desktop/Web) แล้ว Sync ลง Roblox Studio แบบ Real-time หรือ Import ผ่านไฟล์ JSON
4. **Zero Hard-code Runtime:** มี Luau Runtime Engine สำหรับสั่งเปิด-ปิด UI และเล่น Animation คลิปโดยส่งแค่ชื่อคลิป
5. **Open Cloud Asset Management:** จัดการอัปโหลด, ตรวจสอบ Hash ซ้ำ, และ Replace รูปภาพผ่าน Roblox Open Cloud API พร้อมบันทึก Manifest

---

## 2. สถาปัตยกรรมระบบโดยรวม (High-Level Architecture)

```text
+-----------------------------------------------------------------------+
|                       Standalone UI Editor                            |
|  - Canvas Viewport (Pan/Zoom/Multi-res Preview)                       |
|  - Hierarchy & Inspector (RectTransform, Components)                  |
|  - Animation Timeline (Keyframes, Bezier Curves, Events)              |
|  - Asset Manager & Open Cloud Uploader                                |
|  - Local Sync Server (Embedded HTTP Server @ localhost:38400)         |
+-----------------------------------+-----------------------------------+
                                    |
                    JSON Data AST / Local HTTP Sync
                                    |
                                    v
+-----------------------------------+-----------------------------------+
|                     Roblox Studio Bridge Plugin                       |
|  - Sync Client (Poll / WebSocket จาก Standalone Editor)               |
|  - AST to Instance Compiler (แปลง JSON Node -> Native Instances)      |
|  - RectTransform to UDim2 Converter                                  |
|  - Asset Binder (Map GUID -> rbxassetid://)                           |
+-----------------------------------+-----------------------------------+
                                    |
                    Generates ScreenGui & Data Modules
                                    |
                                    v
+-----------------------------------+-----------------------------------+
|                      In-Game Luau Runtime                             |
|  - UIManager: จัดการ Hierarchy, Prefabs, Window Lifecycle             |
|  - UITimelinePlayer: คำนวณ Keyframe Interpolation & Playback          |
|  - UIEventBinder: ผูกปุ่มและปฏิสัมพันธ์โดยไม่ต้อง Hard-code UI Path   |
+-----------------------------------------------------------------------+
```

---

## 3. คณิตศาสตร์การแปลง RectTransform สู่ UDim2 (Math Spec)

ระบบแปลงพิกัดจะจัดการความต่างของแกน Y ระหว่าง Unity (Y ชี้ขึ้น, จุดเริ่มต้นล่างซ้าย) และ Roblox (Y ชี้ลง, จุดเริ่มต้นบนซ้าย):

### 3.1 Point Anchor (AnchorMin == AnchorMax)
ใช้เมื่อ Element เกาะอยู่กับจุดใดจุดหนึ่ง (เช่น กึ่งกลาง, มุมขวาบน):
- `Roblox.AnchorPoint = Vector2.new(Unity.Pivot.X, 1 - Unity.Pivot.Y)`
- `Roblox.Position = UDim2.new(Unity.AnchorMin.X, Unity.AnchoredPosition.X, 1 - Unity.AnchorMin.Y, -Unity.AnchoredPosition.Y)`
- `Roblox.Size = UDim2.new(0, Unity.SizeDelta.X, 0, Unity.SizeDelta.Y)`

### 3.2 Stretch Anchor (AnchorMin != AnchorMax)
ใช้เมื่อ Element ยืดหดตามขนาดของ Parent (เช่น Full Screen, Horizontal Stretch):
- `ScaleX = Unity.AnchorMax.X - Unity.AnchorMin.X`
- `ScaleY = Unity.AnchorMax.Y - Unity.AnchorMin.Y`
- `OffsetX = Unity.SizeDelta.X`
- `OffsetY = Unity.SizeDelta.Y`
- `Roblox.Position = UDim2.new(Unity.AnchorMin.X, Unity.AnchoredPosition.X, 1 - Unity.AnchorMax.Y, -Unity.AnchoredPosition.Y)`
- `Roblox.Size = UDim2.new(ScaleX, OffsetX, ScaleY, OffsetY)`

### 3.3 Component Mapping Table
| Unity Component | Roblox Instance | หมายเหตุ |
| :--- | :--- | :--- |
| RectTransform | GuiObject (Frame / ImageLabel / TextLabel) | แปลงพิกัดผ่านสูตรข้อ 3.1 และ 3.2 |
| CanvasGroup | CanvasGroup | ควบคุม GroupTransparency และ GroupColor3 |
| Image (Simple / Sliced) | ImageLabel / ImageButton | รองรับ ScaleType.Slice (9-slice Sliced Center) |
| TextMeshProUGUI | TextLabel / TextButton | เปิด RichText, TextScaled, ผูก Font Face |
| AspectRatioFitter | UIAspectRatioConstraint | คุมอัตราส่วนกว้าง-ยาว |
| HorizontalLayoutGroup | UIListLayout | FillDirection = Horizontal |
| VerticalLayoutGroup | UIListLayout | FillDirection = Vertical |
| GridLayoutGroup | UIGridLayout | กำหนด CellSize และ CellPadding |
| ContentSizeFitter | GuiObject.AutomaticSize | X, Y หรือ XY |

---

## 4. โครงสร้างข้อมูล JSON Schema (Project & Node AST)

### 4.1 UI Node Specification
```json
{
  "id": "node_7f8c9b20",
  "name": "DialogCard",
  "type": "CanvasGroup",
  "rectTransform": {
    "anchorMin": [0.5, 0.5],
    "anchorMax": [0.5, 0.5],
    "pivot": [0.5, 0.5],
    "anchoredPosition": [0, 0],
    "sizeDelta": [640, 480],
    "rotation": 0
  },
  "properties": {
    "groupTransparency": 0.0,
    "interactable": true,
    "backgroundColor": [0.12, 0.14, 0.18, 1.0]
  },
  "components": [
    {
      "type": "UICorner",
      "radius": 16
    },
    {
      "type": "UIStroke",
      "thickness": 2,
      "color": [1.0, 1.0, 1.0, 0.2]
    }
  ],
  "children": []
}
```

### 4.2 Animation Clip Specification
```json
{
  "clipId": "clip_anim_open_dialog",
  "clipName": "OpenDialog",
  "duration": 0.4,
  "loop": false,
  "tracks": [
    {
      "targetNodeId": "node_7f8c9b20",
      "property": "Position",
      "keyframes": [
        {
          "time": 0.0,
          "value": [0.5, 0, 0.5, 120],
          "easing": "OutBack",
          "bezier": [0.34, 1.56, 0.64, 1.0]
        },
        {
          "time": 0.4,
          "value": [0.5, 0, 0.5, 0],
          "easing": "Linear"
        }
      ]
    },
    {
      "targetNodeId": "node_7f8c9b20",
      "property": "CanvasGroup.GroupTransparency",
      "keyframes": [
        { "time": 0.0, "value": 1.0 },
        { "time": 0.2, "value": 0.0 }
      ]
    },
    {
      "trackType": "Event",
      "events": [
        { "time": 0.4, "eventName": "OnDialogReady" }
      ]
    }
  ]
}
```

---

## 5. การจัดการ Asset ผ่าน Roblox Open Cloud API

### 5.1 สิทธิ์และการตั้งค่า (API Credentials)
- ผู้ใช้ระบุ **API Key** จาก Roblox Creator Hub
- สิทธิ์ที่จำเป็น:
  - `asset:write` (สำหรับสร้างและอัปโหลด Decal/Image)
  - `universe:read` (สำหรับตรวจสอบ Universe และ Asset Metadata)
- ผู้ใช้ระบุ `CreatorId` และ `CreatorType` (`User` หรือ `Group`)

### 5.2 Flow การตรวจสอบ Hash และอัปโหลด
1. ผู้ใช้นำเข้าไฟล์ภาพ (เช่น `assets/icons/sword.png`)
2. ระบบคำนวณ Hash (SHA256) ของไฟล์
3. ตรวจสอบใน `manifest.json`:
   - **กรณีพบ Hash ตรงกัน:** ดึง `rbxassetid` เดิมมาใช้งานทันที ไม่ส่ง Request ไปยัง Roblox
   - **กรณีไฟล์มีการแก้ไข หรือเพิ่มเข้ามาใหม่:**
     - ส่งคำขอ `POST https://apis.roblox.com/assets/v1/assets` พร้อม Binary Data ของภาพ
     - รับ `operationId` หรือ `assetId` กลับมา
     - บันทึกคู่ `fileHash -> { assetId, fileName, updatedAt }` ลงใน Manifest
4. **Asset Replacement (การแทนที่ภาพ):**
   - เมื่อต้องการแทนที่ภาพเดิม ระบบจะทำการอัปโหลดไฟล์ใหม่และอัปเดต Map ใน Manifest โดยที่ Node GUID ใน UI ยังคงเดิม ทุก Screen หรือ Prefab ที่อ้างอิงภาพนั้นจะชี้ไปยัง `rbxassetid` ใหม่ทันที

---

## 6. โครงสร้างไฟล์โปรเจกต์ (.rbxproj Container)

เพื่อให้สามารถเซฟงานเดิมมาทำต่อ หรือสร้างโปรเจกต์ใหม่ได้ง่าย ตัวโปรเจกต์จะถูกเก็บในรูปแบบโฟลเดอร์หรือไฟล์บีบอัด:

```text
MyGameUI.rbxproj/
|-- project.json          # ค่าตั้งค่าความละเอียดหน้าจออ้างอิง, Open Cloud Config, Target Sync Port
|-- manifest.json         # ตาราง Asset Map (Local Path, SHA256 Hash, rbxassetid)
|-- assets/               # ไฟล์รูปภาพต้นฉบับ (PNG, JPG, TTF)
|-- prefabs/              # ส่วนประกอบ UI ที่นำกลับมาใช้ซ้ำ (Buttons, Cards, HealthBars)
|   |-- StandardButton.prefab.json
|   `-- ItemSlot.prefab.json
|-- screens/              # หน้าต่าง UI สมบูรณ์
|   |-- HUD.screen.json
|   |-- Inventory.screen.json
|   `-- Shop.screen.json
`-- animations/           # Animation Clips ประจำแต่ละหน้าจอ
    |-- HUD_LevelUp.clip.json
    `-- Inventory_Toggle.clip.json
```

---

## 7. กลไกการ Sync สู่ Roblox Studio

### 7.1 Real-Time Sync (Rojo-like HTTP Bridge)
- ตัว Standalone Editor มี Embedded HTTP Server รันอยู่ที่ `http://localhost:38400`
- Plugin ใน Roblox Studio รัน Background Loop เพื่อตรวจสอบ Version Token หรือใช้ Long-polling
- เมื่อกด Save หรือแก้ไขใน Editor ตัว Plugin จะดึง AST ใหม่ล่าสุด แล้วทำการ Patch ต้นไม้ Instance ใน `StarterGui` หรือ `ReplicatedStorage` แบบ Real-time

### 7.2 Manual Import / Export (Fallback Mode)
- ในกรณีที่ไม่สามารถใช้งาน Local Port ได้ Standalone Editor สามารถกด "Export Package" ได้ไฟล์ `.rbxui.json` ก้อนเดียว
- ใน Roblox Studio Plugin มีปุ่ม "Import from JSON / Clipboard" ให้ Paste ข้อมูลเพื่อสร้าง UI ได้ทันที

---

## 8. แผนการพัฒนาทีละเฟส (Implementation Roadmap)

### Phase 1: Core Mathematical Engine & Data Spec (ระยะเวลา: สัปดาห์ที่ 1)
- ออกแบบ Data Schema มาตรฐานสำหรับ Node, Components, และ Timeline Clip
- สร้างตัวแปลง RectTransform -> UDim2 ในรูปแบบ Luau และ TypeScript/JS
- เขียน Unit Test ยืนยันความแม่นยำของพิกัดใน Anchor Presets ทั้ง 9 จุด และรูปแบบ Stretch ทั้งหมด

### Phase 2: In-Game Luau Runtime Library (ระยะเวลา: สัปดาห์ที่ 2)
- สร้าง `UIManager.luau`: โหลด Prefab, ผูก Event คลิก/โฮเวอร์, บริหาร CanvasGroup
- สร้าง `UITimelinePlayer.luau`: Engine อ่าน Keyframe และ Bezier Curve คำนวณการเคลื่อนไหวผ่าน RunService หรือ TweenService
- สร้างระบบ Event Dispatcher สำหรับ Trigger เมื่อเล่นถึง Keyframe สำคัญ

### Phase 3: Roblox Studio Bridge Plugin (ระยะเวลา: สัปดาห์ที่ 3)
- พัฒนา UI ของ Plugin ใน Roblox Studio (DockWidgetGui)
- สร้าง HTTP Client เชื่อมต่อกับ Standalone Server (`localhost:38400`)
- ตัวสร้าง Instance อัตโนมัติ (Instance Generator) รองรับการตั้งชื่อ, การใส่ UIStroke, UICorner, UIGridLayout ตาม JSON

### Phase 4: Standalone Editor Development (ระยะเวลา: สัปดาห์ที่ 4 - 5)
- พัฒนา Editor ด้วย Desktop Framework (เช่น Tauri + React/Canvas หรือ Electron)
- สร้างหน้าจอ Hierarchy (จัดลำดับ Parent-Child ได้อย่างอิสระ)
- สร้างหน้าจอ Inspector แบบ Unity (แก้ RectTransform, ปรับสี, ใส่ Component)
- รองรับการเปิดหลายโปรเจกต์ และเซฟเป็น `.rbxproj`

### Phase 5: Animation Timeline Editor & Open Cloud Pipeline (ระยะเวลา: สัปดาห์ที่ 6)
- พัฒนา UI ไทม์ไลน์: Time Ruler, DopeSheet, Curve Editor
- เชื่อมต่อ Roblox Open Cloud API สำหรับการอัปโหลดรูปภาพ
- บันทึก Manifest และระบบตรวจจับการแก้ไขไฟล์เพื่ออัปเดต Asset ID อัตโนมัติ
- ทดสอบ End-to-End Workflow: ออกแบบ -> ใส่แอนิเมชัน -> อัปโหลด Asset -> Sync เข้า Studio -> รันเกมจริง
