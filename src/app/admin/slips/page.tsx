/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { reviewSlip } from "@/lib/slip-actions";

export default async function Slips() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const orders = await db.order.findMany({ where: { status: "REVIEW" }, include: { items: true, user: { select: { username: true } } }, orderBy: { createdAt: "asc" } });
  return (
    <>
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-widest text-red-300">คิวงาน · {orders.length} รายการ</p>
        <h1 className="text-3xl font-bold">ตรวจสลิปคำสั่งซื้อ</h1>
        <p className="text-sm text-muted">ตรวจยอดโอนและรายการสินค้าให้ตรงก่อนอนุมัติ เมื่ออนุมัติแล้วระบบจะเริ่มส่งสินค้า</p>
      </header>
      {orders.length === 0 && <p className="card text-center text-muted">ไม่มีสลิปรอตรวจในขณะนี้</p>}
      {orders.map((o) => (
        <form key={o.id} action={reviewSlip} className="card space-y-3">
          <p>{o.user.username} · <span className="text-sm text-muted">{o.id}</span></p>
          <ul>{o.items.map((i) => <li key={i.id} className="flex justify-between"><span>{i.name} × {i.qty} (ชิ้นละ {i.price})</span><span>{i.price * i.qty} บาท</span></li>)}</ul>
          <p className="text-2xl font-bold text-gold">ยอดที่ต้องได้รับ {o.total} บาท</p>
          <img src={`/api/slip/${o.id}`} alt={`สลิปคำสั่งซื้อของ ${o.user.username}`} className="max-h-96 rounded-xl border border-white/10 object-contain" />
          <input type="hidden" name="id" value={o.id} />
          <div className="flex gap-3">
            <button name="decision" value="approve" className="rounded-full bg-gold px-5 py-2.5 font-bold text-black">อนุมัติ · เริ่มส่งของ</button>
            <button name="decision" value="reject" className="rounded-full border border-red-400/60 px-5 py-2.5 text-red-300 hover:bg-red-500/10">ไม่ผ่าน</button>
          </div>
        </form>
      ))}
    </>
  );
}
