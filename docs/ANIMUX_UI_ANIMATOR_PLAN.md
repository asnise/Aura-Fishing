# Architecture & System Specification: Animux (Animux UI Animation Engine)

เอกสารออกแบบโครงสร้าง สถาปัตยกรรม และขั้นตอนการทำงานของ **Animux (แอนิมักซ์)**: ระบบสร้าง UI และ Motion Animation แบบ Standalone Desktop Editor (Electron .exe) ทำงานร่วมกับ Roblox Studio Plugin และ Luau Runtime Engine ในรูปแบบ Unity-like Animator

---

## 1. ภาพรวมและแนวคิดหลัก (Core Concept & Motivation)

### 1.1 ทำไมต้อง Animux?
- **แก้ปัญหาของ Roblox Studio UI:** Studio ขาดระบบ Visual Timeline สำหรับ UI, การดัด Bezier Curve ยุ่งยาก, และต้องเขียน `TweenService` ต่อหนึ่ง Property ด้วยโค้ด ทำให้เสียเวลาและปรับแต่งลำบาก
- **ไม่ชนกับระบบแอนิเมชันตัวละคร:** Roblox มี Built-in Class ชื่อ `Animator` ประจำตัวละครอยู่แล้ว การใช้ชื่อ `Animux` ทำให้ Namespace สะอาด ชัดเจน และไม่เกิดข้อผิดพลาดในการเรียกใช้ผ่าน Script
- **Workflow แบบ Unity-like:** รวมการจัด Layout และ Animation ไว้ที่เดียว โดยใช้แนวคิด Root Animator: Object แม่ (Parent Frame หรือ ScreenGui) ทำหน้าที่ถือคลิปแอนิเมชันทั้งหมด และควบคุมการเคลื่อนไหวของลูกๆ (Children Tracks) ตามลำดับเวลา
- **ระบบทำงานแยกกันอย่างอิสระ (Decoupled Architecture):**
  1. ออกแบบและขยับ Keyframe ใน **Animux Editor (.exe)** ได้อย่างลื่นไหล
  2. บันทึกและ Export ออกมาเป็น Data Bundle (.anmx / JSON)
  3. Import เข้า Roblox Studio ผ่าน **Animux Plugin** แปลงเป็น Native UI ทันที
  4. ทดสอบ Play / Stop ได้โดยตรงจาก Plugin Panel ใน Edit Mode
  5. ใช้งานในเกมด้วยคำสั่งสคริปต์สั้นๆ เช่น `Animux.play(dialog, "Open")`

---

## 2. แผนผังสถาปัตยกรรมระบบ (System Architecture)

```text
+-----------------------------------------------------------------------------+
|                     1. Animux Editor (Electron Desktop .exe)                |
|  - Canvas Viewport: WYSIWYG Layout, Anchors, Pivot, Multi-resolution Preview |
|  - Hierarchy & Inspector: Tree Node, Properties, CanvasGroup, Components    |
|  - Animation Timeline: Multi-track Dope Sheet, Bezier Curve, Keyframes      |
|  - Clip Manager: Idle, Open, Close, Hover, Click, PopIn                     |
|  - Asset Mockup: Local PNG/JPG placeholders                                  |
|  - Exporter: Bundles UI Tree + Animation Tracks -> .anmx (JSON)             |
+-----------------------------------------------------------------------------+
                                       |
                         Export .anmx / JSON File
                                       v
+-----------------------------------------------------------------------------+
|                         2. Animux Studio Plugin (Panel)                     |
|  - Setup Core Button: Install Runtime Module into ReplicatedStorage (1-Click)|
|  - Project Importer: Parses JSON -> Spawns native GuiObjects (Frames, etc.) |
|  - Data Binder: Writes Animation Data Module under the Root UI Object       |
|  - Dynamic Selection Inspector: Reads selection -> Shows available clips    |
|  - Edit-mode Player: Play / Stop / Scrub timeline for preview in Studio     |
|  - Asset Replacer: Map local image names to rbxassetid://                   |
+-----------------------------------------------------------------------------+
                                       |
                         Native Instances + ModuleScript
                                       v
+-----------------------------------------------------------------------------+
|                        3. In-Game Luau Runtime Engine                       |
|  - Animux: Singleton API (Animux.get(gui), Animux.play(gui, clip))          |
|  - Interpolation Core: Bezier math, Keyframe stepping via Task/RunService   |
|  - Event Dispatcher: Timeline markers -> Script callbacks                   |
+-----------------------------------------------------------------------------+
```

---

## 3. รูปแบบข้อมูลมาตรฐาน (Data Schema: .anmx)

ไฟล์ที่ Export จาก Animux Editor จะเป็น JSON ก้อนเดียวที่มีนามสกุล `.anmx` รวมทั้งโครงสร้าง UI และข้อมูล Animation คลิป:

