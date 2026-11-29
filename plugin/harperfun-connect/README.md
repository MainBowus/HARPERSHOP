# HarperFunConnect (Phase 2 — ยังไม่ได้พัฒนา)

Plugin ฝั่ง Minecraft จะพัฒนาใน Phase 2 โดยใช้ Server API ที่ Phase 1 เตรียมไว้แล้ว:

| งาน | Endpoint | หมายเหตุ |
|---|---|---|
| ขอ token เชื่อมบัญชี | `POST /api/server/link/token` | เรียกหลังเช็ก `AuthMeApi#isAuthenticated` |
| ดึงงานส่งของ | `GET /api/server/deliveries` | ได้งานพร้อมล็อก 120 วินาที |
| รายงานผล | `POST /api/server/deliveries/{id}/ack` | `result`: delivered / failed / offline |
| อัปเดตชื่อผู้เล่น | `POST /api/server/player/status` | อ้างอิง UUID |
| Heartbeat | `POST /api/server/heartbeat` | |

ลายเซ็น: ดู `docs/API.md` หัวข้อ Server API Signature
