# Security

| ข้อกำหนด | การทำใน Phase 1 |
|---|---|
| เติมเงินต้องยืนยันจาก Gateway | `PaymentService::settle` ถามสถานะซ้ำกับ Gateway, ตรวจยอดตรง Invoice, ไม่มี endpoint "แจ้งชำระเงิน" |
| กัน Webhook ซ้ำ | `payment_webhooks.gateway_event_id` unique + `wallet_transactions.idempotency_key` unique |
| ไม่ติดลบ / ไม่หักซ้ำ | `lockForUpdate` ใน DB transaction, `balance` unsigned + CHECK constraint |
| Ledger ย้อนตรวจได้ | append-only (Model ปฏิเสธ update/delete) คืนเงินเป็นแถวใหม่ |
| ไม่รับ Console อิสระ | whitelist `delivery_type` + validate schema ด้วย regex เข้ม |
| Server API | HMAC-SHA256 + timestamp ±60s + nonce กัน replay, secret เข้ารหัสใน DB |
| Account linking | token สุ่ม CSPRNG 8 ตัว, SHA-256 ใน DB, 300 วินาที, ใช้ครั้งเดียว, rate limit 10/นาที |
| ไม่เชื่อ client | ราคา/สต็อก/สถานะอ่านจาก DB ใน transaction |
| Rate limit | auth 10/นาที, payments 10/นาที, purchase 20/นาที, webhook 120/นาที |
| Admin audit | `admin_logs` ทุกการเปลี่ยนแปลง |

## ที่ยังต้องทำ/ตรวจก่อน Production
- ตรวจรูปแบบลายเซ็น Webhook ของ Opn กับเอกสารล่าสุด (โค้ดอ้างอิงตามความเข้าใจ ยังไม่ได้ทดสอบกับ Opn จริง)
- เพิ่ม CSP header ที่ Nginx, ตั้ง HSTS
- 2FA สำหรับ admin, การแจ้งเตือนเมื่อพบ `payment amount mismatch` (log ระดับ critical)
- ทดสอบเจาะระบบ (Phase 5)
- ห้าม commit `.env`; หมุน secret ทันทีถ้ารั่ว