```json
{
  "version": "1.0.0",
  "generator": "Animux UI Engine",
  "meta": {
    "projectName": "ShopUI",
    "referenceResolution": [1920, 1080],
    "author": "Animux Editor"
  },
  "assetMap": {
    "img_card_bg": {
      "localPath": "assets/card_bg.png",
      "robloxAssetId": ""
    },
    "img_btn_buy": {
      "localPath": "assets/btn_buy.png",
      "robloxAssetId": ""
    }
  },
  "hierarchy": {
    "id": "node_root",
    "name": "ShopDialog",
    "className": "CanvasGroup",
    "rect": {
      "anchorMin": [0.5, 0.5],
      "anchorMax": [0.5, 0.5],
      "pivot": [0.5, 0.5],
      "position": [0, 0],
      "size": [700, 500]
    },
    "properties": {
      "GroupTransparency": 0,
      "BackgroundColor3": [30, 32, 40]
    },
    "components": [
      { "type": "UICorner", "CornerRadius": [0, 16] },
      { "type": "UIStroke", "Thickness": 2, "Color": [255, 255, 255], "Transparency": 0.8 }
    ],
    "children": [
      {
        "id": "node_title",
        "name": "TitleLabel",
        "className": "TextLabel",
        "rect": {
          "anchorMin": [0.5, 1.0],
          "anchorMax": [0.5, 1.0],
          "pivot": [0.5, 1.0],
          "position": [0, -30],
          "size": [400, 50]
        },
        "properties": {
          "Text": "ITEM SHOP",
          "TextColor3": [255, 255, 255],
          "TextSize": 28,
          "FontFace": "FredokaOne"
        },
        "children": []
      },
      {
        "id": "node_close_btn",
        "name": "CloseButton",
        "className": "ImageButton",
        "rect": {
          "anchorMin": [1.0, 1.0],
          "anchorMax": [1.0, 1.0],
          "pivot": [1.0, 1.0],
          "position": [-20, -20],
          "size": [40, 40]
        },
        "properties": {
          "ImageKey": "img_card_bg"
        },
        "children": []
      }
    ]
  },
  "animations": {
    "isAnimatorRoot": true,
    "defaultClip": "Idle",
    "clips": [
      {
        "name": "Open",
        "duration": 0.45,
        "loop": false,
        "tracks": [
          {
            "targetNode": "node_root",
            "property": "Size",
            "keyframes": [
              { "time": 0.0, "value": [0, 0], "easing": "OutBack", "bezier": [0.34, 1.56, 0.64, 1.0] },
              { "time": 0.45, "value": [700, 500], "easing": "Linear" }
            ]
          },
          {
            "targetNode": "node_root",
            "property": "GroupTransparency",
            "keyframes": [
              { "time": 0.0, "value": 1.0, "easing": "QuadOut" },
              { "time": 0.2, "value": 0.0, "easing": "Linear" }
            ]
          },
          {
            "targetNode": "node_title",
            "property": "Position",
            "keyframes": [
              { "time": 0.0, "value": [0, 20], "easing": "OutBack" },
              { "time": 0.35, "value": [0, -30], "easing": "Linear" }
            ]
          }
        ],
        "events": [
          { "time": 0.45, "name": "OnOpenCompleted" }
        ]
      },
      {
        "name": "Close",
        "duration": 0.25,
        "loop": false,
        "tracks": [
          {
            "targetNode": "node_root",
            "property": "Size",
            "keyframes": [
              { "time": 0.0, "value": [700, 500], "easing": "InBack" },
              { "time": 0.25, "value": [0, 0], "easing": "Linear" }
            ]
          },
          {
            "targetNode": "node_root",
            "property": "GroupTransparency",
            "keyframes": [
              { "time": 0.0, "value": 0.0, "easing": "Linear" },
              { "time": 0.25, "value": 1.0, "easing": "Linear" }
            ]
          }
        ],
        "events": []
      },
      {
        "name": "Idle",
        "duration": 2.0,
        "loop": true,
        "tracks": [
          {
            "targetNode": "node_title",
            "property": "Rotation",
            "keyframes": [
              { "time": 0.0, "value": -1.5, "easing": "SineInOut" },
              { "time": 1.0, "value": 1.5, "easing": "SineInOut" },
              { "time": 2.0, "value": -1.5, "easing": "Linear" }
            ]
          }
        ],
        "events": []
      }
    ]
  }
}
```

---

## 4. โครงสร้างและการทำงานของแต่ละส่วน (Detailed Component Design)

### 4.1 Standalone Editor (Animux Electron App)

โครงสร้างโฟลเดอร์ของตัว Desktop App:
```text
animux-editor/
|-- package.json
|-- electron/
|   |-- main.ts                  # Window lifecycle, native file dialogs, IPC
|   `-- preload.ts               # Secure bridge to renderer
|-- src/
|   |-- core/
|   |   |-- ast.ts               # UI Tree data structures
|   |   |-- timeline.ts          # Keyframe calculation & curves
|   |   `-- exporter.ts          # Convert state to .anmx JSON
|   |-- components/
|   |   |-- Canvas/              # PixiJS / WebGL / HTML Canvas Viewport
|   |   |-- Hierarchy/           # Tree View with Drag & Drop
|   |   |-- Inspector/           # Property editors (RectTransform, Color, Text)
|   |   |-- Timeline/            # Dope Sheet, Tracks, Curves, Ruler, Playhead
|   |   `-- AssetShelf/          # Local image gallery & Roblox ID inputs
|   `-- stores/
|       |-- projectStore.ts      # Active project, undo/redo history
|       `-- animationStore.ts    # Selected clip, playhead time, playing state
```

#### หน้าที่และการทำงานใน Animux Editor:
1. **Canvas Viewport:**
   - วาด UI แบบ WYSIWYG ตามลำดับ Hierarchy
   - สลับ Resolution จำลอง (เช่น 1920x1080, Phone 844x390, iPad 1024x768)
   - ปรับตำแหน่งด้วยการลาก Gizmo หรือกรอกพิกัดแบบ RectTransform (Anchor, Pivot, Size, Position)
2. **Inspector Panel:**
   - กำหนดประเภท GuiObject (Frame, CanvasGroup, ImageLabel, TextLabel, ImageButton, TextButton)
   - เพิ่ม Modifier/Component เช่น `UICorner`, `UIStroke`, `UIPadding`, `UIAspectRatioConstraint`
   - ติ๊กเปิด/ปิด `Is Animator Root` เพื่อระบุว่า Object นี้เป็นตัวคุม Animation ประจำหน้าต่าง
3. **Animation Timeline (Dope Sheet & Curve Editor):**
   - จัดการคลิป (`+ New Clip`: ตั้งชื่อคลิป เช่น `Open`, `Close`, `Hover`, `Click`, `Bounce`)
   - ปุ่ม Add Track: เลือก Node ลูกที่ต้องการขยับ และเลือก Property (Position, Size, Rotation, Transparency, GroupTransparency, BackgroundColor, etc.)
   - ใส่ Keyframe: คลิกบนไทม์ไลน์ -> ขยับ Property บน Inspector หรือ Canvas -> บันทึก Keyframe อัตโนมัติ
   - Easing Editor: รองรับ Standard Easing Presets (Linear, Quad, Cubic, Quart, Sine, Back, Bounce) และ Custom Bezier Handle (P1, P2)
   - Preview Playback: กด Spacebar หรือปุ่ม Play เพื่อดูการเคลื่อนไหวบน Canvas ทันที มีแถบ Scrub เพื่อเลื่อนเวลาไปดูแต่ละเฟรม
4. **Export Engine:**
   - รวมข้อมูลโครงสร้าง Node ทั้งหมดและตาราง Clips ออกมาเป็นไฟล์ `.anmx` หรือคัดลอก JSON ลง Clipboard

---

### 4.2 Roblox Studio Plugin (Animux Studio Plugin)

โครงสร้างโฟลเดอร์ของ Plugin (Luau / Rojo):
```text
src/Plugin/
|-- init.server.luau             # Entry point, Toolbar, DockWidget setup
|-- Core/
|   |-- EngineInstaller.luau     # Unpacks Luau Runtime into ReplicatedStorage
|   |-- ProjectImporter.luau     # Parses .anmx -> Spawns native Instances
|   |-- RectConverter.luau       # RectTransform -> UDim2 conversion math
|   `-- AssetBinder.luau         # Resolves image assets & assigns IDs
|-- UI/
|   |-- PluginPanel.luau         # DockWidget UI
|   |-- DynamicInspector.luau    # Selection listener & clip viewer
|   `-- EditModePlayer.luau      # Timeline playback engine in Studio Edit mode
```

#### หน้าที่และการทำงานใน Animux Studio Plugin:
1. **ปุ่ม One-Click Setup Core:**
   - กดปุ่ม "Install Animux Core" บน Ribbon Bar
   - Plugin จะสร้างโฟลเดอร์ `ReplicatedStorage.Packages.Animux` อัตโนมัติ (ประกอบด้วย Runtime Player และ Interpolation modules) โดยไม่ต้องเขียนสคริปต์เอง
2. **ปุ่ม Import Project:**
   - เลือกไฟล์ `.anmx` จากเครื่อง (หรือ Paste JSON)
   - แปลง Hierarchy เป็น Native Roblox Objects:
     - คำนวณ Anchor + Pivot สู่ UDim2
     - วาง Instance ลงใน `ScreenGui` ที่เลือก หรือสร้าง `ScreenGui` ใหม่ลง `StarterGui`
     - ใส่ Tag `AnimuxRoot` ผ่าน CollectionService
     - บันทึก Animation Data ไว้ใน `ModuleScript` ชื่อ `_AnimuxData` ใต้ Root Object
3. **Dynamic Selection Inspector (ระบบตรวจสอบอัตโนมัติเมื่อเลือก UI):**
   - เมื่อผู้ใช้คลิกเลือก Object ใดๆ ใน Explorer หรือ Viewport:
     - ระบบจะเช็คว่า Object นั้นมี `_AnimuxData` อยู่ที่ตัวเอง หรือมี Parent/Ancestor ที่เป็น Animator Root หรือไม่
     - หากพบ: Panel จะแสดงรายชื่อคลิปทั้งหมดขึ้นมาทันที เช่น `[Open]`, `[Close]`, `[Idle]`
     - หากเลือกที่ Sub-element (เช่น Button หรือ Icon): Panel จะแสดงเฉพาะ Track ที่เกี่ยวข้องกับชิ้นนั้น หรือให้เลือกเล่นคลิปของ Root เพื่อดูผลกระทบรวม
4. **Edit-Mode Live Preview (เล่น Animation เพื่อทดสอบได้ทันที):**
   - มีปุ่ม `Play`, `Stop`, และ Time Slider ใน Plugin DockWidget
   - เมื่อกด `Play`: ปลั๊กอินใช้ `RunService.Heartbeat` รันการ interpolate ใน Edit mode โดยตรง (ไม่ต้องกด Play Game)
   - เมื่อกด `Stop`: ปลั๊กอินจะ Reset ค่า Transform และ Transparency ทั้งหมดกลับสู่จุดเริ่มต้นก่อนเล่น (Cached Initial State) ป้องกันไม่ให้ UI พังหรือค้างกลางคลิป
5. **Asset Replace Panel:**
   - แสดงตารางภาพทั้งหมดที่ยังเป็น Placeholder
   - ช่องใส่ `rbxassetid://` คู่กับชื่อภาพต้นฉบับ เมื่อใส่ Asset ID แล้วกด Apply ภาพใน UI จะอัปเดตทันที

