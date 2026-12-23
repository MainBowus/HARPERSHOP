/* eslint-disable @next/next/no-img-element */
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
  const admin = await getUser();
  if (admin?.role !== "ADMIN") redirect("/dashboard");
  const local = new Date(Date.now() + 7 * 3600_000);
  const y = local.getUTCFullYear(), m = local.getUTCMonth();
  const start = (month: number) => new Date(Date.UTC(y, month, 1) - 7 * 3600_000);
  const slipIds = (await db.auditLog.findMany({ where: { action: "PAID" }, select: { target: true } })).map((a) => a.target);
  const [year, members, waitTopup, waitSlip, direct, waitDelivery, failedDelivery, products, news] = await Promise.all([
    db.topup.findMany({ where: { status: "PAID", createdAt: { gte: start(0) } }, select: { amount: true, rate: true, method: true, createdAt: true, user: { select: { username: true } } } }),
    db.user.count(),
    db.topup.count({ where: { status: "REVIEW" } }),
    db.order.count({ where: { status: "REVIEW" } }),
    db.order.aggregate({ where: { id: { in: slipIds }, createdAt: { gte: start(0) } }, _sum: { total: true }, _count: true }),
    db.order.count({ where: { status: { in: ["PAID", "DELIVERING", "FAILED", "UNKNOWN"] } } }),
    db.order.count({ where: { status: { in: ["FAILED", "UNKNOWN"] } } }),
    db.product.count({ where: { active: true } }),
    db.post.findMany({ orderBy: { createdAt: "desc" }, take: 3, select: { id: true, title: true, createdAt: true } }),
  ]);
  const cards: ActionCard[] = [
    { title: "เติมเงินรอตรวจ", value: waitTopup.toLocaleString("th-TH"), href: "/admin/topups", description: "ตรวจสลิปและยืนยันเครดิตให้สมาชิก" },
    { title: "คำสั่งซื้อรอตรวจ", value: waitSlip.toLocaleString("th-TH"), href: "/admin/slips", description: "ตรวจยอดก่อนอนุมัติส่งสินค้า" },
    { title: "คิวส่งสินค้า", value: waitDelivery.toLocaleString("th-TH"), href: "/admin/delivery", description: failedDelivery ? `${failedDelivery} รายการต้องตรวจสอบเป็นพิเศษ` : "ติดตามสถานะการส่งสินค้าผ่าน RCON" },
    { title: "สมาชิกทั้งหมด", value: members.toLocaleString("th-TH"), href: "/admin/members", description: "ค้นหาและจัดการบัญชีสมาชิก" },
    { title: "สินค้าที่เปิดขาย", value: products.toLocaleString("th-TH"), href: "/admin/products", description: "จัดการรายการสินค้าในร้าน" },
    { title: "ซื้อโดยโอนตรงปีนี้", value: `${(direct._sum.total ?? 0).toLocaleString("th-TH")} บาท`, description: `${direct._count} รายการที่ชำระแล้ว` },
  ];
  const quickLinks = [
    { href: "/admin/topups", icon: "↗", title: "ตรวจเติมเงิน", detail: `${waitTopup} รายการรอดำเนินการ`, tone: "text-gold" },
    { href: "/admin/slips", icon: "▣", title: "ตรวจคำสั่งซื้อ", detail: `${waitSlip} สลิปรอตรวจ`, tone: "text-violet-300" },
    { href: "/admin/delivery", icon: "➜", title: "ติดตามการส่งของ", detail: `${waitDelivery} รายการในคิว`, tone: "text-sky-300" },
    { href: "/admin/products", icon: "◇", title: "จัดการสินค้า", detail: "เพิ่ม แก้ไข และเปิด/ปิดขาย", tone: "text-emerald-300" },
    { href: "/admin/news", icon: "✦", title: "จัดการข่าวสาร", detail: "เผยแพร่ประกาศและรูปข่าว", tone: "text-pink-300" },
    { href: "/admin/members", icon: "◎", title: "จัดการสมาชิก", detail: "ค้นหาบัญชีและจัดการสิทธิ์", tone: "text-orange-300" },
  ];
  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-white/10 bg-surface">
        <img src="/harperfun-world.png" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-45" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(7_7_11/.96)_0%,rgb(7_7_11/.82)_45%,rgb(7_7_11/.35)_100%),linear-gradient(0deg,rgb(7_7_11/.5),transparent)]" />
        <div className="relative flex min-h-64 flex-col justify-between gap-8 p-6 sm:min-h-72 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-bold uppercase tracking-[.18em] text-white/80">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgb(110_231_183/.8)]" />
              Harperfun · Admin Center
            </p>
            <time className="text-sm text-white/70">{new Date().toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}</time>
          </div>
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-gold">ยินดีต้อนรับ, {admin.username}</p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">จัดการ Harperfun</h1>
            <p className="mt-3 max-w-xl leading-7 text-white/75">ภาพรวมระบบและคิวงานสำคัญของวันนี้ เลือกทางลัดด้านล่างเพื่อจัดการแต่ละส่วนได้ทันที</p>
          </div>
        </div>
      </section>
      <section aria-label="ภาพรวมตัวเลข" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const content = <>
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-muted">{card.title}</p>
              {card.href && <span aria-hidden="true" className="text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold">↗</span>}
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-ink">{card.value}</p>
            <p className="mt-2 text-sm text-muted">{card.description}</p>
          </>;
          return card.href
            ? <Link key={card.title} href={card.href} className="card group block border-white/[.08] transition duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[.04]">{content}</Link>
            : <div key={card.title} className="card border-white/[.08]">{content}</div>;
        })}
      </section>
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Quick actions</p>
            <h2 className="mt-1 text-2xl font-bold">ทางลัดจัดการ</h2>
          </div>
          <p className="text-sm text-muted">ไปยังงานที่ต้องทำบ่อยได้ในคลิกเดียว</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickLinks.map((item) => (
            <Link key={item.href} href={item.href} className="group flex items-center gap-4 rounded-2xl border border-white/[.08] bg-white/[.025] p-4 transition hover:-translate-y-0.5 hover:border-accent/35 hover:bg-white/[.045]">
              <span aria-hidden="true" className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[.06] text-2xl ${item.tone}`}>{item.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{item.title}</span>
                <span className="mt-1 block truncate text-sm text-muted">{item.detail}</span>
              </span>
              <span aria-hidden="true" className="text-muted transition group-hover:translate-x-1 group-hover:text-ink">→</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.4fr_.8fr]">
        <Report title="เติมเงินเดือนนี้" rows={year.filter((t) => t.createdAt >= start(m))} />
        <aside className="card h-fit space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-accent">Newsroom</p>
            <h2 className="mt-1 text-xl font-bold">ข่าวสารล่าสุด</h2>
          </div>
          {!news.length ? <p className="text-sm text-muted">ยังไม่มีประกาศข่าว</p> : <ul className="space-y-3">
            {news.map((post) => (
              <li key={post.id} className="border-t border-white/10 pt-3 first:border-0 first:pt-0">
                <p className="font-semibold leading-6">{post.title}</p>
                <time dateTime={post.createdAt.toISOString()} className="mt-1 block text-xs text-muted">
                  {post.createdAt.toLocaleDateString("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" })}
                </time>
              </li>
            ))}
          </ul>}
          <Link href="/admin/news" className="inline-flex text-sm font-semibold text-gold hover:text-white">จัดการข่าวสาร →</Link>
        </aside>
      </section>
      <Report title="เติมเงินปีนี้" rows={year} />
    </div>
  );
}
