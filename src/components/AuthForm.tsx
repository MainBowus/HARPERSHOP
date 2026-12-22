"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, register, type State } from "@/lib/auth-actions";

const input = "w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isReg = mode === "register";
  const [state, action, pending] = useActionState<State, FormData>(isReg ? register : login, {});
  return (
    <main className="dots flex min-h-svh items-center justify-center px-4">
      <form action={action} className="card w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold">{isReg ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}</h1>
        {isReg && <input className={input} name="username" placeholder="ชื่อผู้ใช้" aria-label="ชื่อผู้ใช้" required />}
        <input className={input} name="email" type="email" placeholder="อีเมล" aria-label="อีเมล" required />
        <input className={input} name="password" type="password" placeholder="รหัสผ่าน" aria-label="รหัสผ่าน" required minLength={isReg ? 8 : 1} maxLength={72} />
        {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
        <button disabled={pending} className="w-full rounded-full bg-gold py-3 font-bold text-black disabled:opacity-50">
          {pending ? "กำลังดำเนินการ" : isReg ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}
        </button>
        <Link className="block text-center text-sm text-muted hover:text-gold" href={isReg ? "/login" : "/register"}>
          {isReg ? "มีบัญชีแล้ว เข้าสู่ระบบ" : "ยังไม่มีบัญชี สมัครสมาชิก"}
        </Link>
      </form>
    </main>
  );
}
