---
description: ตรวจสอบข้อผิดพลาดในโปรเจกต์ (type errors, lint, build) และรายงานสิ่งที่พบ
allowed-tools: Bash(npx tsc:*), Bash(npm run lint:*), Bash(npm run build:*), Read, Grep, Glob
---

ตรวจสอบโค้ดในโปรเจกต์นี้เพื่อหาข้อผิดพลาด ทำตามลำดับนี้:

1. **Type check** — รัน `npx tsc --noEmit` เพื่อหา type errors
2. **Lint** — รัน `npm run lint` เพื่อหา lint errors/warnings
3. **Build** — รัน `npm run build` เพื่อยืนยันว่าโปรเจกต์ build ผ่าน (จับ runtime/config errors ที่ type check และ lint จับไม่ได้)

หลังจากรันครบทั้ง 3 ขั้นตอน:

- สรุปรายการข้อผิดพลาดทั้งหมดที่พบ พร้อม path ไฟล์และเลขบรรทัด
- จัดกลุ่มตามความรุนแรง (build-breaking > type error > lint error > lint warning)
- **อย่าเพิ่งแก้ไขทันที** — แสดงสรุปให้ผู้ใช้ดูก่อน แล้วถามว่าต้องการให้แก้ไขข้อผิดพลาดใดบ้าง
- ถ้าไม่พบข้อผิดพลาดเลย ให้แจ้งสั้นๆ ว่าผ่านทั้งหมด

หมายเหตุ: โปรเจกต์นี้ใช้ Next.js เวอร์ชันที่อาจมี breaking changes จากที่เคยรู้จัก หากเจอ error ที่ดูเหมือนผิดปกติ ให้ตรวจสอบ `node_modules/next/dist/docs/` ก่อนสรุปว่าเป็นบั๊ก
