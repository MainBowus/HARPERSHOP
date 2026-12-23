import { redirect } from "next/navigation";
import Link from "next/link";
import { SlipForm } from "@/components/SlipForm";
import { PayButton } from "@/components/WalletForms";
import { CancelOrderButton } from "@/components/CancelOrderButton";
import { db } from "@/lib/db";
import { payment } from "@/lib/payment";
import { getUser } from "@/lib/session";

export default async function Orders() {
  const user = await getUser();
  if (!user) redirect("/login");
  const orders = await db.order.findMany({ where: { userId: user.id }, include: { items: true }, orderBy: { createdAt: "desc" } });
  const status = {
    PENDING: ["รอชำระเงิน", "text-gold"],
    REVIEW: ["กำลังตรวจสอบสลิป", "text-blue-300"],
    PAID: ["ชำระแล้ว · รอส่งสินค้า", "text-blue-300"],
    REJECTED: ["สลิปไม่ผ่าน · ส่งใหม่ได้", "text-red-300"],
    DELIVERED: ["ส่งสินค้าแล้ว", "text-green-300"],
    DELIVERING: ["กำลังส่งสินค้า", "text-blue-300"],
    FAILED: ["ส่งไม่สำเร็จ · รอลองใหม่", "text-red-300"],
    UNKNOWN: ["ต้องให้แอดมินตรวจสอบ", "text-orange-300"],
    CANCELLED: ["ยกเลิกแล้ว", "text-muted"],
  } as Record<string, [string, string]>;
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">คำสั่งซื้อของฉัน</h1>
        <p className="text-sm text-muted">ตรวจสอบยอด สถานะการชำระ และความคืบหน้าการส่งสินค้า</p>
      </header>
      {orders.length === 0 && <div className="card space-y-3 text-center">
        <h2 className="text-xl font-bold">ยังไม่มีคำสั่งซื้อ</h2>
        <p className="text-sm text-muted">เลือกสินค้าในร้านค้าเพื่อเริ่มต้นได้เลย</p>
        <Link href="/shop" className="inline-flex rounded-full bg-gold px-5 py-2.5 font-bold text-black">ไปที่ร้านค้า</Link>
      </div>}
      {orders.map((o) => (
        <article key={o.id} className="card space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs text-muted">คำสั่งซื้อ · {o.id}</p>
              <p className="mt-1 text-sm text-muted">{o.createdAt.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</p>
            </div>
            <span className={`rounded-full bg-white/5 px-3 py-1.5 text-sm font-bold ${status[o.status]?.[1] ?? "text-muted"}`} role="status">
              {status[o.status]?.[0] ?? "กำลังดำเนินการ"}
            </span>
          </div>
          <ul className="space-y-2 border-y border-white/10 py-3">
            {o.items.map((i) => <li key={i.id} className="flex justify-between gap-3 text-sm">
              <span>{i.name} × {i.qty}</span><span className="shrink-0 text-muted">{(i.price * i.qty).toLocaleString("th-TH")} บาท</span>
            </li>)}
          </ul>
          <p className="text-right text-lg font-bold text-gold">รวม {o.total.toLocaleString("th-TH")} บาท</p>
          {(o.status === "PENDING" || o.status === "REJECTED") && <>
            <div className="space-y-3 border-t border-white/10 pt-4">
              {payment.includes("ยังไม่ระบุ")
                ? <p className="rounded-lg bg-orange-500/10 p-3 text-sm leading-6 text-orange-200">ช่องทางโอนยังไม่พร้อมใช้งาน ติดต่อทีมงานก่อนชำระเงิน คุณยังใช้ยอดในกระเป๋าได้หากมีเงินเพียงพอ</p>
                : <><p className="text-sm leading-6 text-muted">{payment}</p>
                  <p className="text-xs text-muted">ชำระด้วยการโอนแล้วแนบสลิป หรือใช้ยอดในกระเป๋าถ้ามีเงินเพียงพอ</p>
                  <SlipForm id={o.id} /></>}
              <PayButton id={o.id} />
            </div>
            <CancelOrderButton id={o.id} />
          </>}
        </article>
      ))}
    </>
  );
}
