"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { getUser } from "./session";

export async function setPromo(f: FormData) {
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const rate = Number(f.get("rate"));
  const endsAt = new Date(`${f.get("endsAt")}T23:59:59+07:00`);
  if (![100, 120, 150, 200].includes(rate) || Number.isNaN(endsAt.getTime())) return;
  await db.promo.upsert({ where: { id: 1 }, create: { rate, endsAt }, update: { rate, endsAt } });
  await db.auditLog.create({ data: { adminId: admin.id, action: `PROMO_${rate}`, target: endsAt.toISOString() } });
  revalidatePath("/admin/promo");
}
