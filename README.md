# Ball Arena — v2.2.16

เกม Auto Battle 1v1 / 2v2 สำหรับ SimVerse Studio v0.18 ขึ้นไป

## โครงสร้าง

- `simverse.game.json` — manifest สำหรับ GitHub Game Library; source เป็น directory, root `game`, entry `index.html`
- `game/index.html` — หน้าเกมและรายการทรัพยากร
- `game/css/style.css` — รูปแบบ UI
- `game/js/game.js` — ฟิสิกส์, สกิล, Canvas, UI และ SimVerse SDK
- `game/js/balance.js` — ค่าพลังพื้นฐานและตัวปรับสำหรับ 1v1/2v2; ทศนิยม 3 ตำแหน่ง, สร้าง profile ใหม่ทุกครั้งที่ reset
- `tests/balance-test.cjs` — ทดสอบฟิสิกส์แบบ deterministic ด้วย Node.js; รัน `node tests/balance-test.cjs`
- `tests/results/` — ผลการทดสอบตามเวอร์ชันและ Seed
- `game/assets/images/characters/` — ภาพตัวละคร 6 ภาพ
- `game/assets/images/skills/` — ภาพอาวุธและสกิล 6 ภาพ
- `game/assets/audio/r15.wav` — เสียง R15 ต้นฉบับ; เสียงเอฟเฟกต์สังเคราะห์ยังอยู่ใน Web Audio ของเกม

v2.2.6 แยกไฟล์จาก v2.2.5 โดยไม่เปลี่ยนค่าพลังหรือฟิสิกส์ ไม่ต้อง build, npm หรือ CDN. SimVerse bundle จะจัดการ script, CSS และ media จาก HTML; ไม่อ้างพาธภาพแบบ dynamic จาก JS.

## เล่นเกม

