# Testing

## Backend
```bash
cd backend
php artisan test
```
ชุดทดสอบ (ใช้ SQLite in-memory + FakeGateway):
- `WalletServiceTest` — ยอดเงิน, idempotency, ไม่ติดลบ, append-only
- `PaymentWebhookTest` — เติมเงินครั้งเดียว, ลายเซ็นผิด, ยังไม่จ่าย, ยอดไม่ตรง
- `LinkAndShopTest` — token ใช้ครั้งเดียว/หมดอายุ, UUID ซ้ำ, ซื้อสำเร็จ, rollback เมื่อเงินไม่พอ
- `ServerApiTest` — HMAC, replay, คิวส่งของ (lock, retry, ack ซ้ำ)

> เทสต์ยังไม่เคยถูกรัน อาจต้องแก้เล็กน้อยเมื่อรันจริง กรุณาส่งผล `php artisan test` กลับมา

## Frontend
```bash
cd frontend && npm run typecheck && npm run lint && npm run build
```

## ทดสอบมือกับ Opn (โหมด test)
1. ตั้ง `OPN_SECRET_KEY=skey_test_...` และ webhook ชี้มาที่เครื่อง (ใช้ tunnel เช่น cloudflared ตอน dev)
2. เติมเงิน 20 บาท → สแกน/จำลองการชำระใน Dashboard ของ Opn → ตรวจว่ายอด Wallet เพิ่ม 1 ครั้ง
3. ยิง Webhook ซ้ำจาก Dashboard → ยอดต้องไม่เพิ่ม
