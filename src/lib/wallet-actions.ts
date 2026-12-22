"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { getUser } from "./session";

async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}

export async function requestTopup(_: string, f: FormData): Promise<string> {
  const user = await requireUser();
  const amount = Number(f.get("amount")), file = f.get("slip");
  if (!Number.isInteger(amount) || amount < 1 || amount > 100000) return "ยอดเงินต้องเป็นจำนวนเต็ม 1-100000 บาท";
  if (!(file instanceof File) || !file.size || file.size > 2_000_000) return "เลือกรูปสลิปขนาดไม่เกิน 2 MB";
  const data = new Uint8Array(await file.arrayBuffer());
  const mime = data[0] === 0xff && data[1] === 0xd8 ? "image/jpeg" : data[0] === 0x89 && data[1] === 0x50 ? "image/png" : null;
  if (!mime) return "รองรับเฉพาะ JPG หรือ PNG";
  if ((await db.topup.count({ where: { userId: user.id, status: "REVIEW" } })) >= 3) return "มีรายการรอตรวจครบ 3 รายการแล้ว";
  await db.topup.create({ data: { userId: user.id, amount, mime, data } });
  revalidatePath("/dashboard/wallet");
  return "ส่งคำขอเติมเงินแล้ว รอตรวจสอบ";
}

export async function reviewTopup(f: FormData) {
  const admin = await requireUser();
  if (admin.role !== "ADMIN") redirect("/dashboard");
  const id = String(f.get("id")), approve = f.get("decision") === "approve";
  const status = approve ? "PAID" : "REJECTED";
  await db.$transaction(async (tx) => {
    // เปลี่ยนสถานะได้ครั้งเดียว กดซ้ำจะไม่ได้เงินเพิ่ม
    const r = await tx.topup.updateMany({ where: { id, status: "REVIEW" }, data: { status } });
    if (!r.count) return;
    const t = await tx.topup.findUniqueOrThrow({ where: { id }, select: { userId: true, amount: true } });
    if (approve) {
      await tx.user.update({ where: { id: t.userId }, data: { balance: { increment: t.amount } } });
      await tx.walletEntry.create({ data: { userId: t.userId, amount: t.amount, note: "เติมเงิน" } });
    }
    await tx.auditLog.create({ data: { adminId: admin.id, action: `TOPUP_${status}`, target: id } });
  });
  revalidatePath("/dashboard/topups");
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
  revalidatePath("/dashboard", "layout");
  return "ชำระเงินแล้ว";
}
