import Link from "next/link";
import { verifyEmail } from "@/lib/auth-actions";

export default async function VerifyEmail({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const validToken = /^[a-f0-9]{64}$/i.test(token);
  return (
    <main className="dots flex min-h-svh items-center justify-center bg-[radial-gradient(ellipse_at_30%_20%,rgb(139_92_246/.3),transparent_60%)] p-4">
      <section className="w-full max-w-lg space-y-6 rounded-3xl border border-accent/40 bg-surface p-8 shadow-[0_30px_90px_rgb(139_92_246/.3)] sm:p-10">
        <p className="text-sm font-semibold uppercase text-gold">Harperfun account</p>
        <h1 className="text-3xl font-bold">ยืนยันอีเมล</h1>
        <p className="text-sm leading-6 text-muted">
          {validToken ? "กดยืนยันเพื่อเปิดใช้งานบัญชี ลิงก์นี้ใช้ได้ 30 นาทีและใช้ได้ครั้งเดียว" : "ลิงก์ยืนยันไม่ถูกต้องหรือหมดอายุแล้ว"}
        </p>
        {validToken && (
          <form action={verifyEmail}>
            <input type="hidden" name="token" value={token} />
            <button className="w-full rounded-full bg-gold py-3 font-bold text-black">ยืนยันอีเมล</button>
          </form>
        )}
        <Link href="/login" className="block text-sm text-muted hover:text-gold">กลับเข้าสู่ระบบ</Link>
      </section>
    </main>
  );
}