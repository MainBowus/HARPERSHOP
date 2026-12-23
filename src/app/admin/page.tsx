import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

type Row = { amount: number; rate: number; method: string; createdAt: Date; user: { username: string } };
type ActionCard = { title: string; value: string | number; href?: string; description: string };
const sum = (r: Row[]) => r.reduce((s, t) => s + t.amount, 0);

function Report({ title, rows }: { title: string; rows: Row[] }) {
  const people = Object.entries(Object.groupBy(rows, (r) => r.user.username))
    .map(([name, list]) => ({ name, total: sum(list!), count: list!.length }))
    .sort((a, b) => b.total - a.total);
  const credit = rows.reduce((s, t) => s + Math.floor((t.amount * t.rate) / 100), 0);
  return (
    <section className="card overflow-x-auto">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="my-2 text-3xl font-bold text-gold">{sum(rows).toLocaleString()} บาท</p>
      <p className="text-sm text-muted">{rows.length} ครั้ง · {people.length} คน · แจกเครดิต {credit.toLocaleString()}</p>
      <p className="text-sm text-muted">ธนาคาร {sum(rows.filter((r) => r.method === "BANK")).toLocaleString()} · TrueMoney {sum(rows.filter((r) => r.method === "TRUEWALLET")).toLocaleString()}</p>
      {!people.length ? <p className="mt-4 border-t border-white/10 pt-4 text-sm text-muted">ยังไม่มีรายการในช่วงเวลานี้</p> : <table className="mt-4 w-full text-left">
        <thead><tr className="text-muted"><th>ผู้เติม</th><th>ครั้ง</th><th>ยอด (บาท)</th></tr></thead>
        <tbody>{people.map((p) => <tr key={p.name} className="border-t border-white/10"><td className="py-2">{p.name}</td><td>{p.count}</td><td>{p.total.toLocaleString()}</td></tr>)}</tbody>
      </table>}
    </section>
  );
}

export default async function Overview() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const local = new Date(Date.now() + 7 * 3600_000);
  const y = local.getUTCFullYear(), m = local.getUTCMonth();
  const start = (month: number) => new Date(Date.UTC(y, month, 1) - 7 * 3600_000);
  const slipIds = (await db.auditLog.findMany({ where: { action: "PAID" }, select: { target: true } })).map((a) => a.target);
  const [year, members, waitTopup, waitSlip, direct] = await Promise.all([
    db.topup.findMany({ where: { status: "PAID", createdAt: { gte: start(0) } }, select: { amount: true, rate: true, method: true, createdAt: true, user: { select: { username: true } } } }),
    db.user.count(),
    db.topup.count({ where: { status: "REVIEW" } }),
    db.order.count({ where: { status: "REVIEW" } }),
    db.order.aggregate({ where: { id: { in: slipIds }, createdAt: { gte: start(0) } }, _sum: { total: true }, _count: true }),
  ]);
  const cards: ActionCard[] = [
    { title: "สมาชิกทั้งหมด", value: members.toLocaleString("th-TH"), href: "/admin/members", description: "ค้นหาและจัดการบัญชีสมาชิก" },
    { title: "เติมเงินรอตรวจ", value: waitTopup.toLocaleString("th-TH"), href: "/admin/topups", description: "เปิดคิวตรวจและอนุมัติรายการ" },
    { title: "สลิปสินค้ารอตรวจ", value: waitSlip.toLocaleString("th-TH"), href: "/admin/slips", description: "ตรวจสอบคำสั่งซื้อที่รอชำระ" },
    { title: "ซื้อโดยโอนตรงปีนี้", value: `${(direct._sum.total ?? 0).toLocaleString("th-TH")} บาท`, description: `${direct._count} รายการที่ชำระแล้ว` },
  ];
  return (
    <>
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-widest text-red-300">Admin Center</p>
        <h1 className="text-3xl font-bold">สรุปภาพรวม</h1>
        <p className="text-sm text-muted">รายการที่ต้องจัดการจะแสดงที่นี่ เลือกการ์ดเพื่อเปิดคิวงานได้ทันที</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => {
          const content = <>
            <p className="text-sm text-muted">{card.title}</p>
            <p className="mt-2 text-2xl font-bold">{card.value}</p>
            <p className="mt-2 text-sm text-muted">{card.description}</p>
            {card.href && <span className="mt-4 inline-block text-sm text-red-300">เปิดรายการ →</span>}
          </>;
          return card.href
            ? <Link key={card.title} href={card.href} className="card block transition hover:-translate-y-0.5">{content}</Link>
            : <div key={card.title} className="card">{content}</div>;
        })}
      </div>
      <Report title="เติมเงินเดือนนี้" rows={year.filter((t) => t.createdAt >= start(m))} />
      <Report title="เติมเงินปีนี้" rows={year} />
    </>
  );
}
