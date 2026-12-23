import { redirect } from "next/navigation";
import { TopupForm } from "@/components/WalletForms";
import { db } from "@/lib/db";
import { payment } from "@/lib/payment";
import { currentRate } from "@/lib/promo";
import { trueWallet } from "@/lib/topup-config";
import { getUser } from "@/lib/session";
import Link from "next/link";

export default async function Wallet() {
  const user = await getUser();
  if (!user) redirect("/login");
  const [me, entries, topups, pendingTopups] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: user.id }, select: { balance: true } }),
    db.walletEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.topup.findMany({ where: { userId: user.id, status: { not: "PAID" } }, select: { id: true, amount: true, status: true }, orderBy: { createdAt: "desc" }, take: 10 }),
    db.topup.count({ where: { userId: user.id, status: "REVIEW" } }),
  ]);
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">กระเป๋าเงิน</h1>
        <p className="text-sm text-muted">ตรวจสอบยอด เติมเงิน และดูประวัติรายการ</p>
      </header>
      <div className="card">
        <p className="text-sm text-muted">ยอดเงินคงเหลือ</p>
        <p className="mt-2 text-4xl font-bold text-gold">{me.balance.toLocaleString("th-TH")} บาท</p>
      </div>
      <section className="card space-y-2">
        <h2 className="font-bold">ช่องทางเติมเงิน</h2>
        <p className="text-sm leading-6 text-muted">{trueWallet}</p>
        {payment.includes("ยังไม่ระบุ") && <p className="rounded-lg bg-white/5 p-3 text-sm text-muted">
          ขณะนี้เปิดรับเติมเงินผ่าน TrueMoney Wallet เท่านั้น ยังไม่เปิดรับโอนผ่านธนาคาร
        </p>}
      </section>
      <TopupForm rate={await currentRate()} bankEnabled={!payment.includes("ยังไม่ระบุ")} walletEnabled={!trueWallet.includes("ยังไม่ระบุ")} pendingTopups={pendingTopups} />
      {topups.length > 0 && <section className="card space-y-3">
        <h2 className="text-xl font-bold">รายการเติมเงินที่รอตรวจ/ไม่ผ่าน</h2>
        {topups.map((t) => <div key={t.id} className="flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3">
          <span>เติม {t.amount.toLocaleString("th-TH")} บาท</span>
          <span className={t.status === "REVIEW" ? "text-gold" : "text-red-300"}>{t.status === "REVIEW" ? "รอตรวจสอบ" : "ไม่ผ่าน"}</span>
        </div>)}
        <Link href="/dashboard/wallet" className="text-sm text-muted hover:text-gold">อัปเดตสถานะโดยรีเฟรชหน้านี้</Link>
      </section>}
      <section className="card">
        <h2 className="mb-3 text-xl font-bold">ประวัติกระเป๋าเงิน</h2>
        {entries.length === 0 && <p className="text-sm text-muted">ยังไม่มีรายการ ลองเติมเงินหรือสั่งซื้อสินค้าเพื่อเริ่มบันทึกประวัติ</p>}
        {entries.map((e) => (
          <p key={e.id} className="flex justify-between gap-3 border-t border-white/10 py-2">
            <span className="min-w-0">
              <span className="block break-all">{e.note}</span>
              <span className="text-xs text-muted">{e.createdAt.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</span>
            </span>
            <b className={`shrink-0 ${e.amount < 0 ? "text-muted" : "text-green-300"}`}>{e.amount > 0 && "+"}{e.amount.toLocaleString("th-TH")} ฿</b>
          </p>
        ))}
      </section>
    </>
  );
}
