import { redirect } from "next/navigation";
import { currentRate } from "@/lib/promo";
import { setPromo } from "@/lib/promo-actions";
import { getUser } from "@/lib/session";

export default async function PromoPage() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const rate = await currentRate();
  return (
    <form action={setPromo} className="card space-y-4">
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-widest text-red-300">จัดการร้านค้า</p>
        <h1 className="text-2xl font-bold">โปรโมชั่นเติมเงิน</h1>
        <p className="text-sm text-muted">กำหนดตัวคูณเครดิตและวันสิ้นสุดโปรโมชั่น</p>
      </header>
      <p className="rounded-xl bg-white/5 p-4">โปรโมชั่นปัจจุบัน: <b className="text-gold">x{rate / 100}</b></p>
      <label className="block text-sm text-muted">ตัวคูณ
        <select name="rate" defaultValue={rate} className="mt-2 block w-full rounded-xl border border-white/10 bg-surface p-3 text-ink">
          {[100, 120, 150, 200].map((r) => <option key={r} value={r}>{r === 100 ? "ปิดโปร (x1)" : `x${r / 100}`}</option>)}
        </select>
      </label>
      <label className="block text-sm text-muted">ใช้ถึงวันที่
        <input type="date" name="endsAt" required className="mt-2 block w-full rounded-xl border border-white/10 bg-surface p-3 text-ink" />
      </label>
      <button className="rounded-full bg-gold px-6 py-2.5 font-bold text-black transition hover:brightness-110">บันทึกโปรโมชั่น</button>
    </form>
  );
}
