import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("ตั้ง AUTH_SECRET ใน .env (อย่างน้อย 32 ตัวอักษร)");
  return new TextEncoder().encode(s);
}

export async function createSession(userId: string) {
  const { sessionVersion: v } = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { sessionVersion: true } });
  const token = await new SignJWT({ v }).setProtectedHeader({ alg: "HS256" })
    .setSubject(userId).setIssuedAt().setExpirationTime("7d").sign(key());
  (await cookies()).set("session", token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function destroySession() {
  (await cookies()).delete("session");
}

export async function getUser() {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  let id: string, v: unknown;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    id = payload.sub!;
    v = payload.v ?? 0;
  } catch {
    return null;
  }
  // อ่าน role จากฐานข้อมูลทุกครั้ง และไม่ส่ง passwordHash ออกไป
  const user = await db.user.findUnique({ where: { id }, select: { id: true, username: true, email: true, role: true, sessionVersion: true } });
  // เปลี่ยนรหัสผ่านแล้ว คุกกี้เก่าใช้ไม่ได้
  if (!user || user.sessionVersion !== v) return null;
  return { id: user.id, username: user.username, email: user.email, role: user.role };
}
