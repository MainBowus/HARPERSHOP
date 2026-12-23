"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { deliver } from "./delivery";
import { getUser } from "./session";
import { sendDiscordWebhook } from "./discord";

export async function deliveryAction(f: FormData) {
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const id = String(f.get("id"));
  if (f.get("do") === "manual") {
    const r = await db.order.updateMany({
      where: { id, status: { in: ["PAID", "FAILED", "UNKNOWN"] } },
      data: { status: "DELIVERED", deliveredBy: admin.username, deliveredAt: new Date() },
    });
    if (r.count) {
      await db.auditLog.create({ data: { adminId: admin.id, action: "MANUAL_DELIVERY", target: id } });
      await sendDiscordWebhook("ส่งสินค้าแบบตรวจสอบด้วยตนเอง", "แอดมินยืนยันการส่งสินค้าแล้ว", [{ name: "คำสั่งซื้อ", value: id, inline: true }, { name: "สถานะ", value: "DELIVERED", inline: true }]);
    }
  } else {
    await db.auditLog.create({ data: { adminId: admin.id, action: "DELIVERY_RETRY", target: id } });
    await deliver(id);
  }
  revalidatePath("/admin/delivery");
}
