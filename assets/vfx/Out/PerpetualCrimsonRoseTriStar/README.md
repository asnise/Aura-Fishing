# Perpetual Crimson-Rose Tri-Star Celestial Aura

ชุดภาพ VFX ตาม Section 3 ของ `roblox_perpetual_crimson_rose_tri_star_celestial_aura_specification.md`

- `source/imagegen/` เก็บ PNG ต้นฉบับจาก ImageGen ทั้ง 3 ชีต ขนาด 1254 × 1254 พิกเซล
- `source/` เก็บชีตพื้นดำ `#000000` ที่จัดศูนย์ภาพและกริดแล้ว พร้อม [พรอมป์ที่ใช้จริง](source/PROMPTS.md)
- `textures/` เก็บ PNG โปร่งใสแบบ RGBA 14 ไฟล์ แต่ละช่องมีระยะขอบโปร่งใส 12 พิกเซล

| ชีตพื้นดำ | กริด | ไฟล์ใน `textures/` |
| --- | --- | --- |
| [ASSET_T01](source/ASSET_T01.png) · 1024 × 1024 | 2 × 2 | [ASSET_T01.png](textures/ASSET_T01.png) ทั้งชีต 1024 × 1024 |
| [ASSET_T02](source/ASSET_T02.png) · 1024 × 1024 | 2 × 2 | `ASSET_T02_R1C1.png` ถึง `ASSET_T02_R2C2.png` รวม 4 ไฟล์ ขนาด 512 × 512 |
| [ASSET_T03](source/ASSET_T03.png) · 1536 × 1536 | 3 × 3 | `ASSET_T03_R1C1.png` ถึง `ASSET_T03_R3C3.png` รวม 9 ไฟล์ ขนาด 512 × 512 |

T01 เป็น nebula flipbook แบบ `Grid2x2` และ `Loop` เฟรมเรียงซ้ายบน ขวาบน ซ้ายล่าง ขวาล่าง แล้ววนกลับเฟรมแรก ส่วน T03 ปรับจากต้นฉบับเป็น 1536 × 1536 เพื่อให้เก้าช่องมีขนาด 512 × 512 เท่ากัน

## ผังสไปรต์

| เท็กซ์เจอร์ | เลเยอร์ตามสเปก |
| --- | --- |
| [ASSET_T02_R1C1](textures/ASSET_T02_R1C1.png) | ดาวสี่แฉกตั้งตรง แกนขาวคมและแสงขอบสีคริมสัน |
| [ASSET_T02_R1C2](textures/ASSET_T02_R1C2.png) | แฟลร์สี่แฉกฟุ้งของดาวกลาง |
| [ASSET_T02_R2C1](textures/ASSET_T02_R2C1.png) | ประกายดาวสี่แฉกเอียง 45 องศา |
| [ASSET_T02_R2C2](textures/ASSET_T02_R2C2.png) | ฮาโลฟุ้งรอบดาวและตัวละคร |
| [ASSET_T03_R1C1](textures/ASSET_T03_R1C1.png) | เส้นวงโคจรเสี้ยว 240 องศา ปลายเรียว |
| [ASSET_T03_R1C2](textures/ASSET_T03_R1C2.png) | เส้นวงโคจรสองเสี้ยวตรงข้ามกัน |
| [ASSET_T03_R1C3](textures/ASSET_T03_R1C3.png) | วงฮาโลบางแบบเต็มวง |
| [ASSET_T03_R2C1](textures/ASSET_T03_R2C1.png) | พลาสมาแตกแฉกรอบตัวละคร |
| [ASSET_T03_R2C2](textures/ASSET_T03_R2C2.png) | ริ้วพลาสมาโค้งพุ่งขึ้น |
| [ASSET_T03_R2C3](textures/ASSET_T03_R2C3.png) | แสงกระจายบนพื้น มองจากด้านบน |
| [ASSET_T03_R3C1](textures/ASSET_T03_R3C1.png) | ประกายดาวสี่แฉกขนาดเล็ก |
| [ASSET_T03_R3C2](textures/ASSET_T03_R3C2.png) | สะเก็ดแสงแนวตั้ง หัวสว่างหางเรียว |
| [ASSET_T03_R3C3](textures/ASSET_T03_R3C3.png) | กลุ่มละอองดาวสีชมพูขาว |

