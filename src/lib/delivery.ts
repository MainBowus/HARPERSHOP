import { isAllowed } from "./commands";
import { db } from "./db";
import { rcon, RconError } from "./rcon";
import { sendDiscordWebhook } from "./discord";

const REJECTED = /no (player|entity) was found|unknown (or incomplete )?command|incorrect argument|player not found|could not be found/i;
const STALE = 5 * 60_000;

function config() {
  const { MC_RCON_HOST: host, MC_RCON_PORT, MC_RCON_PASSWORD: password } = process.env;
  return host && password ? { host, port: Number(MC_RCON_PORT) || 25575, password } : null;
}

export async function deliver(orderId: string) {
  const cfg = config();
  if (!cfg) return;
  // จองคำสั่งซื้อก่อน มีได้แค่รอบเดียวที่ทำงานพร้อมกัน
  const claim = await db.order.updateMany({
    where: { id: orderId, status: { in: ["PAID", "FAILED"] } },
    data: { status: "DELIVERING", claimedAt: new Date(), attempts: { increment: 1 } },
  });
  if (!claim.count) return;

  const order = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: { orderBy: { id: "asc" } }, user: true } });
  const commands = order.items.flatMap((i) => Array<string>(i.qty).fill(i.command));
  await db.deliveryStep.createMany({ data: commands.map((command, seq) => ({ orderId, seq, command })), skipDuplicates: true });

  const player = order.user.minecraftName ?? "";
  const steps = await db.deliveryStep.findMany({ where: { orderId, status: { not: "SENT" } }, orderBy: { seq: "asc" } });
  let result = "DELIVERED";
  for (const s of steps) {
    const where = { orderId_seq: { orderId, seq: s.seq } };
    const set = (status: string, response: string) => db.deliveryStep.update({ where, data: { status, response: response.slice(0, 500) } });
    if (s.status === "SENDING" || s.status === "UNKNOWN") { result = "UNKNOWN"; break; }
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(player) || !isAllowed(s.command)) {
      await set("FAILED", "ไม่มีชื่อผู้เล่น หรือคำสั่งไม่อยู่ในรายการที่อนุญาต");
      result = "FAILED";
      break;
    }
    await set("SENDING", "");
    try {
      const response = await rcon(s.command.replace("{player}", player), cfg);
      const bad = REJECTED.test(response);
      await set(bad ? "FAILED" : "SENT", response);
      if (bad) { result = "FAILED"; break; }
    } catch (e) {
      // ถ้าส่งคำสั่งไปแล้วแต่ไม่ได้คำตอบ ห้ามส่งซ้ำเอง
      result = e instanceof RconError && !e.sent ? "FAILED" : "UNKNOWN";
      await set(result, (e as Error).message);
      break;
    }
  }
  await db.order.updateMany({
    where: { id: orderId, status: "DELIVERING" },
    data: { status: result, ...(result === "DELIVERED" && { deliveredBy: "RCON", deliveredAt: new Date() }) },
  });
  await sendDiscordWebhook("สถานะการส่งสินค้า", "ระบบ RCON อัปเดตคำสั่งซื้อแล้ว", [{ name: "คำสั่งซื้อ", value: orderId, inline: true }, { name: "สถานะ", value: result, inline: true }]);
}

export async function retryPending() {
  if (!config()) return;
  // รอบที่ค้างเพราะเว็บดับ ให้แอดมินตรวจเอง
  await db.order.updateMany({
    where: {
      status: "DELIVERING",
      claimedAt: { lt: new Date(Date.now() - STALE) },
      steps: { none: { updatedAt: { gte: new Date(Date.now() - STALE) } } },
    },
    data: { status: "UNKNOWN" },
  });
  const orders = await db.order.findMany({ where: { status: { in: ["PAID", "FAILED"] }, attempts: { lt: 10 } }, select: { id: true }, orderBy: { createdAt: "asc" }, take: 10 });
  for (const o of orders) await deliver(o.id);
}
