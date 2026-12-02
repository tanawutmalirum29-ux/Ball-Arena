# Ball Arena — v2.2.6

เกม Auto Battle 1v1 / 2v2 สำหรับ SimVerse Studio v0.18 ขึ้นไป

## โครงสร้าง

- `simverse.game.json` — manifest สำหรับ GitHub Game Library; source เป็น directory, root `game`, entry `index.html`
- `game/index.html` — หน้าเกมและรายการทรัพยากร
- `game/css/style.css` — รูปแบบ UI
- `game/js/game.js` — ฟิสิกส์, สกิล, สมดุล, Canvas, UI และ SimVerse SDK
- `game/assets/images/characters/` — ภาพตัวละคร 6 ภาพ
- `game/assets/images/skills/` — ภาพอาวุธและสกิล 6 ภาพ
- `game/assets/audio/r15.wav` — เสียง R15 ต้นฉบับ; เสียงเอฟเฟกต์สังเคราะห์ยังอยู่ใน Web Audio ของเกม

v2.2.6 แยกไฟล์จาก v2.2.5 โดยไม่เปลี่ยนค่าพลังหรือฟิสิกส์ ไม่ต้อง build, npm หรือ CDN. SimVerse bundle จะจัดการ script, CSS และ media จาก HTML; ไม่อ้างพาธภาพแบบ dynamic จาก JS.

## เล่นเกม

ให้ GitHub App ของ SimVerse มีสิทธิ์ Contents/Metadata read-only ใน repository นี้ แล้วเข้าสู่ GitHub Game Library และกด Play. สำหรับการนำเข้า ZIP ให้ zip เนื้อหาภายใน `game/` หรือใช้ ZIP โปรเจกต์ที่มี manifest และ `game/index.html` เพียง entry เดียว. สำหรับทดสอบ standalone ให้รัน `python -m http.server 8000` จาก root แล้วเปิด `http://localhost:8000/game/` (เสียง WAV ใช้ fetch; การเปิดผ่าน file:// อาจไม่รองรับเสียง). แตะเกมเพื่อปลดล็อก Web Audio.

อัปเดตเวอร์ชันใน manifest และหน้าเกมเมื่อเปลี่ยน release; commit เข้า default branch. SimVerse อ่าน commit ล่าสุดเมื่อกด Play และเก็บสำเนาตาม commit. Repository ควรเป็น private เนื่องจากมีภาพบุคคลจริง.

อ้างอิง: [GitHub Games](https://github.com/tanawutmalirum29-ux/SimVerse/blob/main/docs/GITHUB-GAMES.md), [SDK](https://github.com/tanawutmalirum29-ux/SimVerse/blob/main/docs/SDK.md).
