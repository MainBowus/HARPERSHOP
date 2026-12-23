import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { deliveryAction } from "@/lib/delivery-actions";
import { getUser } from "@/lib/session";

export default async function Delivery() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const orders = await db.order.findMany({
    where: { status: { in: ["PAID", "DELIVERING", "FAILED", "UNKNOWN", "DELIVERED"] } },
    include: { items: true, steps: { orderBy: { seq: "asc" } }, user: { select: { username: true, minecraftName: true } } },
    orderBy: { createdAt: "desc" }, take: 50,
  });
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">การส่งสินค้า</h1>
        <p className="text-sm text-muted">ติดตามผล RCON และจัดการรายการที่ต้องตรวจสอบด้วยตนเอง แสดงสูงสุด 50 รายการล่าสุด</p>
      </header>
      {orders.length === 0 && <p className="card text-center text-muted">ยังไม่มีรายการชำระเงินที่ต้องส่งสินค้า</p>}
      {orders.map((o) => (
        <form key={o.id} action={deliveryAction} className="card space-y-2">
          <p><b>{o.user.username}</b> (ในเกม: {o.user.minecraftName ?? "ยังไม่ระบุ"}) · <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${o.status === "DELIVERED" ? "bg-green-500/10 text-green-300" : o.status === "FAILED" || o.status === "UNKNOWN" ? "bg-red-500/10 text-red-300" : "bg-gold/10 text-gold"}`}>{o.status}</span></p>
          <p className="text-sm text-muted">{o.id} · {o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
          {o.steps.map((s) => <p key={s.seq} className="break-all text-sm">{s.status}: <code>{s.command}</code> {s.response}</p>)}
          {o.deliveredBy && <p className="text-sm text-muted">ส่งโดย {o.deliveredBy} {o.deliveredAt?.toLocaleString("th-TH", { timeZone: "Asia/Bangkok" })}</p>}
          <input type="hidden" name="id" value={o.id} />
          <div className="flex gap-3">
            {(o.status === "PAID" || o.status === "FAILED") && <button name="do" value="send" className="rounded-full bg-gold px-5 py-2.5 font-bold text-black">ลองส่งผ่าน RCON</button>}
            {["PAID", "FAILED", "UNKNOWN"].includes(o.status) && <button name="do" value="manual" className="rounded-full border border-accent/60 px-5 py-2.5 hover:bg-accent/10">ยืนยันว่าแจกเองแล้ว</button>}
          </div>
        </form>
      ))}
    </>
  );
}
