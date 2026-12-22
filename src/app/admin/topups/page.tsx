/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { reviewTopup } from "@/lib/wallet-actions";

export default async function Topups() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const list = await db.topup.findMany({ where: { status: "REVIEW" }, select: { id: true, amount: true, method: true, rate: true, createdAt: true, user: { select: { username: true, email: true } } }, orderBy: { createdAt: "asc" } });
  return (
    <>
      <h1 className="text-3xl font-bold">ตรวจรายการเติมเงิน</h1>
      {list.length === 0 && <p className="text-muted">ไม่มีรายการรอตรวจ</p>}
      {list.map((t) => (
        <form key={t.id} action={reviewTopup} className="card space-y-3">
          <p>{t.user.username} ({t.user.email})</p>
          <p className="text-2xl font-bold text-gold">ขอเติม {t.amount} บาท</p>
          <p>{t.method === "BANK" ? "ธนาคาร" : "TrueMoney Wallet"} · ได้เครดิต {Math.floor((t.amount * t.rate) / 100)} (x{t.rate / 100})</p>
          <p className="text-sm text-muted">{t.createdAt.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</p>
          <img src={`/api/topup/${t.id}`} alt="สลิปโอนเงิน" className="max-h-96 rounded-lg" />
          <input type="hidden" name="id" value={t.id} />
          <div className="flex gap-3">
            <button name="decision" value="approve" className="rounded-full bg-gold px-5 py-2 font-bold text-black">ยอดตรง อนุมัติ</button>
            <button name="decision" value="reject" className="rounded-full border border-red-400 px-5 py-2 text-red-400">ไม่ผ่าน</button>
          </div>
        </form>
      ))}
    </>
  );
}
