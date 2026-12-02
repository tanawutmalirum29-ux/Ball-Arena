# Ball Arena — v2.2.5

เกมจำลองการต่อสู้ 1v1 / 2v2 สำหรับ SimVerse Studio (SDK v7 ขึ้นไป)

## เปิดเกมจาก SimVerse GitHub Game Library

1. ติดตั้ง GitHub App ของ SimVerse ให้มีสิทธิ์ Contents: read-only และ Metadata: read-only ใน repository นี้
2. ลงชื่อเข้า GitHub ใน SimVerse Studio v0.18 ขึ้นไป แล้วเปิด GitHub Game Library
3. ค้นหา Ball Arena และกด Play ระบบจะอ่าน manifest จาก default branch และนำเข้าเกมจาก commit ล่าสุด

Repository นี้เป็น private: ต้องให้สิทธิ์กับ GitHub App ของ SimVerse โดยเฉพาะ ไม่ต้องเปลี่ยนเป็น public หรือใส่ token ในเกม

## โครงสร้าง

- `simverse.game.json` — manifest สำหรับค้นพบเกม (schemaVersion 1, enabled true, source type html)
- `index.html` — เกมเต็ม v2.2.5 รวมภาพ เสียง CSS และ JavaScript ในตัว ไม่ต้อง build, npm install หรือ CDN
- `README.md` — วิธีนำเข้าและอัปเดต

ใช้ `index.html` เปิดในเบราว์เซอร์หรือนำเข้าเป็น HTML ได้เช่นเดิม
ตัวเกมลงทะเบียน Canvas, Scene Controls, Hosted UI และ Recording prepareRestart/launch ผ่าน SimVerse SDK; เสียงใช้ Web Audio และอาจต้องมีการแตะหน้าจอก่อนเล่นตามข้อจำกัดของเบราว์เซอร์

## อัปเดตเกม

แก้ `index.html` และอัปเดต version ใน `simverse.game.json` ให้ตรงกัน แล้ว commit ไปยัง default branch. SimVerse Play จะตรวจ commit ใหม่และนำเข้าเป็นสำเนาใหม่; ไม่อัปเดตสำเนาในเครื่องแบบ background.

อ้างอิง: [SimVerse GitHub Games](https://github.com/tanawutmalirum29-ux/SimVerse/blob/main/docs/GITHUB-GAMES.md), [SDK](https://github.com/tanawutmalirum29-ux/SimVerse/blob/main/docs/SDK.md).
