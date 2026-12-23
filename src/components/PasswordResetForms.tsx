"use client";
import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, resetPassword } from "@/lib/password-reset-actions";

const input = "mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-ink focus:border-accent focus:outline-none";

export function RequestPasswordResetForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});
  return (
    <main className="dots flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,rgb(139_92_246/.3),transparent_60%)] p-4">
      <section className="w-full max-w-lg space-y-6 rounded-3xl border border-accent/40 bg-surface p-8 shadow-[0_30px_90px_rgb(139_92_246/.3)] sm:p-10">
        <Link href="/login" className="text-sm text-muted hover:text-gold">← กลับเข้าสู่ระบบ</Link>
        <h1 className="text-3xl font-bold">ลืมรหัสผ่าน</h1>
        <p className="text-sm leading-6 text-muted">กรอกอีเมลที่ใช้สมัคร เราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ให้</p>
        <form action={action} className="space-y-4 text-sm text-muted">
          <label className="block">อีเมล
            <input className={input} name="email" type="email" autoComplete="email" required maxLength={254} />
          </label>
          {state.error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-red-400">{state.error}</p>}
          {state.ok && <p role="status" className="rounded-lg bg-green-500/10 px-3 py-2 text-green-400">{state.ok}</p>}
          <button disabled={pending} className="w-full rounded-full bg-gold py-3 text-base font-bold text-black disabled:opacity-50">
            {pending ? "กำลังส่งคำขอ" : "ส่งลิงก์รีเซ็ตรหัสผ่าน"}
          </button>
        </form>
      </section>
    </main>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, {});
  return (
    <main className="dots flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,rgb(139_92_246/.3),transparent_60%)] p-4">
      <section className="w-full max-w-lg space-y-6 rounded-3xl border border-accent/40 bg-surface p-8 shadow-[0_30px_90px_rgb(139_92_246/.3)] sm:p-10">
        <h1 className="text-3xl font-bold">ตั้งรหัสผ่านใหม่</h1>
        {state.ok ? <>
          <p role="status" className="text-green-400">{state.ok}</p>
          <Link href="/login" className="inline-block rounded-full bg-gold px-5 py-3 font-bold text-black">เข้าสู่ระบบ</Link>
        </> : <>
          <p className="text-sm text-muted">รหัสผ่านต้องมีอย่างน้อย 8 ตัว</p>
          <form action={action} className="space-y-4 text-sm text-muted">
            <input type="hidden" name="token" value={token} />
            <label className="block">รหัสผ่านใหม่
              <input className={input} name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
            </label>
            {state.error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-red-400">{state.error}</p>}
            <button disabled={pending} className="w-full rounded-full bg-gold py-3 text-base font-bold text-black disabled:opacity-50">
              {pending ? "กำลังบันทึก" : "เปลี่ยนรหัสผ่าน"}
            </button>
          </form>
        </>}
        <Link href="/login" className="block text-sm text-muted hover:text-gold">← กลับเข้าสู่ระบบ</Link>
      </section>
    </main>
  );
}