---

### 4.3 In-Game Luau Runtime Engine (Animux Runtime)

โครงสร้างของ Runtime Engine ที่ติดตั้งลงในเกม:
```text
ReplicatedStorage/Packages/Animux/
|-- init.luau                    # Main API
|-- AnimatorInstance.luau        # Object controller per Root UI
|-- Interpolator.luau            # Bezier & Easing math calculation
|-- TrackPlayer.luau             # Updates GuiObject properties per frame
`-- Signal.luau                  # Fast event dispatching
```

#### การทำงานของ Runtime Engine:
- **Zero Configuration:** เมื่อ UI ถูก Import เข้ามา ตัว Root จะมี Module Data อยู่ในตัว Script ในเกมสามารถเรียกใช้งานได้ทันที
- **คำสั่งสคริปต์ที่กระชับและใช้งานง่าย:**

```lua
local Animux = require(ReplicatedStorage.Packages.Animux)

-- ดึง Animator จาก UI Root (เช่น ScreenGui หรือ Frame หลัก)
local dialog = Animux.get(playerGui.ScreenGui.ShopDialog)

-- เล่น Animation ด้วยคำสั่งบรรทัดเดียว
dialog:Play("Open")

-- รองรับ Chaining, Marker Events, และ Await
dialog:Play("Open")
    :OnMarker("OnOpenCompleted", function()
        print("Dialog fully opened!")
    end)
    :Await()

-- เล่นแบบ Loop
dialog:Play("Idle")

-- หยุดการเล่น
dialog:Stop()
```

- **ระบบ Hierarchical Playback:**
  - เมื่อสั่ง `dialog:Play("Open")` ตัว Engine จะอ่าน Tracks ในคลิป
  - Track ไหนชี้ไปที่ Root -> ปรับ Root
  - Track ไหนชี้ไปที่ลูก (`TitleLabel`, `CloseButton`) -> ปรับลูกไปพร้อมกันตามเวลาในไทม์ไลน์
  - ทำงานด้วยความเร็วสูง ใช้ Task Pooling และคำนวณเฉพาะ Properties ที่มีการเปลี่ยนแปลงในเฟรมนั้นๆ

---

## 5. แผนการทำงานและขั้นตอนการพัฒนาเชิงเทคนิค (Step-by-Step Implementation Pipeline)

ขั้นตอนการสร้างระบบถูกแบ่งออกเป็น 5 ลำดับงานตามโครงสร้างระบบ:

```text
[Step 1: Data Contract & Math]
       |
       v
[Step 2: Animux Luau Runtime Engine]
       |
       v
[Step 3: Animux Studio Plugin]
       |
       v
[Step 4: Animux Editor (Electron .exe)]
       |
       v
