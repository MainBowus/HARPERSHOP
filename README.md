# HARPERFUN Webshop

เว็บไซต์เติมเงิน (PromptPay) + ร้านค้า + ส่งสินค้าเข้า Minecraft อัตโนมัติ

## สถานะ

**Phase 1 (Foundation) — เขียนโค้ดแล้ว แต่ยังไม่เคยถูกรัน/ทดสอบ**
ผู้เขียนไม่มี PHP, Composer และอินเทอร์เน็ตในสภาพแวดล้อมที่สร้างโค้ดนี้ จึงยังไม่ได้ `composer install`, `migrate`, `phpunit` หรือ `next build` กรุณารันตาม `docs/TESTING.md` แล้วแจ้งผลที่ผิดพลาดกลับมา

| ส่วน | สถานะ |
|---|---|
| Migrations / Models (ครบตาม Spec + ตารางเพิ่มเติม) | เขียนแล้ว ยังไม่ได้รัน |
| Auth (Sanctum SPA), Wallet Ledger, Shop, Order | เขียนแล้ว มี Feature test |
| PromptPay + Webhook (Opn adapter) | เขียนแล้ว ทดสอบกับ FakeGateway เท่านั้น **ยังไม่เคยคุยกับ Opn จริง** |
| Server API (HMAC, delivery queue) | เขียนแล้ว มี test |
| Frontend Next.js | หน้า Home, Shop, Product, Login, Register, Dashboard, Top-up, Admin Overview |
| Admin หน้าจัดการสินค้า/ออเดอร์/ล็อก | API พร้อม แต่ **UI ยังไม่ทำ** (มีเฉพาะ Overview/Deliveries/Users) |
| หน้า News, Server Status | ยังไม่ทำ |
| Plugin Java | Phase 2 |

## โครงสร้าง

```
backend-overlay/   ไฟล์ Laravel ของโปรเจกต์ (ทับลงบน Laravel 11 ใหม่)
frontend/          Next.js 14 + TypeScript + Tailwind
plugin/            HarperFunConnect (Phase 2)
scripts/setup-backend.sh
docs/              API, Install, Deploy, Security, Testing
```

## เริ่มใช้งาน (เครื่อง Dev)

```bash
./scripts/setup-backend.sh          # สร้าง backend/ จาก Laravel 11 + overlay
cd backend && nano .env             # ตั้งค่า DB/Redis/Opn key
php artisan migrate --seed
php artisan hf:make-admin you@example.com    # หลังสมัครบนเว็บแล้ว
php artisan serve                   # http://localhost:8000

cd ../frontend && cp .env.example .env.local
npm install && npm run dev          # http://localhost:3000
```

รายละเอียดเพิ่มเติม: `docs/INSTALL.md`, `docs/DEPLOY.md`

## ข้อตกลงสำคัญของระบบ

- เงินทุกจำนวนเก็บเป็น **สตางค์** (`bigint`) ห้ามใช้ float
- `wallet_transactions` เป็น append-only (Model บังคับ + มี idempotency_key unique)
- เติมเงินได้จาก **Gateway ยืนยันเท่านั้น**: ตรวจลายเซ็น Webhook → ถามสถานะซ้ำกับ Gateway → ตรวจยอดตรงกับ Invoice
- เว็บไม่ส่ง Console Command ใดๆ ไป Minecraft: ส่งเฉพาะ `delivery_type` ใน whitelist + config ที่ validate แล้ว
- ไม่เก็บรหัสผ่าน AuthMe: Plugin เป็นผู้ยืนยัน และ API เป็นผู้ออก token (อายุ 300 วินาที, ใช้ครั้งเดียว, เก็บเฉพาะ SHA-256)
