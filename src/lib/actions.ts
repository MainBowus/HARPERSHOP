"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "./db";
import { createSession, getUser } from "./session";

export type Result = { ok?: string; error?: string };
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}
async function requireAdmin() {
  const u = await requireUser();
  if (u.role !== "ADMIN") redirect("/dashboard");
  return u;
}

export async function updateProfile(_: Result, f: FormData): Promise<Result> {
  const u = await requireUser();
  const username = text(f, "username"), mc = text(f, "minecraftName");
  const valid = /^[a-zA-Z0-9_]{3,16}$/;
  if (!valid.test(username) || (mc && !valid.test(mc))) return { error: "ชื่อต้องเป็น a-z, 0-9 หรือ _ ยาว 3-16 ตัว" };
  try {
    const result = await db.$transaction(async (tx) => {
      const current = await tx.user.findUniqueOrThrow({
        where: { id: u.id },
        select: { minecraftUuid: true, minecraftName: true },
      });
      if (current.minecraftUuid && mc !== current.minecraftName) return { locked: true };

      await tx.user.update({ where: { id: u.id }, data: { username } });
      if (!current.minecraftUuid)
        await tx.user.updateMany({ where: { id: u.id, minecraftUuid: null }, data: { minecraftName: mc || null } });
      return { locked: false };
    });
    if (result.locked) return { error: "ชื่อ Minecraft ที่เชื่อมบัญชีแล้วไม่สามารถเปลี่ยนจากหน้าเว็บได้" };
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return { error: "ชื่อผู้ใช้นี้ถูกใช้แล้ว" };
    throw e;
  }
  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/profile");
  return { ok: "บันทึกโปรไฟล์แล้ว" };
}

export async function changePassword(_: Result, f: FormData): Promise<Result> {
  const u = await requireUser();
  const current = String(f.get("current") ?? ""), next = String(f.get("next") ?? "");
  if (next.length < 8 || new TextEncoder().encode(next).length > 72) return { error: "รหัสใหม่ต้องยาว 8 ตัวขึ้นไปและไม่ยาวเกินไป" };
  const row = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  if (!(await bcrypt.compare(current, row.passwordHash))) return { error: "รหัสผ่านปัจจุบันไม่ถูกต้อง" };
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(next, 12), sessionVersion: { increment: 1 } } });
  await createSession(u.id);
  return { ok: "เปลี่ยนรหัสผ่านแล้ว" };
}

export async function createPost(_: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  const title = text(f, "title"), body = text(f, "body");
  if (!title || !body || title.length > 120 || body.length > 5000) return { error: "กรอกหัวข้อ (ไม่เกิน 120 ตัว) และเนื้อหา (ไม่เกิน 5000 ตัว)" };
  const image = await readPostImage(f.get("image"));
  if ("error" in image) return image;
  await db.post.create({ data: { title, body, ...image } });
  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/admin/news");
  return { ok: "โพสต์ข่าวแล้ว" };
}

export async function updatePost(_: Result, f: FormData): Promise<Result> {
  await requireAdmin();
  const id = text(f, "id");
  const title = text(f, "title"), body = text(f, "body");
  if (!id || id.length > 32) return { error: "ไม่พบข่าวที่ต้องการแก้ไข" };
  if (!title || !body || title.length > 120 || body.length > 5000) return { error: "กรอกหัวข้อ (ไม่เกิน 120 ตัว) และเนื้อหา (ไม่เกิน 5000 ตัว)" };

  const image = await readPostImage(f.get("image"));
  if ("error" in image) return image;
  const removeImage = f.get("removeImage") === "on";
  const data = image.imageData
    ? image
    : removeImage
      ? { imageMime: null, imageData: null }
      : {};
  const updated = await db.post.updateMany({ where: { id }, data: { title, body, ...data } });
  if (!updated.count) return { error: "ไม่พบข่าวที่ต้องการแก้ไข" };
  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/admin/news");
  return { ok: "บันทึกการแก้ไขข่าวแล้ว" };
}

export async function deletePost(f: FormData) {
  await requireAdmin();
  const id = text(f, "id");
  if (!id || id.length > 32) return;
  await db.post.deleteMany({ where: { id } });
  revalidatePath("/");
  revalidatePath("/news");
  revalidatePath("/admin/news");
}

async function readPostImage(value: FormDataEntryValue | null): Promise<
  { imageMime?: string; imageData?: Uint8Array<ArrayBuffer>; error?: never } | { error: string }
> {
  if (value === null || (value instanceof File && value.size === 0)) return {};
  if (!(value instanceof File) || value.size > 3_000_000) return { error: "เลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 3 MB" };
  const imageData = new Uint8Array(await value.arrayBuffer());
  let imageMime: string | null = null;
  if (imageData[0] === 0xff && imageData[1] === 0xd8 && imageData[2] === 0xff) imageMime = "image/jpeg";
  else if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, i) => imageData[i] === byte)) imageMime = "image/png";
  else if (String.fromCharCode(...imageData.slice(0, 4)) === "RIFF" && String.fromCharCode(...imageData.slice(8, 12)) === "WEBP") imageMime = "image/webp";
  if (!imageMime) return { error: "ไฟล์ที่เลือกไม่ใช่รูป JPG, PNG หรือ WebP ที่รองรับ" };
  return { imageMime, imageData };
}
