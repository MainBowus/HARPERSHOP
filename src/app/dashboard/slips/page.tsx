/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { reviewSlip } from "@/lib/slip-actions";

export default async function Slips() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const orders = await db.order.findMany({ where: { status: "REVIEW" }, include: { user: { select: { username: true } } }, orderBy: { createdAt: "asc" } });
  return (
    <>
      <h1 className="text-3xl font-bold">ตรวจสลิป</h1>
      {orders.length === 0 && <p className="text-muted">ไม่มีรายการรอตรวจ</p>}
      {orders.map((o) => (
        <form key={o.id} action={reviewSlip} className="card space-y-3">
          <p>{o.user.username} · <b className="text-gold">{o.total} บาท</b></p>
          <img src={`/api/slip/${o.id}`} alt="สลิปโอนเงิน" className="max-h-96 rounded-lg" />
          <input type="hidden" name="id" value={o.id} />
          <div className="flex gap-3">
            <button name="decision" value="approve" className="rounded-full bg-gold px-5 py-2 font-bold text-black">อนุมัติ</button>
            <button name="decision" value="reject" className="rounded-full border border-red-400 px-5 py-2 text-red-400">ไม่ผ่าน</button>
          </div>
        </form>
      ))}
    </>
  );
}
