import { redirect } from "next/navigation";
import { currentRate } from "@/lib/promo";
import { setPromo } from "@/lib/promo-actions";
import { getUser } from "@/lib/session";

export default async function PromoPage() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const rate = await currentRate();
  return (
    <form action={setPromo} className="card space-y-4">
      <h1 className="text-2xl font-bold">โปรโมชั่นเติมเงิน</h1>
      <p>ตอนนี้: <b className="text-gold">x{rate / 100}</b></p>
      <label className="block">ตัวคูณ
        <select name="rate" defaultValue={rate} className="ml-3 rounded bg-surface p-2">
          {[100, 120, 150, 200].map((r) => <option key={r} value={r}>{r === 100 ? "ปิดโปร (x1)" : `x${r / 100}`}</option>)}
        </select>
      </label>
      <label className="block">ใช้ถึงวันที่ <input type="date" name="endsAt" required className="ml-3 rounded bg-surface p-2" /></label>
      <button className="rounded-full bg-gold px-6 py-2 font-bold text-black">บันทึกโปร</button>
    </form>
  );
}
