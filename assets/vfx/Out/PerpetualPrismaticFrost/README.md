# Perpetual Prismatic Frost

ชุดภาพ VFX อ้างอิง Section 3 ของ `roblox_perpetual_prismatic_frost_aura_specification.md` เก็บต้นฉบับจาก ImageGen พร้อมชีตที่จัดขนาดแล้วและเท็กซ์เจอร์ PNG โปร่งใส

## ภาพต้นฉบับ

- `source/imagegen/` เก็บภาพพื้นดำทั้ง 4 ชีตจาก ImageGen ที่ความละเอียดต้นทาง
- `source/` เก็บชีตพื้นดำ 4 ไฟล์ที่จัดตำแหน่งและปรับขนาดแล้ว ใช้พิกัดแถวและคอลัมน์เดียวกับสเปก
- [PROMPTS.md](source/PROMPTS.md) เก็บพรอมป์จริงของทั้ง 4 ชีต

| ชีตพื้นดำ | กริด | ชื่อและขนาด PNG โปร่งใสใน `textures/` |
| --- | --- | --- |
| [ASSET_P01](source/ASSET_P01.png) · 1024 × 1024 | 2 × 2 | `ASSET_P01.png` ทั้งชีต 1024 × 1024 |
| [ASSET_P02](source/ASSET_P02.png) · 2048 × 1024 | 2 × 2 | `ASSET_P02_R1C1` ถึง `ASSET_P02_R2C2` 4 ไฟล์ ขนาด 1024 × 512 |
| [ASSET_P03](source/ASSET_P03.png) · 1536 × 1536 | 3 × 3 | `ASSET_P03_R1C1` ถึง `ASSET_P03_R3C3` 9 ไฟล์ ขนาด 512 × 512 |
| [ASSET_P04](source/ASSET_P04.png) · 1024 × 1024 | 2 × 2 | `ASSET_P04_R1C1` ถึง `ASSET_P04_R2C2` 4 ไฟล์ ขนาด 512 × 512 |

## เท็กซ์เจอร์สำหรับประกอบ VFX

`ASSET_P01` ใช้ทั้งชีตกับ `Grid2x2` และ `Loop` เฟรมเรียงจากซ้ายไปขวาแล้วลงแถวถัดไป ขอบซ้ายและขวาของริ้วลม `ASSET_P02_R2C1` กับ `ASSET_P02_R2C2` มีค่า RGBA ตรงกันสำหรับการใช้ `Beam.TextureMode = Wrap` ไฟล์ RGB พื้นดำกับ RGBA โปร่งใสใช้สีแสงชุดเดียวกัน [Roblox Flipbook Layout](https://create.roblox.com/docs/reference/engine/enums/ParticleFlipbookLayout) [Roblox Beam](https://create.roblox.com/docs/reference/engine/classes/Beam)

| เท็กซ์เจอร์ | ภาพและตำแหน่งตามสเปก |
| --- | --- |
| [ASSET_P01](textures/ASSET_P01.png) | วงพายุหิมะหมุนใต้เท้า · `PE_Ground_FrostVortex` |
| [ASSET_P02_R1C1](textures/ASSET_P02_R1C1.png) | แฟลร์รุ้งเส้นหลัก · `PE_Core_PrismaticFlare` |
| [ASSET_P02_R1C2](textures/ASSET_P02_R1C2.png) | แฟลร์รุ้งฟุ้ง · `PE_Core_PrismaticSheen` |
| [ASSET_P02_R2C1](textures/ASSET_P02_R2C1.png) | ริ้วลมฟ้าน้ำแข็งวงใน · `Beam_GroundFrostInner_L/R` |
| [ASSET_P02_R2C2](textures/ASSET_P02_R2C2.png) | เส้นลมและละอองหิมะวงนอก · `Beam_GroundFrostOuter_L/R` |
| [ASSET_P03_R1C1](textures/ASSET_P03_R1C1.png) | หมอกปริซึมม่วง ชมพู และฟ้า · `PE_Body_PrismMist_A` |
| [ASSET_P03_R1C2](textures/ASSET_P03_R1C2.png) | หมอกปริซึมฟ้า มิ้นต์ ทอง และชมพู · `PE_Body_PrismMist_B` |
| [ASSET_P03_R1C3](textures/ASSET_P03_R1C3.png) | แกนแสงขาวฟ้า · `PE_Core_GlacialOrb` |
| [ASSET_P03_R2C1](textures/ASSET_P03_R2C1.png) | ลำแสงแผ่ออกจากศูนย์กลาง · `PE_Core_RadialRays` |
| [ASSET_P03_R2C2](textures/ASSET_P03_R2C2.png) | ไอเย็นพลิ้วขึ้น · `PE_Body_FrostWisps` |
| [ASSET_P03_R2C3](textures/ASSET_P03_R2C3.png) | ระลอกน้ำแข็งวงบาง · `PE_Ground_RippleRings` |
| [ASSET_P03_R3C1](textures/ASSET_P03_R3C1.png) | ประกายเพชรสี่แฉก · `PE_Field_DiamondGlints` |
| [ASSET_P03_R3C2](textures/ASSET_P03_R3C2.png) | แสงฟ้ากระจายบนพื้น · `PE_Ground_LightPool` |
| [ASSET_P03_R3C3](textures/ASSET_P03_R3C3.png) | กลุ่มละอองหิมะเรืองแสง · `PE_Field_FrostDust` |
| [ASSET_P04_R1C1](textures/ASSET_P04_R1C1.png) | เกล็ดหิมะหกแฉกแบบแตกกิ่ง · `PE_Field_Snowflakes_A` |
| [ASSET_P04_R1C2](textures/ASSET_P04_R1C2.png) | เกล็ดหิมะหกแฉกแบบผลึก · `PE_Field_Snowflakes_B` |
| [ASSET_P04_R2C1](textures/ASSET_P04_R2C1.png) | เศษผลึกน้ำแข็งทรงเพชร |
| [ASSET_P04_R2C2](textures/ASSET_P04_R2C2.png) | ริ้วลมน้ำแข็งแนวตั้ง · `PE_Field_RisingStreaks` |
