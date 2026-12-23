"use server";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "./db";

type State = { error?: string; ok?: string };
type MailConfig = { apiKey: string; from: string; appUrl: URL };

const genericMessage = "หากอีเมลนี้อยู่ในระบบ เราจะส่งลิงก์รีเซ็ตรหัสผ่านให้ กรุณาตรวจสอบกล่องจดหมาย";
const resetAttempts = new Map<string, { count: number; until: number }>();

function limited(key: string, max: number) {
  const now = Date.now();
  const current = resetAttempts.get(key);
  if (!current || current.until < now) {
    resetAttempts.set(key, { count: 1, until: now + 15 * 60_000 });
    return false;
  }
  return ++current.count > max;
}

function mailConfig(): MailConfig {
  const { RESEND_API_KEY: apiKey, RESEND_FROM_EMAIL: from, APP_URL } = process.env;
  if (!apiKey || !from || !APP_URL) throw new Error("Missing RESEND_API_KEY, RESEND_FROM_EMAIL, or APP_URL");
  const appUrl = new URL(APP_URL);
  if (!["https:", "http:"].includes(appUrl.protocol) || (process.env.NODE_ENV === "production" && appUrl.protocol !== "https:"))
    throw new Error("APP_URL must use HTTPS in production");
  return { apiKey, from, appUrl };
}

async function sendResetEmail(config: MailConfig, email: string, token: string) {
  const link = new URL(`/reset-password/${token}`, config.appUrl).toString();
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: config.from,
      to: [email],
      subject: "รีเซ็ตรหัสผ่าน Harperfun",
      text: `ใช้ลิงก์นี้เพื่อรีเซ็ตรหัสผ่านของคุณ (ลิงก์หมดอายุใน 30 นาที): ${link}\n\nหากคุณไม่ได้ร้องขอ สามารถเพิกเฉยต่ออีเมลนี้ได้`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend API returned HTTP ${response.status}`);
}

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function requestPasswordReset(_: State, form: FormData): Promise<State> {
  const parsed = z.object({ email: z.string().trim().toLowerCase().pipe(z.email("อีเมลไม่ถูกต้อง")) })
    .safeParse({ email: form.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  let config: MailConfig;
  try {
    config = mailConfig();
  } catch (error) {
    console.error("password reset email configuration:", error);
    return { error: "ระบบรีเซ็ตรหัสผ่านยังไม่พร้อม โปรดลองภายหลัง" };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(`reset-ip:${ip}`, 10) || limited(`reset-email:${parsed.data.email}`, 3))
    return { ok: genericMessage };

  const user = await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, email: true } });
  if (!user) return { ok: genericMessage };

  const token = randomBytes(32).toString("hex");
  const hash = tokenHash(token);
  const expiresAt = new Date(Date.now() + 30 * 60_000);
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: user.id } }),
    db.passwordResetToken.create({ data: { tokenHash: hash, userId: user.id, expiresAt } }),
  ]);

  try {
    await sendResetEmail(config, user.email, token);
  } catch (error) {
    console.error("password reset email delivery failed:", error);
    await db.passwordResetToken.deleteMany({ where: { tokenHash: hash } });
  }
  return { ok: genericMessage };
}

export async function resetPassword(_: State, form: FormData): Promise<State> {
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  if (!/^[a-f0-9]{64}$/i.test(token)) return { error: "ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว" };
  if (password.length < 8 || new TextEncoder().encode(password).length > 72)
    return { error: "รหัสผ่านต้องยาวอย่างน้อย 8 ตัวและไม่เกิน 72 ไบต์" };

  const hash = tokenHash(token);
  const reset = await db.passwordResetToken.findFirst({
    where: { tokenHash: hash, usedAt: null, expiresAt: { gt: new Date() } },
    select: { userId: true },
  });
  if (!reset) return { error: "ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว" };

  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();
  const updated = await db.$transaction(async (tx) => {
    const claimed = await tx.passwordResetToken.updateMany({
      where: { tokenHash: hash, usedAt: null, expiresAt: { gt: now } },
      data: { usedAt: now },
    });
    if (!claimed.count) return false;

    await tx.user.update({
      where: { id: reset.userId },
      data: { passwordHash, sessionVersion: { increment: 1 } },
    });
    await tx.passwordResetToken.deleteMany({ where: { userId: reset.userId } });
    return true;
  });
  if (!updated) return { error: "ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว" };
  return { ok: "เปลี่ยนรหัสผ่านแล้ว เข้าสู่ระบบด้วยรหัสผ่านใหม่ได้เลย" };
}
