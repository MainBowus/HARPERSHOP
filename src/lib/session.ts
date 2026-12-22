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
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" })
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
  let id: string;
  try {
    id = (await jwtVerify(token, key(), { algorithms: ["HS256"] })).payload.sub!;
  } catch {
    return null;
  }
  // อ่าน role จากฐานข้อมูลทุกครั้ง และไม่ส่ง passwordHash ออกไป
  return db.user.findUnique({ where: { id }, select: { id: true, username: true, email: true, role: true } });
}
