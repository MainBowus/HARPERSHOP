# API

Base URL: `https://api.harperfun.com` — จำนวนเงินทุกฟิลด์เป็น **สตางค์**
Player API ใช้ Sanctum SPA (cookie): เรียก `GET /sanctum/csrf-cookie` ก่อน แล้วส่งหัว `X-XSRF-TOKEN` ใน POST/PUT

## Auth
| Method | Path | Body |
|---|---|---|
| POST | /api/auth/register | username, email, password, password_confirmation |
| POST | /api/auth/login | email, password |
| POST | /api/auth/logout | |
| GET | /api/player/profile | |

## Minecraft / Wallet / Payment / Shop
| Method | Path | หมายเหตุ |
|---|---|---|
| POST | /api/minecraft/link/verify | `{token}` — 10 ครั้ง/นาที |
| GET | /api/minecraft/account | |
| GET | /api/wallet, /api/wallet/transactions | |
| POST | /api/payments/promptpay | `{amount_baht}` ช่วงตาม `HF_TOPUP_MIN/MAX_SATANG` |
| GET | /api/payments/{id} | เฉพาะของตัวเอง |
| POST | /api/payments/webhook | Gateway เรียก ตรวจลายเซ็น |
| GET | /api/shop/products, /api/shop/products/{id} | |
| POST | /api/shop/orders | `{product_id, quantity}` ต้องเชื่อม Minecraft แล้ว |
| GET | /api/shop/orders | |

ข้อผิดพลาดตามกติกาธุรกิจตอบ `422 {message, code}` เช่น `insufficient_funds`, `not_linked`, `out_of_stock`, `invalid_token`

> ส่วนต่างจาก Spec: ไม่มี `POST /api/minecraft/link/request` เพราะ token ถูกออกโดย Plugin ผ่าน `POST /api/server/link/token` และ endpoint `/api/server/link/verify` ใน Spec ถูกแทนที่ด้วย `link/token`

## Server API Signature (HarperFunConnect)

หัวที่ต้องส่งทุกคำขอ: `X-HF-Key`, `X-HF-Timestamp` (unix วินาที ±60s), `X-HF-Nonce` (สุ่มใหม่ทุกครั้ง), `X-HF-Signature`

```
signature = hex( HMAC_SHA256( secret,
  timestamp + "\n" + nonce + "\n" + METHOD + "\n" + path[?query] + "\n" + hex(SHA256(body)) ) )
```
`path` เช่น `/api/server/deliveries` (ไม่รวมโดเมน), `body` เป็น raw body (GET = สตริงว่าง)

| Method | Path |
|---|---|
| POST | /api/server/heartbeat |
| POST | /api/server/link/token `{uuid, username, authenticated:true}` → `{token, expires_in}` |
| GET | /api/server/deliveries → `{deliveries:[{id, minecraft_uuid, delivery_type, delivery_config, idempotency_key, attempt}]}` |
| POST | /api/server/deliveries/{id}/ack `{result: delivered|failed|offline, error?}` |
| POST | /api/server/player/status `{uuid, username}` |

Plugin ต้องจำ `idempotency_key` ที่ส่งสำเร็จไว้ในเครื่อง เพราะถ้า ack หาย งานจะถูกจ่ายซ้ำหลัง lock หมดอายุ

## delivery_type (whitelist)
- `luckperms_rank`: `{group, duration_days?}`
- `coin`: `{currency, amount}`
- `mmoitems`: `{item_type, item_id, amount}`

## Admin (role=admin)
`GET /api/admin/{overview,users,orders,payments,deliveries,products,logs}`,
`POST /api/admin/users/{id}/wallet`, `POST /api/admin/orders/{id}/refund`,
`POST /api/admin/deliveries/{id}/retry`, `POST|PUT /api/admin/products`, `POST /api/admin/server-keys`
ทุกการเปลี่ยนแปลงบันทึกใน `admin_logs`