[Step 5: Pipeline Integration & Asset Tooling]
```

### ขั้นตอนที่ 1: กำหนด Data Contract และ Math Conversion
1. สร้าง JSON Schema กำหนดรูปแบบของ Node Tree, RectTransform, Track, Keyframe, Easing, และ Event Markers ในนามสกุล `.anmx`
2. เขียนสูตรคณิตศาสตร์แปลง RectTransform (AnchorMin/Max, Pivot, AnchoredPosition, SizeDelta) เป็น Roblox `UDim2` + `AnchorPoint`
3. เขียนฟังก์ชัน Bezier Curve Math ในทั้ง TypeScript (สำหรับ Electron) และ Luau (สำหรับ Roblox) เพื่อให้การคำนวณการเคลื่อนไหวตรงกัน 100%

### ขั้นตอนที่ 2: พัฒนา Animux Luau Runtime Engine
1. สร้างโมดูล `Interpolator.luau` คำนวณ Keyframe Stepping ตามเวลา (Delta Time) และ Easing Curves
2. สร้าง `AnimatorInstance.luau` รับผิดชอบการเล่นคลิป, ควบคุม Loop, Stop, Reset, และยิง Event Markers
3. สร้าง `init.luau` (`Animux`) เป็น Facade API หลักสำหรับให้นักพัฒนาเรียกใช้งานใน Gameplay Script

### ขั้นตอนที่ 3: พัฒนา Animux Studio Plugin
1. สร้าง DockWidget GUI สำหรับเป็นหน้าต่างควบคุมของ Plugin ใน Roblox Studio
2. พัฒนาระบบ `EngineInstaller`: วาง Runtime Module ลงใน `ReplicatedStorage.Packages.Animux` เมื่อกดปุ่ม Setup
3. พัฒนาระบบ `ProjectImporter`: อ่านไฟล์ `.anmx` แล้วสร้าง Instances พร้อมผูก Components (`UICorner`, `UIStroke`, etc.) และบันทึก `_AnimuxData`
4. พัฒนาระบบ `DynamicSelectionInspector`: ผูกกับ `Selection.SelectionChanged` เพื่ออ่านคลิปของ UI ที่เลือกอยู่ขึ้นมาแสดงบน Panel อัตโนมัติ
5. พัฒนาระบบ `EditModePlayer`: ใช้ `RunService.Heartbeat` รันแอนิเมชันตัวอย่างใน Edit Mode พร้อมปุ่ม Play / Stop / Time Slider

### ขั้นตอนที่ 4: พัฒนา Animux Editor (Electron Standalone .exe)
1. เซ็ตอัปโปรเจกต์ Electron + React / Vite
2. สร้าง Canvas Viewport สำหรับจัดวาง UI, แสดงขอบเขตหน้าจอ, และเลือก Resolution
3. สร้าง Hierarchy Panel (จัดลำดับ Parent-Child ได้อย่างอิสระ) และ Inspector Panel (ปรับค่า RectTransform และ Components)
4. สร้าง Timeline Panel (Dope Sheet, Curve Editor, จัดการ Keyframes, เพิ่ม/ลบ Tracks, สร้าง Clips)
5. สร้างระบบ Preview Playback ในตัว Editor เอง เพื่อทดสอบการเคลื่อนไหวแบบ Real-time ก่อนบันทึก
6. สร้างระบบ Export บันทึกเป็นไฟล์ `.anmx` (JSON) และแพ็กเกจเป็น `Animux.exe`

### ขั้นตอนที่ 5: การเชื่อมต่อระบบและจัดการ Asset (Asset Pipeline)
1. ทำระบบ Asset Shelf ใน Electron รองรับการลากภาพ PNG/JPG เข้ามาเป็น Mockup หน้ากากใน Canvas
2. ทำหน้าต่าง Asset Mapping ใน Plugin สำหรับกรอก `rbxassetid://` แทนที่ภาพ Mockup ภายหลังการ Import
3. ทดสอบการทำงานครบวงจร (End-to-End Test):
   - ออกแบบ UI และทำ Animation ใน Animux Editor
   - Export ไฟล์ `.anmx`
   - Import เข้า Studio ผ่าน Animux Plugin
   - ทดสอบ Play ใน Edit mode ผ่าน Plugin Panel
   - เขียน LocalScript ในเกมสั่ง `Animux.play(...)` เพื่อยืนยันการทำงานจริง

---

## 6. คู่มือขั้นตอนการใช้งานจริงเมื่อระบบสร้างเสร็จ (End-to-End User Manual & Agent Target DX)

ส่วนนี้เขียนขึ้นเพื่อให้ Developer หรือ AI Agent ที่รับช่วงต่อเข้าใจเป้าหมายของประสบการณ์การใช้งาน (Developer Experience - DX) ว่าเมื่อสร้างทุกส่วนเสร็จสมบูรณ์แล้ว Workflow การใช้งานจริงในแต่ละวันจะเป็นอย่างไรตั้งแต่ต้นจนจบ

```text
[Step 1: Setup Core] -> [Step 2: Create in Animux.exe] -> [Step 3: Import via Plugin]
                                                                  |
                                                                  v
[Step 6: In-Game Script] <- [Step 5: Replace Assets] <- [Step 4: Preview in Studio]
```

---

### Step 1: ติดตั้ง Runtime Engine ครั้งแรก (One-time Project Setup)
1. เปิดโปรเจกต์เกมใน Roblox Studio
2. บน Ribbon Bar ไปที่แท็บ `Plugins` -> คลิกไอคอน **`Animux`**
3. หน้าต่าง DockWidget ของ Animux จะเปิดขึ้นมา
4. คลิกปุ่ม **"Install Animux Core"**
5. **สิ่งที่เกิดขึ้นเบื้องหลัง:** ปลั๊กอินจะสร้างโฟลเดอร์ `ReplicatedStorage.Packages.Animux` ให้ทันที โดยมี Runtime Modules (`init.luau`, `Interpolator.luau`, `AnimatorInstance.luau`) พร้อมใช้งาน โดยที่ Developer ไม่ต้องเขียนหรือก็อปปี้สคริปต์เอง

---

### Step 2: ออกแบบและทำ Animation บน Animux Editor (Desktop Workflow)
1. เปิดโปรแกรม `Animux.exe` บนเครื่องคอมพิวเตอร์
2. เลือก Resolution อ้างอิง เช่น `1920x1080` (หรือเลือกพรีวิวเป็นจอมือถือ/แท็บเล็ต)
3. **จัด Layout ใน Canvas & Hierarchy:**
   - สร้าง Root Container เช่น `ShopDialog` (ประเภท `CanvasGroup`)
   - ปรับ RectTransform: กึ่งกลางหน้าจอ (`Anchor [0.5, 0.5]`, `Pivot [0.5, 0.5]`, `Size [700, 500]`)
   - เพิ่ม Element ลูก: `TitleLabel`, `ItemGrid`, `CloseButton`
   - ลากไฟล์ภาพ PNG จากเครื่อง (เช่น `btn_close.png`) มาวางใส่ปุ่มเพื่อเป็น Mockup หน้ากาก
4. **ทำ Animation ใน Timeline Panel:**
   - คลิกที่ Root `ShopDialog` -> ติ๊กเครื่องหมาย `Is Animator Root`
   - คลิกปุ่ม `+ New Clip` -> ตั้งชื่อคลิปว่า `Open`
   - เพิ่ม Property Tracks:
     - `ShopDialog.Size`: เฟรม 0.0s = `[0, 0]` -> เฟรม 0.4s = `[700, 500]` (Easing: `OutBack`)
     - `ShopDialog.GroupTransparency`: เฟรม 0.0s = `1.0` -> เฟรม 0.2s = `0.0`
     - `TitleLabel.Position`: เฟรม 0.0s = `[0, 30]` -> เฟรม 0.35s = `[0, -30]` (Easing: `OutBack`)
   - เพิ่ม Event Marker ที่วินาที 0.4: ตั้งชื่อ Event ว่า `OnOpenReady`
   - สร้างคลิปอื่นๆ เพิ่มเติมตามต้องการ เช่น `Close` (หดหายไป) หรือ `Idle` (ลอยขยับเบาๆ)
