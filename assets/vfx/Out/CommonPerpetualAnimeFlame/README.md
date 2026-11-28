# Common-Tier Perpetual Anime Flame Aura

ชุดภาพจาก Section 3 ของ `roblox_common_tier_perpetual_anime_flame_aura_specification.md` ใช้เท็กซ์เจอร์ขาว เทา และดำร่วมกันสำหรับ Azure Blue, Crimson Red และ Magenta Pink

## เท็กซ์เจอร์

| ไฟล์ | ขนาด | ภาพ |
| --- | --- | --- |
| [ASSET_C01](textures/ASSET_C01.png) | 1024 × 1024 | เปลวไฟชั้นใน พื้นดำ ชีต Flipbook 2×2 |
| [ASSET_C02](textures/ASSET_C02.png) | 1024 × 1024 | เปลวไฟหมึกชั้นนอก พื้นโปร่งใส ชีต Flipbook 2×2 |
| [ASSET_C03_R1C1](textures/ASSET_C03_R1C1.png) | 512 × 512 | แกนแสงนุ่ม |
| [ASSET_C03_R1C2](textures/ASSET_C03_R1C2.png) | 512 × 512 | ประกายสี่แฉก |
| [ASSET_C03_R2C1](textures/ASSET_C03_R2C1.png) | 512 × 512 | หยดเปลวไฟพร้อมประกายตามหลัง |
| [ASSET_C03_R2C2](textures/ASSET_C03_R2C2.png) | 512 × 512 | แสงแผ่บนพื้นแบบมองจากด้านบน |

Flipbook ทั้งสองชีตเรียงเฟรมจากซ้ายไปขวาแล้วลงแถวล่าง แต่ละเฟรมขนาด 512 × 512 และจัดฐานเปลวไฟไว้ที่ตำแหน่งเดียวกัน ชีตเปลวไฟชั้นในคงพื้นดำตามสเปก ส่วน PNG ของหมึกและสไปรต์ย่อยทั้งสี่มีพื้นโปร่งใส

## ต้นฉบับ

- `source/imagegen/` เก็บภาพจาก ImageGen ทั้งสามชีต ขนาดต้นทาง 1254 × 1254
- `source/` เก็บชีต 1024 × 1024 หลังจัดกริดสำหรับ [เปลวไฟชั้นใน](source/ASSET_C01.png), [เปลวไฟหมึกพื้นขาว](source/ASSET_C02.png) และ [แอตลาสสไปรต์ย่อย](source/ASSET_C03.png)
- [PROMPTS.md](source/PROMPTS.md) เก็บพรอมป์ที่ใช้สร้างภาพทั้งสามชีต
- [rebuild-textures.mjs](source/rebuild-textures.mjs) สร้างชีตที่จัดแล้วและไฟล์ใน `textures/` ซ้ำได้ด้วย `node source/rebuild-textures.mjs` จากโฟลเดอร์นี้ โดยใช้ Node.js และ ImageMagick 7
