"use server";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "./db";
import { createSession, destroySession } from "./session";

export type State = { error?: string };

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

export async function register(_: State, form: FormData): Promise<State> {
  const p = registerSchema.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: p.error.issues[0].message };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(`reg:${ip}`) || limited("reg:all", 30)) return { error: "มีการสมัครถี่เกินไป รอ 15 นาทีแล้วลองใหม่" };
  const { password, ...data } = p.data;
  let id: string;
  try {
    id = (await db.user.create({ data: { ...data, passwordHash: await bcrypt.hash(password, 12) } })).id;
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return { error: "อีเมลหรือชื่อผู้ใช้นี้ถูกใช้แล้ว" };
    console.error(e);
    return { error: "สมัครไม่สำเร็จ ลองใหม่อีกครั้ง" };
  }
  await createSession(id);
  redirect("/dashboard");
}

export async function login(_: State, form: FormData): Promise<State> {
  const p = z.object({ email, password: z.string().min(1).max(72) }).safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "กรอกอีเมลและรหัสผ่าน" };
  if (limited(p.data.email)) return { error: "ลองบ่อยเกินไป รอ 15 นาทีแล้วลองใหม่" };
  const user = await db.user.findUnique({ where: { email: p.data.email } });
  if (!user || !(await bcrypt.compare(p.data.password, user.passwordHash)))
    return { error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  attempts.delete(p.data.email);
  await createSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
