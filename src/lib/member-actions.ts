"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { getUser } from "./session";
import { removeDiscordRoles, syncDiscordRole } from "./discord";

export async function adjustBalance(f: FormData) {
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const id = String(f.get("id")), amount = Number(f.get("amount")), reason = String(f.get("reason") ?? "").trim().slice(0, 100);
  if (!Number.isInteger(amount) || !amount || Math.abs(amount) > 100000 || !reason) return;
  await db.$transaction(async (tx) => {
    // ยอดต้องไม่ติดลบ
    const r = await tx.user.updateMany({ where: { id, balance: { gte: Math.max(0, -amount) } }, data: { balance: { increment: amount } } });
    if (!r.count) return;
    await tx.walletEntry.create({ data: { userId: id, amount, note: `ปรับโดยแอดมิน: ${reason}` } });
    await tx.auditLog.create({ data: { adminId: admin.id, action: `BALANCE_${amount}`, target: `${id} ${reason}` } });
  });
  revalidatePath("/admin/members");
}

export async function toggleRole(f: FormData) {
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const id = String(f.get("id"));
  if (id === admin.id) return; // กันถอดสิทธิ์ตัวเอง
  const u = await db.user.findUniqueOrThrow({ where: { id } });
  const role = u.role === "ADMIN" ? "PLAYER" : "ADMIN";
  const member = await db.user.update({ where: { id }, data: { role }, select: { discordId: true } });
  if (member.discordId) await syncDiscordRole(member.discordId, role);
  await db.auditLog.create({ data: { adminId: admin.id, action: `ROLE_${role}`, target: id } });
  revalidatePath("/admin/members");
}

export async function deleteMember(f: FormData) {
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const id = String(f.get("id") ?? "");
  if (!id || id === admin.id) return;

  const member = await db.user.findUnique({
    where: { id },
    select: { id: true, username: true, email: true, discordId: true },
  });
  if (!member) return;

  await db.$transaction(async (tx) => {
    const orders = await tx.order.findMany({ where: { userId: id }, select: { id: true } });
    const orderIds = orders.map((order) => order.id);
    if (orderIds.length) {
      await tx.deliveryStep.deleteMany({ where: { orderId: { in: orderIds } } });
      await tx.slip.deleteMany({ where: { orderId: { in: orderIds } } });
      await tx.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
      await tx.order.deleteMany({ where: { id: { in: orderIds } } });
    }
    await tx.topup.deleteMany({ where: { userId: id } });
    await tx.walletEntry.deleteMany({ where: { userId: id } });
    await tx.usedSlip.deleteMany({ where: { userId: id } });
    await tx.passwordResetToken.deleteMany({ where: { userId: id } });
    await tx.emailVerificationToken.deleteMany({ where: { userId: id } });
    await tx.auditLog.create({
      data: {
        adminId: admin.id,
        action: "MEMBER_DELETED",
        target: `${member.id} ${member.username} <${member.email}>`,
      },
    });
    await tx.user.delete({ where: { id } });
  });
  if (member.discordId) await removeDiscordRoles(member.discordId);
  revalidatePath("/admin/members");
  revalidatePath("/admin");
}
