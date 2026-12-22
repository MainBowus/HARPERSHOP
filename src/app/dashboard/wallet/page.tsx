import { redirect } from "next/navigation";
import { TopupForm } from "@/components/WalletForms";
import { db } from "@/lib/db";
import { payment } from "@/lib/payment";
import { currentRate } from "@/lib/promo";
import { trueWallet } from "@/lib/topup-config";
import { getUser } from "@/lib/session";

export default async function Wallet() {
  const user = await getUser();
  if (!user) redirect("/login");
  const [me, entries, topups] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: user.id }, select: { balance: true } }),
    db.walletEntry.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30 }),
    db.topup.findMany({ where: { userId: user.id, status: { not: "PAID" } }, select: { id: true, amount: true, status: true }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return (
    <>
      <div className="card"><p className="text-muted">ยอดเงินคงเหลือ</p><p className="text-4xl font-bold text-gold">{me.balance.toLocaleString()} บาท</p></div>
      <p className="text-sm text-muted">{payment}</p>
      <p className="text-sm text-muted">{trueWallet}</p>
      <TopupForm rate={await currentRate()} />
      {topups.map((t) => <p key={t.id} className="card">เติม {t.amount} บาท · {t.status === "REVIEW" ? "รอตรวจสอบ" : "ไม่ผ่าน"}</p>)}
      <div className="card">
        <h2 className="mb-3 text-xl font-bold">ประวัติ</h2>
        {entries.length === 0 && <p className="text-muted">ยังไม่มีรายการ</p>}
        {entries.map((e) => (
          <p key={e.id} className="flex justify-between gap-3 border-t border-white/10 py-2">
            <span className="break-all">{e.note}</span><b>{e.amount > 0 && "+"}{e.amount}</b>
          </p>
        ))}
      </div>
    </>
  );
}
