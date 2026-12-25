"use server";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { createSession, destroySession } from "./session";

export type State = { error?: string; ok?: string; canResend?: boolean };
const emailVerificationEnabled = process.env.EMAIL_VERIFICATION_ENABLED === "true";

const email = z.string().trim().toLowerCase().pipe(z.email("อีเมลไม่ถูกต้อง"));
const registerSchema = z.object({
  email,
  username: z.string().regex(/^[a-zA-Z0-9_]{3,16}$/, "ชื่อผู้ใช้ต้องเป็น a-z, 0-9 หรือ _ ยาว 3-16 ตัว"),
  password: z.string().min(8, "รหัสผ่านอย่างน้อย 8 ตัว").max(72, "รหัสผ่านยาวเกินไป"),
});

// จำกัดการลองรหัส (เก็บในหน่วยความจำ ใช้ได้กับเซิร์ฟเวอร์เดียว)
const attempts = new Map<string, { count: number; until: number }>();
function limited(k: string, max = 5) {
  const now = Date.now();
  const a = attempts.get(k);
  if (!a || a.until < now) { attempts.set(k, { count: 1, until: now + 15 * 60_000 }); return false; }
  return ++a.count > max;
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function sendVerificationEmail(emailAddress: string, token: string) {
  const { RESEND_API_KEY: apiKey, RESEND_FROM_EMAIL: from, APP_URL } = process.env;
  if (!apiKey || !from || !APP_URL) throw new Error("Missing email configuration");
  const appUrl = new URL(APP_URL);
  if (!["https:", "http:"].includes(appUrl.protocol) || (process.env.NODE_ENV === "production" && appUrl.protocol !== "https:"))
    throw new Error("APP_URL must use HTTPS in production");
  const link = new URL(`/verify-email/${token}`, appUrl).toString();
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [emailAddress],
      subject: "ยืนยันอีเมล Harperfun",
      text: `ยืนยันอีเมลของคุณโดยเปิดลิงก์นี้ (ลิงก์หมดอายุใน 30 นาที): ${link}\n\nหากไม่ยืนยันภายใน 24 ชั่วโมง ระบบจะลบบัญชีนี้อัตโนมัติ\nหากคุณไม่ได้สมัครสมาชิก สามารถเพิกเฉยต่ออีเมลนี้ได้`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend API returned HTTP ${response.status}`);
}

export async function register(_: State, form: FormData): Promise<State> {
  const p = registerSchema.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(`reg:${ip}`) || limited("reg:all", 30)) return { error: "มีการสมัครถี่เกินไป รอ 15 นาทีแล้วลองใหม่" };
  const { password, ...data } = p.data;
  const token = emailVerificationEnabled ? randomBytes(32).toString("hex") : null;
  let user: { id: string; email: string };
  try {
    user = await db.user.create({
      data: {
        ...data,
        passwordHash: await bcrypt.hash(password, 12),
        emailVerified: !emailVerificationEnabled,
        ...(token ? {
          emailVerificationTokens: {
            create: { tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 30 * 60_000) },
          },
        } : {}),
      },
      select: { id: true, email: true },
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return { error: "อีเมลหรือชื่อผู้ใช้นี้ถูกใช้แล้ว" };
    console.error(e);
    return { error: "สมัครไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }
  if (!emailVerificationEnabled) {
    await createSession(user.id);
    redirect("/dashboard");
  }
  if (!token) return { error: "เริ่มยืนยันอีเมลไม่สำเร็จ กรุณาลองใหม่" };
  const tokenHash = hashToken(token);
  try {
    await sendVerificationEmail(user.email, token);
  } catch (error) {
    console.error("email verification delivery failed:", error);
    await db.emailVerificationToken.deleteMany({ where: { tokenHash } });
    return { error: "สร้างบัญชีแล้ว แต่ส่งอีเมลไม่สำเร็จ กรุณากดส่งลิงก์ยืนยันอีกครั้ง", canResend: true };
  }
  return { ok: "สมัครสำเร็จ กรุณายืนยันอีเมลภายใน 24 ชั่วโมงเพื่อเปิดใช้งานบัญชี", canResend: true };
}

export async function resendVerification(_: State, form: FormData): Promise<State> {
  if (!emailVerificationEnabled) return { error: "ระบบยืนยันอีเมลปิดอยู่" };
  const parsed = z.object({ email }).safeParse({ email: form.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(`verify:${parsed.data.email}`, 3) || limited(`verify-ip:${ip}`, 10))
    return { ok: "หากบัญชีนี้ยังไม่ได้ยืนยัน เราจะส่งลิงก์ให้ กรุณาตรวจสอบกล่องจดหมาย" };

  const user = await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true, email: true, emailVerified: true } });
  if (!user || user.emailVerified)
    return { ok: "หากบัญชีนี้ยังไม่ได้ยืนยัน เราจะส่งลิงก์ให้ กรุณาตรวจสอบกล่องจดหมาย" };

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  await db.$transaction([
    db.emailVerificationToken.deleteMany({ where: { userId: user.id } }),
    db.emailVerificationToken.create({ data: { tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 30 * 60_000) } }),
  ]);
  try {
    await sendVerificationEmail(user.email, token);
  } catch (error) {
    console.error("email verification delivery failed:", error);
    await db.emailVerificationToken.deleteMany({ where: { tokenHash } });
    return { error: "ส่งอีเมลไม่สำเร็จ กรุณาลองใหม่ภายหลัง" };
  }
  return { ok: "ส่งลิงก์ยืนยันอีเมลแล้ว กรุณาตรวจสอบกล่องจดหมาย" };
}

export async function verifyEmail(form: FormData) {
  const token = String(form.get("token") ?? "");
  if (!/^[a-f0-9]{64}$/i.test(token)) redirect("/login?verified=invalid");
  const hash = hashToken(token);
  const record = await db.emailVerificationToken.findUnique({ where: { tokenHash: hash }, select: { userId: true } });
  if (!record) redirect("/login?verified=invalid");

  const now = new Date();
  const verified = await db.$transaction(async (tx) => {
    const claimed = await tx.emailVerificationToken.deleteMany({
      where: { tokenHash: hash, expiresAt: { gt: now } },
    });
    if (!claimed.count) return false;
    await tx.user.update({ where: { id: record.userId }, data: { emailVerified: true } });
    await tx.emailVerificationToken.deleteMany({ where: { userId: record.userId } });
    return true;
  });
  redirect(verified ? "/login?verified=success" : "/login?verified=invalid");
}

export async function login(_: State, form: FormData): Promise<State> {
  const p = z.object({ email, password: z.string().min(1).max(72) }).safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "กรอกอีเมลและรหัสผ่าน" };
  if (limited(p.data.email)) return { error: "ลองบ่อยเกินไป รอ 15 นาทีแล้วลองใหม่" };
  const user = await db.user.findUnique({ where: { email: p.data.email } });
  if (!user || !(await bcrypt.compare(p.data.password, user.passwordHash)))
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  if (emailVerificationEnabled && !user.emailVerified)
    return { error: "กรุณายืนยันอีเมลจากลิงก์ที่ส่งไปก่อนเข้าสู่ระบบ" };
  attempts.delete(p.data.email);
  await createSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
