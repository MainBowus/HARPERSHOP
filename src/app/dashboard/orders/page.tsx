import { redirect } from "next/navigation";
import { SlipForm } from "@/components/SlipForm";
import { PayButton } from "@/components/WalletForms";
import { db } from "@/lib/db";
import { payment } from "@/lib/payment";
import { getUser } from "@/lib/session";

export default async function Orders() {
  const user = await getUser();
  if (!user) redirect("/login");
  const orders = await db.order.findMany({ where: { userId: user.id }, include: { items: true }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1 className="text-3xl font-bold">คำสั่งซื้อของฉัน</h1>
      {orders.length === 0 && <p className="text-muted">ยังไม่มีคำสั่งซื้อ</p>}
      {orders.map((o) => (
        <article key={o.id} className="card">
          <p className="text-sm text-muted">{o.id}</p>
          <ul>{o.items.map((i) => <li key={i.id}>{i.name} × {i.qty}</li>)}</ul>
          <p className="mt-2 font-bold text-gold">{o.total} บาท · {({ PENDING: "รอชำระเงิน", REVIEW: "รอตรวจสลิป", PAID: "ชำระแล้ว รอส่งของ", REJECTED: "สลิปไม่ผ่าน ส่งใหม่ได้", DELIVERED: "ส่งของแล้ว", DELIVERING: "กำลังส่งของ", FAILED: "ส่งไม่สำเร็จ รอลองใหม่", UNKNOWN: "รอแอดมินตรวจสอบ" } as Record<string, string>)[o.status]}</p>
          {(o.status === "PENDING" || o.status === "REJECTED") && <><p className="mt-2 text-sm text-muted">{payment}</p><PayButton id={o.id} /><SlipForm id={o.id} /></>}
        </article>
      ))}
    </>
  );
}
