"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Result } from "./actions";
import { isAllowed } from "./commands";
import { db } from "./db";
import { getUser } from "./session";

async function requireAdmin() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
}

export async function addProduct(_: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  const name = String(f.get("name") ?? "").trim(), description = String(f.get("description") ?? "").trim();
  const price = Number(f.get("price"));
  const command = String(f.get("command") ?? "").trim().replace(/^\//, "");
  if (!isAllowed(command) || command.length > 200) return { error: "ใช้ได้เฉพาะ give, eco give, lp parent add หรือ lp permission set ที่มี {player}" };
  if (!name || name.length > 80 || description.length > 500 || !Number.isInteger(price) || price < 1 || price > 100000)
    return { error: "กรอกชื่อ และราคาเป็นจำนวนเต็ม 1-100000 บาท" };
  await db.product.create({ data: { name, description, price, command } });
  revalidatePath("/shop");
  revalidatePath("/admin/products");
  return { ok: "เพิ่มสินค้าแล้ว" };
}

export async function toggleProduct(f: FormData) {
  await requireAdmin();
  const id = String(f.get("id"));
  const p = await db.product.findUniqueOrThrow({ where: { id } });
  await db.product.update({ where: { id }, data: { active: !p.active } });
  revalidatePath("/shop");
  revalidatePath("/admin/products");
}

// รับแค่รหัสสินค้าและจำนวน ราคาอ่านจากฐานข้อมูลเสมอ
export async function placeOrder(cart: Record<string, number>): Promise<Result> {
  const user = await getUser();
  if (!user) redirect("/login");
  const entries = Object.entries(cart ?? {});
  if (!entries.length || entries.length > 20 || entries.some(([, q]) => !Number.isInteger(q) || q < 1 || q > 99))
    return { error: "ตะกร้าไม่ถูกต้อง" };
  if ((await db.order.count({ where: { userId: user.id, status: "PENDING" } })) >= 5)
    return { error: "มีคำสั่งซื้อค้างชำระครบ 5 รายการแล้ว" };
  const products = await db.product.findMany({ where: { id: { in: entries.map(([id]) => id) }, active: true } });
  if (products.length !== entries.length) return { error: "มีสินค้าที่ปิดการขายแล้ว ลบออกจากตะกร้าก่อน" };
  const items = products.map((p) => ({ name: p.name, price: p.price, qty: cart[p.id], command: p.command }));
  await db.order.create({
    data: { userId: user.id, total: items.reduce((s, i) => s + i.price * i.qty, 0), items: { create: items } },
  });
  return { ok: "สร้างคำสั่งซื้อแล้ว ดูได้ที่หน้าคำสั่งซื้อ" };
}

export async function cancelOrder(_: Result, f: FormData): Promise<Result> {
  const user = await getUser();
  if (!user) redirect("/login");
  const id = String(f.get("id") ?? "");
  if (!id || id.length > 32) return { error: "ไม่พบคำสั่งซื้อที่ต้องการยกเลิก" };

  const cancelled = await db.order.updateMany({
    where: { id, userId: user.id, status: { in: ["PENDING", "REJECTED"] } },
    data: { status: "CANCELLED" },
  });
  if (!cancelled.count) return { error: "ยกเลิกไม่ได้ คำสั่งซื้ออาจชำระเงินแล้วหรือสถานะเปลี่ยนไป" };

  revalidatePath("/dashboard/orders");
  return { ok: "ยกเลิกคำสั่งซื้อแล้ว" };
}