5. **ทดสอบในตัว Editor:**
   - กดปุ่ม Spacebar เพื่อ Play / Pause ดูผลลัพธ์แบบ Real-time
   - ลากหัวอ่าน (Playhead) เพื่อตรวจเช็คความเนียนของแต่ละคีย์เฟรม
6. **บันทึกและ Export:**
   - ไปที่เมนู `File` -> `Export Bundle (.anmx)`
   - บันทึกไฟล์ออกมาเป็น `ShopDialog.anmx`

---

### Step 3: นำเข้า UI สู่ Roblox Studio (Import Workflow)
1. สลับหน้าต่างกลับมาที่ Roblox Studio
2. ที่หน้าต่าง **Animux Plugin** คลิกปุ่ม **"Import .anmx"**
3. เลือกไฟล์ `ShopDialog.anmx` ที่เพิ่ง Export ออกมา
4. **สิ่งที่เกิดขึ้นเบื้องหลัง:**
   - ปลั๊กอินจะสร้าง Native GUI (`ScreenGui` หรือ `CanvasGroup`) ในตำแหน่งที่เลือก (เช่น `StarterGui.Screens`)
   - สเกล, พิกัด, มุมโค้ง (`UICorner`), ขอบเส้น (`UIStroke`), และรูปภาพ Mockup จะถูกตั้งค่าตามที่ออกแบบไว้เป๊ะๆ
   - ปลั๊กอินจะแนบ `ModuleScript` ชื่อ `_AnimuxData` (เก็บข้อมูล Tracks และ Keyframes) ไว้ใต้ Root `ShopDialog`
   - ติด Tag `AnimuxRoot` ผ่าน CollectionService เพื่อให้ระบบ Runtime รู้จัก

---

### Step 4: ทดสอบ Animation ใน Studio โดยไม่ต้องเปิดเกม (Edit-Mode Preview)
1. ใน Explorer ของ Studio ให้คลิกเลือก Object `ShopDialog`
2. หน้าต่าง Animux Plugin จะอัปเดตแบบ Dynamic ทันที:
   - แสดงสถานะ: `Selected: ShopDialog (Animator Root)`
   - แสดงรายการคลิปที่พบ: `[Open]`, `[Close]`, `[Idle]`
3. **การทดสอบ:**
   - คลิกปุ่ม **`Play`** ข้างคลิป `Open`
   - UI บนหน้าจอ Viewport ใน Studio จะขยับเล่นแอนิเมชันเปิดหน้าต่างให้ดูสดๆ ทันที
   - คลิกปุ่ม **`Stop`**: UI จะถูก Reset พิกัดและความโปร่งใสกลับคืนสู่ค่าตั้งต้นอย่างปลอดภัย
   - (ออปชันเสริม) หากคลิกเลือกที่ปุ่มลูกเดี่ยวๆ เช่น `CloseButton`: หน้าต่างปลั๊กอินจะแสดงว่าปุ่มนี้ถูกผูกไว้ในคลิปไหนบ้าง หรือให้เลือกทดสอบเฉพาะ Sub-clip ของปุ่มนั้นได้

---

### Step 5: แทนที่ภาพ Mockup ด้วย Asset จริง (Asset Replacement Pipeline)
1. ที่หน้าต่าง Animux Plugin สลับไปที่แท็บ **"Asset Replacer"**
2. ปลั๊กอินจะลิสต์รูปภาพทั้งหมดที่นำเข้ามา เช่น:
   - `img_card_bg` (ใช้ไฟล์ Local: `assets/card_bg.png`)
   - `img_btn_buy` (ใช้ไฟล์ Local: `assets/btn_buy.png`)
3. นำ Roblox Asset ID ที่อัปโหลดแล้วมาวางใส่ในช่องข้อความ (เช่น `rbxassetid://1234567890`)
4. คลิกปุ่ม **"Apply Asset IDs"**
5. ภาพบนหน้าจอจะถูกเปลี่ยนเป็นภาพจริงบน Roblox ทันทีโดยไม่สูญเสียการตั้งค่าหรือการผูกแอนิเมชันใดๆ

---

### Step 6: การเขียนสคริปต์ใช้งานในเกม (In-Game Scripting)
เมื่อต้องการให้หน้าต่างนี้ทำงานร่วมกับ Gameplay Logic นักพัฒนาเขียน LocalScript เพียงไม่กี่บรรทัด:

```lua
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")

local Animux = require(ReplicatedStorage.Packages.Animux)

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")
local shopDialog = playerGui.MainGui.ShopDialog
local openShopButton = playerGui.HUD.OpenShopButton

-- 1. ดึง Instance Controller ของ Animux
local dialogAnimator = Animux.get(shopDialog)

-- 2. เมื่อผู้เล่นกดปุ่มเปิดร้านค้า
openShopButton.Activated:Connect(function()
    shopDialog.Visible = true
    
    dialogAnimator:Play("Open")
        :OnMarker("OnOpenReady", function()
            -- ทำงานเมื่อเล่นมาถึง Marker กลางคลิป เช่น เล่นเสียงหรือโหลดข้อมูลไอเทม
            print("Dialog opened and ready!")
        end)
end)

-- 3. เมื่อผู้เล่นกดปุ่มปิดร้านค้า
shopDialog.CloseButton.Activated:Connect(function()
    dialogAnimator:Play("Close"):Await() -- รอจนกว่าคลิปปิดจะเล่นจบ
    shopDialog.Visible = false
end)
```

---

### Step 7: การอัปเดตงานเมื่อต้องการแก้ไข (Iteration & Update Loop)
1. หาก UI Designer ต้องการปรับความเด้งของกราฟหรือแก้ขนาดปุ่มในภายหลัง:
   - เปิด `Animux.exe` แก้ไข Keyframe หรือ Layout ตามต้องการ
   - กด Export ทับไฟล์ `ShopDialog.anmx`
2. กลับมาที่ Studio คลิกที่ `ShopDialog` ใน Explorer
3. ในปลั๊กอินกด **"Update Existing (.anmx)"**:
   - ปลั๊กอินจะอัปเดตเฉพาะ Data และ Keyframe Tracks ใน `_AnimuxData`
   - สคริปต์เกม การเชื่อมต่อสัญญาณ Event และโครงสร้างที่ Dev เขียนไว้จะไม่พังหรือสูญหาย

---

## 7. ระบบ UI & UX Design System ของ Animux (Figma / GitHub Dark Theme, Resizable Panes & Curve Editor)

เป้าหมายด้านความรู้สึกและภาพลักษณ์ของโปรแกรมคือ **"Professional Software Tooling"** เช่นเดียวกับ Figma, VS Code, หรือ GitHub Desktop โดย **ปราศจาก AI Slop** (ไม่มีปุ่มมนพองเกินเหตุ, ไม่มีแสงฟุ้งนีออนเลอะเทอะ, และไม่มีเงาเบลอแบบ Glassmorphism ที่กินทรัพยากร) ทุกอย่างเน้นความคมชัด ความหนาแน่นของข้อมูล (Information Density) และขอบเขตหน้าต่างที่ใช้งานได้จริง

