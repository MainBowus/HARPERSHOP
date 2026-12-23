/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { reviewTopup } from "@/lib/wallet-actions";

export default async function Topups() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const [list, history] = await Promise.all([
    db.topup.findMany({ where: { status: "REVIEW" }, select: { id: true, amount: true, method: true, rate: true, createdAt: true, user: { select: { username: true, email: true } } }, orderBy: { createdAt: "asc" } }),
    db.topup.findMany({ where: { status: { in: ["PAID", "REJECTED"] } }, select: { id: true, amount: true, method: true, rate: true, status: true, createdAt: true, user: { select: { username: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 30 }),
  ]);
  return (
    <>
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-widest text-red-300">คิวงาน · {list.length} รายการ</p>
        <h1 className="text-3xl font-bold">ตรวจรายการเติมเงิน</h1>
        <p className="text-sm text-muted">ตรวจยอดและช่องทางจากสลิปก่อนอนุมัติ ระบบจะเพิ่มเครดิตให้สมาชิกเมื่อกดยืนยัน</p>
      </header>
      {list.length === 0 && <p className="card text-center text-muted">ไม่มีรายการรอตรวจในขณะนี้</p>}
      {list.map((t) => (
        <form key={t.id} action={reviewTopup} className="card space-y-3">
          <p>{t.user.username} ({t.user.email})</p>
          <p className="text-2xl font-bold text-gold">ขอเติม {t.amount} บาท</p>
          <p>{t.method === "BANK" ? "ธนาคาร" : "TrueMoney Wallet"} · ได้เครดิต {Math.floor((t.amount * t.rate) / 100)} (x{t.rate / 100})</p>
          <p className="text-sm text-muted">{t.createdAt.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</p>
          <img src={`/api/topup/${t.id}`} alt={`สลิปเติมเงินของ ${t.user.username}`} className="max-h-96 rounded-xl border border-white/10 object-contain" />
          <input type="hidden" name="id" value={t.id} />
          <div className="flex gap-3">
            <button name="decision" value="approve" className="rounded-full bg-gold px-5 py-2.5 font-bold text-black">ยอดตรง · อนุมัติ</button>
            <button name="decision" value="reject" className="rounded-full border border-red-400/60 px-5 py-2.5 text-red-300 hover:bg-red-500/10">ไม่ผ่าน</button>
          </div>
        </form>
      ))}
      <section className="space-y-4">
        <header>
          <h2 className="text-2xl font-bold">ประวัติ 30 รายการล่าสุด</h2>
          <p className="mt-1 text-sm text-muted">รายการที่อนุมัติหรือไม่ผ่าน พร้อมภาพสลิปและข้อมูลสำหรับตรวจสอบย้อนหลัง</p>
        </header>
        {history.length === 0 && <p className="card text-center text-muted">ยังไม่มีประวัติรายการที่ตรวจแล้ว</p>}
        {history.map((t) => (
          <article key={t.id} className="card space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p>{t.user.username} ({t.user.email})</p>
                <p className="text-xl font-bold text-gold">{t.amount.toLocaleString("th-TH")} บาท · {t.method === "BANK" ? "ธนาคาร" : "TrueMoney Wallet"}</p>
              </div>
              <span className={t.status === "PAID" ? "text-green-300" : "text-red-300"}>{t.status === "PAID" ? "อนุมัติแล้ว" : "ไม่ผ่าน"}</span>
            </div>
            <p className="text-sm text-muted">เครดิต {Math.floor((t.amount * t.rate) / 100)} (x{t.rate / 100}) · {t.createdAt.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</p>
            <img src={`/api/topup/${t.id}`} alt={`สลิปเติมเงินของ ${t.user.username}`} className="max-h-96 rounded-xl border border-white/10 object-contain" />
          </article>
        ))}
      </section>
    </>
  );
}
