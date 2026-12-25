"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { login, register, resendVerification, type State } from "@/lib/auth-actions";

const input = "mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-ink focus:border-accent focus:outline-none";

export function AuthForm({ mode, notice }: { mode: "login" | "register"; notice?: string }) {
  const isReg = mode === "register";
  const [state, action, pending] = useActionState<State, FormData>(isReg ? register : login, {});
  const [resendState, resendAction, resendPending] = useActionState<State, FormData>(resendVerification, {});
  const [v, setV] = useState({ username: "", email: "" });
  const [show, setShow] = useState(false);
  const tab = (on: boolean) => `flex-1 rounded-full py-2 text-center text-sm ${on ? "bg-accent font-bold" : "text-muted hover:text-gold"}`;

  return (
    <main className="dots flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,rgb(139_92_246/.3),transparent_60%)] p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-accent/40 bg-surface shadow-[0_30px_90px_rgb(139_92_246/.3)] md:grid-cols-2">
        <div className="relative hidden flex-col justify-end bg-[url(/mcserver.jpg)] bg-cover bg-center p-8 md:flex">
          <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/50 to-transparent" />
          <div className="relative">
            <p className="text-4xl font-bold">Harperfun<span className="text-gold">_</span></p>
            <p className="mt-2 text-muted">โลก MMO Open World ที่รอให้คุณออกสำรวจ</p>
          </div>
        </div>
        <div className="space-y-6 p-8 sm:p-10">
          <Link href="/#home" className="text-sm text-muted hover:text-gold">← กลับหน้าแรก</Link>
          <div className="flex rounded-full border border-white/10 p-1">
            <Link href="/login" className={tab(!isReg)}>เข้าสู่ระบบ</Link>
            <Link href="/register" className={tab(isReg)}>สมัครสมาชิก</Link>
          </div>
          <h1 className="text-3xl font-bold">{isReg ? "สร้างบัญชีนักผจญภัย" : "ยินดีต้อนรับกลับ"}</h1>
          {notice && <p role="status" className="rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-400">{notice}</p>}
          <form action={action} className="space-y-4 text-sm text-muted">
            {isReg && <label className="block">ชื่อผู้ใช้
              <input className={input} name="username" autoComplete="username" required value={v.username} onChange={(e) => setV({ ...v, username: e.target.value })} />
            </label>}
            <label className="block">อีเมล
              <input className={input} name="email" type="email" autoComplete="email" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
            </label>
            <label className="block">รหัสผ่าน{isReg && " (อย่างน้อย 8 ตัว)"}
              <input className={input} name="password" type={show ? "text" : "password"} autoComplete={isReg ? "new-password" : "current-password"} required minLength={isReg ? 8 : 1} maxLength={72} />
            </label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />แสดงรหัสผ่าน</label>
            {!isReg && <Link href="/forgot-password" className="inline-block text-gold hover:underline">ลืมรหัสผ่าน?</Link>}
            {state.error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-red-400">{state.error}</p>}
            <button disabled={pending} className="w-full rounded-full bg-gold py-3 text-base font-bold text-black disabled:opacity-50">
              {pending ? "กำลังดำเนินการ" : isReg ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}
            </button>
            {!isReg && (
              <>
                <div className="flex items-center gap-3"><span className="h-px flex-1 bg-white/10" /><span className="text-xs">หรือ</span><span className="h-px flex-1 bg-white/10" /></div>
                <a href="/api/auth/discord" className="block w-full rounded-full border border-accent/50 py-3 text-center text-base font-bold text-ink hover:bg-accent/10">เข้าด้วย Discord</a>
              </>
            )}
          </form>
          {isReg && (state.canResend || state.ok) && (
            <form action={resendAction} className="space-y-3 text-sm text-muted">
              <input type="hidden" name="email" value={v.email} />
              {state.ok && <p role="status" className="rounded-lg bg-green-500/10 px-3 py-2 text-green-400">{state.ok}</p>}
              {resendState.error && <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-red-400">{resendState.error}</p>}
              {resendState.ok && <p role="status" className="rounded-lg bg-green-500/10 px-3 py-2 text-green-400">{resendState.ok}</p>}
              <button disabled={resendPending} className="w-full rounded-full border border-accent/50 py-3 font-semibold text-ink hover:bg-accent/10 disabled:opacity-50">
                {resendPending ? "กำลังส่งลิงก์" : "ส่งลิงก์ยืนยันอีกครั้ง"}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