### 7.1 โทนสีและ Design Tokens (Figma & GitHub Engineering Aesthetic)
- **Background Base:** `#0d1117` (Canvas Backdrop / Deep Dark)
- **Surface / Panel Background:** `#161b22` (Hierarchy, Inspector, Timeline Container)
- **Header / Secondary Surface:** `#21262d` (Toolbar, Section Headers, Tab Bars)
- **Borders & Dividers:** `1px solid #30363d` (เส้นคมชัด แบ่งโซนชัดเจน)
- **Text Color:** `#c9d1d9` (Normal Text), `#f0f6fc` (Heading / Active Value), `#8b949e` (Muted Label)
- **Accent & Selection:** `#238636` (Primary Action), `#1f6feb` (Active Selection / Gizmo Blue), `#58a6ff` (Curves / Keyframe Nodes)
- **Typography:** Inter หรือ Geist Mono ขนาดกะทัดรัด (11px ถึง 13px) ให้แสดงผลข้อมูลได้มากในพื้นที่จำกัด

---

### 7.2 ระบบหน้าต่างยืดหดได้ตามต้องการ (Drag Resizable Panels)

โครงสร้าง Layout ถูกออกแบบด้วยระบบ Multi-Splitter (Horizontal & Vertical Resizing):

```text
+------------------------------------------------------------------------------------+
|  Top Header Bar (File, Edit, Resolution Switcher: 1080p / Phone, Zoom, Export)     |
+-------------------+--------------------------------------------+-------------------+
|  [Left Panel]     |  [Center Viewport]                         |  [Right Panel]    |
|  - Hierarchy Tree |  - Infinite Canvas (Pan / Zoom)            |  - Inspector      |
|  - Asset Library  |  - Screen Frame Boundary                   |  - RectTransform  |
|                   |  - Multi-select & Transform Gizmos         |  - Style & Props  |
|                   |                                            |  - Components     |
| <-> Resizable     |                                            | <-> Resizable     |
| (Width: 200-450px)|                                            | (Width: 240-500px)|
+-------------------+--------------------------------------------+-------------------+
| ^^^ Vertical Splitter (Height: 140px - 600px)                                      |
|  [Bottom Panel: Timeline & Curve Editor]                                           |
|  - Dope Sheet Mode / Curve Graph Mode Toggle                                       |
|  - Multi-track timeline, Bezier Curve Editor, Tangent Handles, Playhead Controls   |
+------------------------------------------------------------------------------------+
```

#### กลไกการ Resizing (Drag Splitters):
1. **Horizontal Splitters (ระหว่าง Left/Center และ Center/Right):**
   - มีเส้นแบ่งขนาด 1px พร้อม Hit Area กว้าง 6px เมื่อเลื่อนเมาส์ไปชี้จะเปลี่ยนเคอร์เซอร์เป็น `col-resize`
   - สามารถคลิกลากซ้าย-ขวา เพื่อขยายหน้าต่าง Inspector หรือ Hierarchy ได้อย่างอิสระ
   - มีการล็อกค่าขั้นต่ำ (Min-width) และค่าสูงสุด (Max-width) เพื่อป้องกันหน้าต่างบีบจนพัง
2. **Vertical Splitter (ระหว่าง Viewport กลาง และ Timeline ล่าง):**
   - มีเส้นแบ่งแนวนอน เมื่อเลื่อนเมาส์ไปชี้จะเปลี่ยนเคอร์เซอร์เป็น `row-resize`
   - สามารถคลิกลากขึ้น-ลง เพื่อขยายพื้นที่ Timeline และ Curve Editor ได้เต็มจอเมื่อต้องการดัดกราฟแบบละเอียด

---

### 7.3 หน้าต่าง Curve Editor (Animation Graph Editor สไตล์ Unity / After Effects)

Animux รองรับการสลับโหมดมุมมองใน Timeline ได้ 2 รูปแบบ:
1. **Dope Sheet Mode:** แสดง Keyframe เป็นรูปข้าวหลามตัด (Diamonds) บนแถบเวลา สำหรับจัดจังหวะรวม (Timing & Spacing)
2. **Curve Editor Mode (Graph View):** แสดงเส้นกราฟพิกัดเวลา (X = Time, Y = Value) สำหรับดัดความโค้งของความเร็ว:
   - **Bezier Tangent Handles:** แต่ละ Keyframe บนกราฟจะมีก้านจับ (Handles) ยื่นออกมาสองข้าง (In-Tangent และ Out-Tangent)
   - **Handle Modes:**
     - *Free Smooth:* ก้านซ้ายขวาทำมุมต่อเนื่องกัน ดัดความโค้งนุ่มนวล
     - *Broken / Sharp:* ก้านซ้ายขวาหักมุมแยกอิสระ เหมาะสำหรับแอนิเมชันกระแทก (Bounce / Impact)
     - *Flat:* ก้านขนานกับแนวนอน ความเร็วเริ่มหรือจบเป็นศูนย์
     - *Linear:* เส้นตรงระหว่างคีย์เฟรม ไม่มีความโค้ง
   - **Box Selection & Multi-key Edit:** ลากเมาส์คลุม Keyframe หลายตัวพร้อมกันเพื่อขยับหรือปรับสเกลค่าความเร็วไปพร้อมกัน

---

## 8. สถาปัตยกรรมการจัดเก็บไฟล์: Save Project vs Export สำหรับ Studio (.anmx Container)

### 8.1 สรุปข้อตัดสินใจ: รวมเป็นไฟล์เดียว (.anmx แบบ Zip Container) หรือแยกไฟล์?

**คำตอบและข้อแนะนำที่ดีที่สุด:** **ใช้รูปแบบ Unified Package Container นามสกุล `.anmx` (เป็น Zip Container ในตัว)** เหมือนไฟล์ `.blend` ของ Blender หรือ `.docx` ของ Word

#### ทำไมโครงสร้างนี้ถึงสมบูรณ์แบบที่สุด?
- **ไม่มีปัญหา Path รูปภาพขาด (Zero Broken Assets):** หากบันทึกเป็นแค่ JSON ธรรมดา แล้วแยกโฟลเดอร์รูปภาพไว้ข้างนอก เวลาย้ายไฟล์ไปเปิดเครื่องอื่น รูปจะหายทันที (`Missing Texture`) การเก็บแบบ Zip Pack จะรวมทั้งรูป PNG และโครงสร้างข้อมูลไว้ในไฟล์เดียวเสมอ
- **เปิดและบันทึกใน Animux ได้ทันที:** ดับเบิลคลิกไฟล์ `ShopDialog.anmx` โปรแกรม `Animux.exe` จะแตกไฟล์เข้า Memory Cache แล้วเปิดงานขึ้นมาพร้อมรูปภาพครบถ้วน 100%