ให้ GitHub App ของ SimVerse มีสิทธิ์ Contents/Metadata read-only ใน repository นี้ แล้วเข้าสู่ GitHub Game Library และกด Play. สำหรับการนำเข้า ZIP ให้ zip เนื้อหาภายใน `game/` หรือใช้ ZIP โปรเจกต์ที่มี manifest และ `game/index.html` เพียง entry เดียว. สำหรับทดสอบ standalone ให้รัน `python -m http.server 8000` จาก root แล้วเปิด `http://localhost:8000/game/` (เสียง WAV ใช้ fetch; การเปิดผ่าน file:// อาจไม่รองรับเสียง). แตะเกมเพื่อปลดล็อก Web Audio.

อัปเดตเวอร์ชันใน manifest และหน้าเกมเมื่อเปลี่ยน release; commit เข้า default branch. SimVerse อ่าน commit ล่าสุดเมื่อกด Play และเก็บสำเนาตาม commit. Repository ควรเป็น private เนื่องจากมีภาพบุคคลจริง.

อ้างอิง: [GitHub Games](https://github.com/tanawutmalirum29-ux/SimVerse/blob/main/docs/GITHUB-GAMES.md), [SDK](https://github.com/tanawutmalirum29-ux/SimVerse/blob/main/docs/SDK.md).

## v2.2.7 — KLA House Finale

อัลติกล้ายังคงสร้างกำแพงอมตะ 4 แนว และสุ่มวัตถุ 4–8 ชิ้น โดยชิ้นสุดท้ายเป็นบ้านเสมอ (แทนชิ้นสุดท้าย ไม่เพิ่มจำนวน) จนบ้านตกถึงพื้นกำแพงจึงหาย หรือยกเลิกเมื่อกล้า KO. เฟอร์นิเจอร์: เวลาตก 0.48s, ช่วงหลบตาม config 0.24s, รัศมี 46, ดาเมจ 4. บ้าน: เวลาตก 0.78s, ช่วงหลบ 0.38s, รัศมี 75, ดาเมจ 6. ไม่มีการสุ่ม hit/miss; ตรวจระยะจริงรวมขนาดบอล พื้นที่แคบทำให้หลบยากขึ้น. คูลดาวน์ 14s เดิม.

QA: Chromium 1v1 300 เกม (60 ต่อคู่ สลับฝั่ง Seed 8200–8229) เป้าหมายที่ยังมีชีวิตเมื่อวัตถุตก: โดน 1338/1858 (72.01%), ของปกติ 1129/1557 (72.51%), บ้าน 209/301 (69.44%); กล้าชนะ 150/300. ทดสอบจำนวน 4–8 ชิ้นครบทุกค่า บ้านชิ้นสุดท้ายและวงจรกำแพงผ่าน; 2v2 20 เกมจบทั้งหมด ไม่พบ JS error. ทดสอบด้วย HTML ที่ประกอบทรัพยากรจากไฟล์เดิมและ JS ที่มี SHA ตรงกับไฟล์ release; ยังไม่ได้ทดสอบ SimVerse ที่ deploy จริง.

## v2.2.11 — Direction roulette & R15 audio lifecycle

เสียงสังเคราะห์ตอนสุ่มทิศใช้เวลาเดียวกับ intro (ติ๊กตามมุมหมุน, ยืนยันที่ 0.95s, FIGHT ที่ 2.45s) ไม่เล่นขณะ freeze/pause. เสียง R15 ผูกกับรถแต่ละคัน หยุดเมื่อถูกลบเพราะชน/หมดอายุ/ออกสนาม รวมถึง pause/reset/end; รองรับหลายคันพร้อมกัน และ fallback oscillator ถูกหยุดด้วย. ค่าพลังเดิมทั้งหมด. ตรวจ syntax และ lifecycle ด้วย mock DOM/Web Audio; ยังไม่ได้ตรวจเสียงจริงบนเบราว์เซอร์หรือ SimVerse deployed.

## v2.2.12 — KAO Short Lunge

เก้าใช้การพุ่งระยะสั้นเมื่อศัตรูอยู่ห่างศูนย์กลาง 160–360 หน่วย และกัดพร้อม (เริ่มเร็วสุด 1.25s หลังเริ่มสู้; cooldown 3.8s) ระยะพุ่ง 70% ของช่องว่างระหว่างขอบบอล สูงสุด 100 หน่วย ใน 0.20s. ล็อกทิศเมื่อเริ่ม ไม่ติดตามหรือวาร์ปถึงศัตรู; เคารพกำแพง, slow, stun, การถูกจับ/เหวี่ยง และใช้ collision เดิม ไม่มีดาเมจเสริมจากสกิลพุ่ง. เพิ่มแถบคูลดาวน์ เส้นความเร็วและเสียงสังเคราะห์. ค่ากัด/R15 เดิม.

QA: syntax และฟิสิกส์จริงผ่าน mocked DOM/Canvas (ไม่ใช่ browser). 1v1 Seed 9720–9731 สลับฝั่ง 120 เกมต่อเวอร์ชัน: ก่อน 56/120, หลัง 66/120; 2v2 10 เกมจบทั้งหมด. ตรวจช่วงระยะ, cap, cooldown, กำแพง, slow, stun, throw, reel. ยังไม่ได้ทดสอบ SimVerse deployed.

## v2.2.13 — AY field cap

วงรักเทสลดจาก 4–8 เหลือ 4–5 วงที่ลงพื้นต่ออายหนึ่งคนหลังช่วงเริ่มต้น. เว้นช่วงปา 0.60–0.75s (ช่วงแรก 0.60–0.65s), อายุ 3s นับหลังลงพื้น. ไม่เปลี่ยนรัศมี ดาเมจ Slow หรือ Heart Storm. ปรับสถานะ FIELD ให้แสดง /5 จาก config. QA: จำลองฟิสิกส์ 30 รอบ รอบละ 60s ทั้ง 1v1/2v2 กับ immortal; จำนวนวงไม่เกิน 5 ต่อเจ้าของ และหลัง 3.5s อยู่ที่ 4–5 ตลอดการทดสอบ. ใช้ mocked DOM/Canvas ไม่ใช่เบราว์เซอร์จริง; ยังไม่ได้ทดสอบ SimVerse deployed.

## v2.2.14 — Mode-aware balance

ค่าพลังใช้ชุด D ที่ผ่านการทดลอง: เก้า bite 4.750, R15 21.750/CD 3.450s, lunge CD 3.900s; กล้า shot 9.400, wall interval 0.225s; เทส 2v2 reel base 10.750, shark 23.500/CD 4.000s; อาย 1v1 melee 7.650/CD 1.020s/reach 70/approach 220/aimEvery 3, 2v2 field DPS 6.000; ผอ. 2v2 wave damage 16.500/12.500/9.500/6.500, CD 8.250s, slow durations 1.200/0.900/0.650/0.420s; พีเดิม. HP 100 ทุกตัว. วงรักเทส 4–5, บ้านชิ้นสุดท้าย และฟิสิกส์พุ่งเดิม. ค่าพลังหลักและสกิลแยกจาก engine; immutable defaults, reset เลือก profile ตาม mode, ไม่ปัดเศษระหว่าง simulation. คูลดาวน์จริงยังขึ้นกับ tick 120Hz.

กำแพงกล้าธรรมดาและอัลติให้ฝ่ายเดียวกันเดิน/ยิง/พุ่งผ่านได้, ใช้ team filter ในการตรวจเส้นทางของเกาะและเหวี่ยง. ผู้ถูกลาก/เหวี่ยงยังติดกำแพงที่เป็นศัตรูกับตัวเอง; การชนระหว่างคู่ต่อสู้ยังป้องกันการโจมตีทะลุกำแพง. กำแพงอัลติทำลายไม่ได้, แสดงสีทีมบนแกนกำแพง. ไม่เปลี่ยน SDK, asset หรือระบบเสียง.

QA: โค้ด v2.2.13 เทียบ source v2.2.14 จริงที่ 120Hz, seed อิสระ 24000–24049 สำหรับ 1v1 สลับฝั่ง (1,500 ต่อเวอร์ชัน); 2v2 ครบ 45 คู่ทีมที่ไม่มีตัวซ้ำ สลับฝั่งและ 3 seed ต่อคู่ (270 ต่อเวอร์ชัน). รวม 3,540 แมตช์, ทั้งหมดจบ KO, ตรวจ finite HP/damage/position. อัตราชนะ 1v1 ก่อน/หลัง (%): KAO 54.2/43.8, KLA 47.2/48.6, TES 50.2/46.8, AY 35.4/52.8, ING 54.0/51.6, PEE 56.4/53.2. 2v2: KAO 52.778/47.222, KLA 38.889/47.778, TES 33.333/45.000, AY 65.000/57.778, ING 66.111/56.111, PEE 43.889/46.111. ตรวจสลับ mode/reset, กำแพงทั้งสองชนิด, กระสุน, พุ่ง, เกาะ, เหวี่ยง, cap วง 4–5 ผ่าน. ผลเป็น simulation ด้วย mocked DOM/Canvas ไม่ใช่ browser จริง; ไม่ได้ทดสอบ SimVerse deployed. Matchup บางคู่ยังแพ้ทางชัด เช่น KLA vs AY 22:78 และ KAO vs TES 71:21 (8 draws); ไม่ถือว่าสมดุลทุกคู่.

## v2.2.15 — NUENG / Physics Quiz & clean battle HUD

เพิ่มนักสู้ครูหนึ่ง (NUENG) ในตัวเลือก 1v1/2v2 และ random roster: HP 100.000, speed 238.000, chalk damage 7.200, CD 0.920s, speed 650.000. ควิซ 3 แผ่นต่อชุด เลือกโจทย์จากคลัง 8 แบบตาม Seed; กระดาษตกหลัง 0.800s, ล็อกตำแหน่งช่วงสุดท้าย 0.320s, เว้นแต่ละแผ่น 0.500s, รัศมี 62.000 (+ 0.2 x ball radius), stun 0.160s. 1v1 damage 8.200 ต่อแผ่น/CD 6.500s; 2v2 damage 9.000/CD 6.200s. พร้อมครั้งแรก 2.600s. ตรวจ hit จากตำแหน่งจริง ไม่สุ่มคำตอบถูกผิด, ไม่โดนฝ่ายเดียวกัน, ยกเลิกควิซที่ยังไม่ลงพื้นเมื่อผู้ร่าย KO. หากผู้ร่ายถูกควบคุมก่อนปล่อยแผ่นถัดไป ยกเลิกแผ่นที่ยังไม่ได้ปล่อย. เพิ่มเสียงชอล์ก กระดาษ กระดิ่ง และแรงกระแทกสังเคราะห์ใน action-audio.js. ค่าพลังเดิมของนักสู้หกคนไม่เปลี่ยน.

HUD: เอาแถบประกาศสกิล, ข้อความอธิบายระยะดาเมจ ผอ., ตัวเลขดาเมจซ้ำพร้อม LOUD/MID/FAR/EDGE, ป้าย HOUSE, ตัวนับ BUILD/CAST/HEART STORM, ป้ายสมการกบสะท้อน และคำอธิบายชุดสกิลใน intro ออก คง HP, ชื่อ, สัญญาณทิศเริ่มต้น, วงเตือน, รูปสกิล, ตัวเลขดาเมจตาม toggle, คำพูดประจำตัว และผลการแข่งขัน. ข้อมูลสถานะละเอียดในแผงควบคุมภายนอกยังคงอยู่.

ภาพ: ใช้ไอคอนกระดานฟิสิกส์ ΣF=ma เป็นค่าเริ่มต้นใน Public repository. หากมีสิทธิ์ใช้ภาพบุคคลอย่างเหมาะสม สามารถเพิ่มไฟล์ภาพใน game/assets/images/characters/ และกำหนด src ของ asset-nuengFace ใน game/index.html; ถ้าไม่ได้กำหนดหรือยังโหลดภาพไม่ได้จะใช้ไอคอนเดิม. ไม่ใส่ภาพบุคคลใหม่ใน commit นี้.

QA: physics mock DOM/Canvas, 120Hz. 1v1 ครบ 21 คู่ คู่ละ 40 เกม (840 แมตช์, Seed 27200–27219, สลับฝั่ง): NUENG 123/240 wins, 116 losses, 1 draw (51.250%). ทดสอบ 2v2 210 แมตช์เริ่มต้นและ 3 ชุดจูนค่าละ 210 แมตช์; ชุดที่เลือกทดสอบ Seed ใหม่ 420 แมตช์ ครบ 105 คู่ทีมที่ไม่ซ้ำตัว สลับฝั่ง 2 Seed ต่อคู่: NUENG 126/240 wins, 112 losses, 2 draws (52.500%). รวมการจำลอง 2,100 แมตช์. ทุกแมตช์จบด้วย KO, ตรวจ finite position/HP/damage. ทดสอบ roster, profile, hit/miss, friendly fire, hit once, KO cancellation, 3 sheets, freeze/reset/launch และ regression จาก v2.2.14 ผ่าน. รายละเอียดใน tests/results/v2.2.15-quiz.json. ยังไม่ได้ตรวจภาพ/เสียงบนเบราว์เซอร์จริงหรือ SimVerse ที่ deploy.

## v2.2.16 — NUENG portrait / arrow-only opening

เพิ่มภาพครูหนึ่งจากภาพที่ผู้ใช้ส่งและขอให้ใส่ใน GitHub โดยใช้ภาพครอป JPEG 100×100 ที่ `game/assets/images/characters/nueng.jpg` และ static img src ใน HTML ให้ SimVerse bundle จัดการได้. ใช้ complete/naturalWidth ตรวจการโหลดภาพ ไม่ขึ้นกับ src attribute; fallback กระดานฟิสิกส์ระหว่างโหลดหรือเมื่อภาพเสีย. ลบ START/ROLLING และองศาทั้งใน intro และช่วงพร้อม/เริ่มต่อสู้ เก็บลูกศร การหมุน เสียงสุ่มทิศ และทิศทางเดิม. ไม่เปลี่ยนค่าพลัง. QA: ตรวจ drawImage และข้อความ Canvas ผ่าน mock ใน ready, intro 3 ช่วง และ fight opening; regression สกิลเดิมผ่าน; เปรียบเทียบ 24 คู่การจำลองก่อน/หลัง (48 เกม) ผล HP/damage/winner/เวลาเหมือนกัน. ยังไม่ได้ทดสอบ SimVerse deploy จริง.
