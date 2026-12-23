"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { deliver } from "./delivery";
import { currentRate } from "./promo";
import { payment } from "./payment";
import { trueWallet } from "./topup-config";
import { slipHash } from "./slip-hash";
import { db } from "./db";
import { getUser } from "./session";
import { sendDiscordWebhook } from "./discord";

async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}

export async function requestTopup(_: string, f: FormData): Promise<string> {
  const user = await requireUser();
  const rawMethod = f.get("method");
  if (rawMethod !== "BANK" && rawMethod !== "TRUEWALLET") return "เลือกช่องทางเติมเงินให้ถูกต้อง";
  const method = rawMethod;
  if (method === "BANK" && payment.includes("ยังไม่ระบุ")) return "ช่องทางธนาคารยังไม่พร้อมใช้งาน กรุณาติดต่อทีมงาน";
  if (method === "TRUEWALLET" && trueWallet.includes("ยังไม่ระบุ")) return "ช่องทาง TrueMoney Wallet ยังไม่พร้อมใช้งาน กรุณาติดต่อทีมงาน";
  const amount = Number(f.get("amount")), file = f.get("slip");
  if (!Number.isInteger(amount) || amount < 1 || amount > 100000) return "ยอดเงินต้องเป็นจำนวนเต็ม 1-100000 บาท";
  if (!(file instanceof File) || !file.size || file.size > 2_000_000) return "เลือกรูปสลิปขนาดไม่เกิน 2 MB";
  const data = new Uint8Array(await file.arrayBuffer());
  const mime = data[0] === 0xff && data[1] === 0xd8 ? "image/jpeg" : data[0] === 0x89 && data[1] === 0x50 ? "image/png" : null;
  if (!mime) return "รองรับเฉพาะ JPG หรือ PNG";
  const rate = await currentRate();
  try {
    const accepted = await db.$transaction(async (tx) => {
      if (await tx.topup.count({ where: { userId: user.id, status: "REVIEW" } }) >= 3) return false;
      await tx.usedSlip.create({ data: { hash: slipHash(data), userId: user.id } });
      await tx.topup.create({ data: { userId: user.id, amount, mime, data, method, rate } });
      return true;
    }, { isolationLevel: "Serializable" });
    if (!accepted) return "มีรายการรอตรวจครบ 3 รายการแล้ว";
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "P2002") return "สลิปนี้ถูกใช้ไปแล้ว หากคิดว่าผิดพลาดให้ติดต่อแอดมิน";
    if (code === "P2034") return "มีการส่งคำขอพร้อมกัน กรุณาลองอีกครั้ง";
    throw e;
  }
  after(() => sendDiscordWebhook("มีคำขอเติมเงินใหม่", "มีสลิปเติมเงินรอตรวจสอบ", [{ name: "ช่องทาง", value: method, inline: true }, { name: "ยอดเงิน", value: `${amount} บาท`, inline: true }]));
  revalidatePath("/dashboard/wallet");
  return "ส่งคำขอเติมเงินแล้ว รอตรวจสอบ";
}

export async function reviewTopup(f: FormData) {
  const admin = await requireUser();
  if (admin.role !== "ADMIN") redirect("/dashboard");
  const id = String(f.get("id")), approve = f.get("decision") === "approve";
  const status = approve ? "PAID" : "REJECTED";
  let reviewed = false;
  await db.$transaction(async (tx) => {
    // เปลี่ยนสถานะได้ครั้งเดียว กดซ้ำจะไม่ได้เงินเพิ่ม
    const r = await tx.topup.updateMany({ where: { id, status: "REVIEW" }, data: { status } });
    if (!r.count) return;
    reviewed = true;
    const t = await tx.topup.findUniqueOrThrow({ where: { id }, select: { userId: true, amount: true, rate: true } });
    const credit = Math.floor((t.amount * t.rate) / 100);
    if (approve) {
      await tx.user.update({ where: { id: t.userId }, data: { balance: { increment: credit } } });
      await tx.walletEntry.create({ data: { userId: t.userId, amount: credit, note: `เติมเงิน ${t.amount} บาท (x${t.rate / 100})` } });
    }
    await tx.auditLog.create({ data: { adminId: admin.id, action: `TOPUP_${status}`, target: id } });
  });
  if (reviewed) after(() => sendDiscordWebhook(status === "PAID" ? "อนุมัติเติมเงินแล้ว" : "รายการเติมเงินถูกปฏิเสธ", "สถานะคำขอเติมเงินเปลี่ยนแล้ว", [{ name: "รายการ", value: id, inline: true }, { name: "สถานะ", value: status, inline: true }]));
  revalidatePath("/admin", "layout");
}

export async function payWithWallet(_: string, f: FormData): Promise<string> {
  const user = await requireUser();
  const id = String(f.get("id"));
  try {
    await db.$transaction(async (tx) => {
      const where = { id, userId: user.id, status: { in: ["PENDING", "REJECTED"] } };
      const order = await tx.order.findFirst({ where });
      if (!order || !(await tx.order.updateMany({ where, data: { status: "PAID" } })).count) throw new Error("ORDER");
      const paid = await tx.user.updateMany({
        where: { id: user.id, balance: { gte: order.total } },
        data: { balance: { decrement: order.total } },
      });
      if (!paid.count) throw new Error("BALANCE"); // ยกเลิกทั้งรายการ
      await tx.walletEntry.create({ data: { userId: user.id, amount: -order.total, note: `ซื้อสินค้า ${id}` } });
    });
  } catch (e) {
    const m = (e as Error).message;
    if (m === "BALANCE") return "ยอดเงินไม่พอ กรุณาเติมเงินก่อน";
    if (m === "ORDER") return "คำสั่งซื้อนี้จ่ายไม่ได้";
    throw e;
  }
  after(() => deliver(id));
  revalidatePath("/dashboard", "layout");
  return "ชำระเงินแล้ว";
}