---

### 8.2 โครงสร้างภายในของไฟล์ `.anmx` (Zip Package Structure)

```text
ShopDialog.anmx  (บีบอัดเป็น Zip Container)
|-- manifest.json         # เวอร์ชั่นของ Animux, วันที่แก้ไข, Resolution อ้างอิง
|-- project.json          # โครงสร้าง UI Hierarchy, RectTransform, สี, ฟอนต์, สไตล์
|-- animations.json       # คลิปทั้งหมด (Open, Close), Tracks, Keyframes, Bezier Tangents
`-- assets/               # รูปภาพ Mockup ทั้งหมดที่ใช้ในหน้าต่างนี้
    |-- card_bg.png
    |-- btn_buy.png
    `-- icon_close.png
```

---

### 8.3 เมื่อนำเข้าสู่ Roblox Studio ปลั๊กอินอ่านไฟล์อย่างไร?

ในทางเทคนิค **Roblox Studio ไม่สามารถแสดงผลรูปภาพ PNG ที่อยู่บน Hard Drive ของเครื่องได้โดยตรง** (Roblox บังคับว่ารูปภาพบน `ImageLabel` ในเกมต้องเป็น `rbxassetid://...` ที่อัปโหลดขึ้นเซิร์ฟเวอร์ Roblox แล้วเท่านั้น)

ดังนั้น เมื่อกด Import ไฟล์ `.anmx` ใน Studio Plugin กลไกการทำงานจะเป็นดังนี้:

1. **การอ่าน Data เข้า Studio:**
   - ผู้ใช้เลือกไฟล์ `ShopDialog.anmx` ผ่าน Plugin Import Dialog
   - ปลั๊กอินใน Studio (ใช้ Luau Zip Decompressor) อ่านไฟล์ `project.json` และ `animations.json` ภายในก้อน Zip ออกมาโดยตรง
   - ปลั๊กอินสร้าง GuiObjects ใน Studio และสร้าง `_AnimuxData` (ModuleScript) ทันที
2. **การจัดการรูปภาพ (Asset Handling):**
   - ในหน้าต่าง UI ที่สร้างขึ้น ปลั๊กอินจะใส่เป็นภาพเปล่า (หรือหน้ากากสีเทา) ไว้ชั่วคราว
   - หน้าต่างปลั๊กอินจะสแกนโฟลเดอร์ `assets/` ที่อยู่ใน `.anmx` แล้วแสดงรายชื่อรูปทั้งหมดในแท็บ **Asset Replacer** (เช่น `card_bg.png`, `btn_buy.png`)
   - ผู้ใช้เพียงแค่นำ `rbxassetid://` ที่อัปโหลดไว้แล้วมาใส่แมปคู่กัน แล้วกด Apply ภาพจริงจะปรากฏในเกมทันที
3. **ทางลัดสำหรับความเร็วสูง (Fast Clipboard Mode):**
   - ใน `Animux.exe` จะมีปุ่มทางลัด **"Copy Studio Data (Clipboard)"**
   - ผู้ใช้สามารถกดปุ่มนี้ แล้วมาที่ Studio Plugin กดปุ่ม **"Paste from Clipboard"** ได้ทันทีโดยไม่ต้องผ่าน File Dialog สำหรับงานที่ต้องการความรวดเร็ว

---

## 9. ระบบรองรับ MCP (Model Context Protocol) Server & Client สำหรับ AI Agent Automation

เพื่อให้ AI Agent (เช่น Antigravity, Claude Desktop, Cursor, หรือ Custom Agents) สามารถสั่งการ Animux เพื่อ **สร้างโครงสร้าง UI, ขยับ Keyframe, ดัด Bezier Curve, และ Export งานได้โดยอัตโนมัติผ่าน Prompt ภาษาธรรมชาติ** Animux จึงมีระบบ **Built-in MCP Server** ในตัว

```text
+-------------------------------------------------------------------------------+
|                             AI Coding Agent                                   |
|   (Antigravity / Claude Desktop / Cursor / Custom Agent with MCP Tools)       |
+---------------------------------------+---------------------------------------+
                                        |
                 Model Context Protocol (JSON-RPC over stdio / SSE)
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                       Animux Built-in MCP Server                              |
|  - Stdio Transport: รันผ่าน CLI (animux --mcp) หรือฝังใน Electron Background  |
|  - SSE Transport: รันเป็น Local Server (http://localhost:38450/sse)           |
+---------------------------------------+---------------------------------------+
                                        |
                     Controls Internal State & Canvas Engine
                                        |
                                        v
+-------------------------------------------------------------------------------+
|                         Animux Engine Core (Live / Headless)                  |
|  - Live Mode: Viewport บนหน้าจอขยับและอัปเดตแบบ Real-time ขณะ Agent สร้าง UI   |
|  - Headless Mode: ทำงานเบื้องหลัง ไม่เปิดหน้าต่าง GUI รัน Export .anmx จบใน CLI |
+-------------------------------------------------------------------------------+
```

---

### 9.1 โหมดการทำงานของ Animux MCP Server

1. **Live Interactive Mode (Agent + Human Co-design):**
   - ผู้ใช้เปิดโปรแกรม `Animux.exe` ตามปกติ
   - Animux จะเปิด Local MCP Endpoint ไว้ที่ `http://localhost:38450/sse` หรือเชื่อมต่อผ่าน stdio
   - เมื่อ AI Agent เรียกใช้ MCP Tool เพื่อเพิ่ม Frame, ปรับสี, หรือใส่ Keyframe ตัว Canvas บนหน้าจอของผู้ใช้จะ **อัปเดตสดๆ ทันที** ผู้ใช้สามารถนั่งดู Agent สร้าง UI บนหน้าจอได้แบบ Real-time
2. **Headless CLI Mode (Autonomous CI/CD Pipeline):**
   - รันคำสั่งผ่านเทอร์มินัล: `animux.exe --mcp --headless`
   - เหมาะสำหรับ AI Agent ที่ต้องการ Generate UI หรือ Animation Bundle แบบอัตโนมัติในเบื้องหลังโดยไม่ต้องเสียเวลา Render หน้าต่าง Desktop App

---

### 9.2 รายการ MCP Tools ที่ Animux เปิดให้ AI Agent ใช้งาน (Tool Catalog)

Animux ลงทะเบียน Tools มาตรฐานตามข้อกำหนดของ Model Context Protocol ดังนี้:

#### หมวดที่ 1: การจัดการโปรเจกต์ (Project & File Management)
- **`animux_new_project`**
  - พารามิเตอร์: `projectName: string`, `referenceResolution: [number, number]`
  - การทำงาน: ล้าง Canvas และสร้างโปรเจกต์ใหม่พร้อมตั้งค่าความละเอียดอ้างอิง
- **`animux_open_project`**
  - พารามิเตอร์: `filePath: string`
  - การทำงาน: เปิดไฟล์ `.anmx` จากเครื่องเพื่อนำมาแก้ไขต่อ
