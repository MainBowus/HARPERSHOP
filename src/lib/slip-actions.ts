"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { deliver } from "./delivery";
import { slipHash } from "./slip-hash";
import { db } from "./db";
import { getUser } from "./session";
import { payment } from "./payment";

export async function uploadSlip(_: string, f: FormData): Promise<string> {
  const user = await getUser();
  if (!user) redirect("/login");
  if (payment.includes("ยังไม่ระบุ")) return "ช่องทางโอนยังไม่พร้อมใช้งาน กรุณาติดต่อทีมงานก่อนชำระเงิน";
  const file = f.get("slip"), id = String(f.get("id"));
  if (!(file instanceof File) || !file.size || file.size > 2_000_000) return "เลือกรูปสลิปขนาดไม่เกิน 2 MB";
  const data = new Uint8Array(await file.arrayBuffer());
  // ตรวจจากเนื้อไฟล์จริง ไม่เชื่อนามสกุลไฟล์
  const mime = data[0] === 0xff && data[1] === 0xd8 ? "image/jpeg" : data[0] === 0x89 && data[1] === 0x50 ? "image/png" : null;
  if (!mime) return "รองรับเฉพาะ JPG หรือ PNG";
  const order = await db.order.findFirst({ where: { id, userId: user.id, status: { in: ["PENDING", "REJECTED"] } } });
  if (!order) return "คำสั่งซื้อนี้แนบสลิปไม่ได้";
  try {
    await db.$transaction([
    db.usedSlip.create({ data: { hash: slipHash(data), userId: user.id } }),
    db.slip.upsert({ where: { orderId: id }, create: { orderId: id, mime, data }, update: { mime, data } }),
    db.order.update({ where: { id }, data: { status: "REVIEW" } }),
    ]);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return "สลิปนี้ถูกใช้ไปแล้ว หากคิดว่าผิดพลาดให้ติดต่อแอดมิน";
    throw e;
  }
  revalidatePath("/dashboard/orders");
  return "ส่งสลิปแล้ว รอตรวจสอบ";
}

export async function reviewSlip(f: FormData) {
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const id = String(f.get("id")), status = f.get("decision") === "approve" ? "PAID" : "REJECTED";
  await db.$transaction(async (tx) => {
    const r = await tx.order.updateMany({ where: { id, status: "REVIEW" }, data: { status } });
    if (r.count) await tx.auditLog.create({ data: { adminId: admin.id, action: status, target: id } });
  });
  if (status === "PAID") after(() => deliver(id));
  revalidatePath("/admin/slips");
}