- **`animux_save_bundle`**
  - พารามิเตอร์: `outputPath: string`
  - การทำงาน: บันทึกและแพ็กโครงสร้างทั้งหมดเป็นไฟล์ `.anmx` (Zip Container)
- **`animux_export_studio_json`**
  - การทำงาน: คืนค่า JSON String ที่พร้อม Paste ลง Studio Plugin ทันที

#### หมวดที่ 2: โครงสร้างและการจัดวาง UI (Hierarchy & RectTransform)
- **`animux_get_hierarchy`**
  - การทำงาน: อ่านและส่งคืน Tree Hierarchy ทั้งหมดของ UI พร้อม Node ID, ตำแหน่ง, และขนาด เพื่อให้ Agent เห็นภาพรวม
- **`animux_create_node`**
  - พารามิเตอร์:
    - `parentId: string` (ระบุ Root หรือ Node แม่)
    - `className: string` (`CanvasGroup`, `Frame`, `ImageLabel`, `TextLabel`, `ImageButton`, `TextButton`)
    - `name: string` (ชื่อของ Node)
    - `rectTransform: object` (`anchorMin`, `anchorMax`, `pivot`, `position`, `size`)
    - `properties: object` (เช่น `Text`, `TextColor3`, `BackgroundColor3`, `GroupTransparency`)
  - การทำงาน: สปอว์น Node ใหม่ลงใน Hierarchy
- **`animux_set_rect_transform`**
  - พารามิเตอร์: `nodeId: string`, `rect: object`
  - การทำงาน: ปรับพิกัด, Anchor, Pivot, หรือ Size ของ Node
- **`animux_add_component`**
  - พารามิเตอร์: `nodeId: string`, `componentType: string` (`UICorner`, `UIStroke`, `UIAspectRatioConstraint`), `config: object`
  - การทำงาน: แนบ Component เสริมลงบน Node
- **`animux_delete_node`**
  - พารามิเตอร์: `nodeId: string`
  - การทำงาน: ลบ Node และลูกๆ ทั้งหมดออกจาก Tree

#### หมวดที่ 3: แอนิเมชันและไทม์ไลน์ (Animation & Motion Tracks)
- **`animux_create_clip`**
  - พารามิเตอร์: `clipName: string`, `duration: number`, `loop: boolean`
  - การทำงาน: สร้างคลิปแอนิเมชันใหม่ใน Root Animator
- **`animux_add_keyframe_track`**
  - พารามิเตอร์:
    - `clipName: string`
    - `targetNodeId: string`
    - `property: string` (`Position`, `Size`, `Rotation`, `GroupTransparency`, `BackgroundColor3`)
    - `keyframes: array` (รายการออบเจกต์ `{ time, value, easing, bezier }`)
  - การทำงาน: เพิ่ม Track และวาง Keyframes ตามช่วงเวลา
- **`animux_set_bezier_curve`**
  - พารามิเตอร์: `clipName: string`, `targetNodeId: string`, `property: string`, `keyframeIndex: number`, `tangentHandles: object`
  - การทำงาน: ดัด In-Tangent และ Out-Tangent ของเส้นกราฟอย่างละเอียด
- **`animux_add_marker`**
  - พารามิเตอร์: `clipName: string`, `time: number`, `markerName: string`
  - การทำงาน: วาง Event Marker บนไทม์ไลน์สำหรับยิงสัญญาณหาสคริปต์ในเกม

#### หมวดที่ 4: การตรวจสอบและการพรีวิว (Inspection & Preview)
- **`animux_preview_clip`**
  - พารามิเตอร์: `clipName: string`, `speed?: number`
  - การทำงาน: สั่งให้ Canvas Viewport เล่นคลิปแอนิเมชันให้ดูแบบ Real-time
- **`animux_stop_preview`**
  - การทำงาน: หยุดเล่นและคืนค่า Transform กลับสู่จุดเริ่มต้น
- **`animux_capture_viewport`**
  - การทำงาน: ถ่ายภาพหน้าจอ Canvas ในวินาทีที่กำหนด ส่งกลับเป็น Base64 หรือ Image URL เพื่อให้ Agent ใช้สายตามองเห็นผลงานการจัดหน้าจอของตัวเอง

---

### 9.3 การตั้งค่า MCP Configuration (สำหรับ AI Agent Clients)

ผู้ใช้สามารถนำบล็อกการตั้งค่านี้ไปวางในไฟล์ Config ของ AI Agent (เช่น `claude_desktop_config.json`, `antigravity.json`, หรือ `cursor.json`):

```json
{
  "mcpServers": {
    "animux": {
      "command": "C:/Program Files/Animux/Animux.exe",
      "args": ["--mcp", "--headless"],
      "env": {}
    }
  }
}
```

หรือกรณีเชื่อมต่อผ่าน SSE เมื่อเปิดแอปพลิเคชัน Animux ทิ้งไว้:

```json
{
  "mcpServers": {
    "animux_live": {
      "url": "http://localhost:38450/sse"
    }
  }
}
```

---

### 9.4 ตัวอย่างคำสั่งที่ผู้ใช้สั่ง AI Agent ผ่านระบบ MCP

เมื่อมีระบบ MCP เชื่อมต่ออยู่ ผู้ใช้สามารถสั่งงาน AI Agent ด้วยภาษาพูดได้ทันที:

- **คำสั่งสร้างหน้าต่าง:**
  > "เปิด Animux แล้วสร้างหน้าต่าง Confirm Dialog กว้าง 500x300 มีข้อความเตือน, ปุ่มตกลงสีเขียว, ปุ่มยกเลิกสีเทา และทำคลิปแอนิเมชัน `PopIn` ให้เปิดเด้งแบบ OutBack ใน 0.35 วินาที พร้อมเซฟเป็น `ConfirmDialog.anmx`"
- **การทำงานของ Agent เบื้องหลัง:**
  1. Agent เรียก `animux_new_project("ConfirmDialog", [1920, 1080])`
  2. Agent เรียก `animux_create_node` สร้าง Dialog Card, Title, Message, และ Buttons
  3. Agent เรียก `animux_add_component` ใส่ `UICorner` มุมโค้ง 14px และ `UIStroke`
  4. Agent เรียก `animux_create_clip("PopIn", 0.35, false)`
  5. Agent เรียก `animux_add_keyframe_track` ใส่คีย์เฟรม Scale `[0, 0]` สู่ `[500, 300]` ด้วย Curve `[0.34, 1.56, 0.64, 1.0]`
  6. Agent เรียก `animux_save_bundle("d:/Roblox Project/Aura Fishing/assets/ui/ConfirmDialog.anmx")`
  7. แจ้งเตือนผู้ใช้ว่าสร้างสำเร็จ และพร้อมกด Import ใน Roblox Studio ทันที



