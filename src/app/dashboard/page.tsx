/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

const orderStatus: Record<string, [string, string]> = {
  PENDING: ["รอชำระเงิน", "text-gold"],
  REVIEW: ["กำลังตรวจสอบ", "text-sky-300"],
  PAID: ["รอส่งสินค้า", "text-sky-300"],
  DELIVERING: ["กำลังส่งสินค้า", "text-sky-300"],
  DELIVERED: ["ส่งสินค้าแล้ว", "text-emerald-300"],
  REJECTED: ["ต้องส่งสลิปใหม่", "text-red-300"],
  FAILED: ["ส่งไม่สำเร็จ", "text-red-300"],
  UNKNOWN: ["รอตรวจสอบ", "text-orange-300"],
  CANCELLED: ["ยกเลิกแล้ว", "text-muted"],
};

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect("/login");

  const [row, openOrders, latestOrders, latestPosts] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { minecraftName: true, minecraftUuid: true, createdAt: true, balance: true },
    }),
    db.order.count({ where: { userId: user.id, status: { in: ["PENDING", "REVIEW", "PAID", "DELIVERING", "REJECTED", "FAILED", "UNKNOWN"] } } }),
    db.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 4,
      select: { id: true, total: true, status: true, createdAt: true, items: { select: { name: true, qty: true } } },
    }),
    db.post.findMany({ orderBy: { createdAt: "desc" }, take: 2, select: { id: true, title: true, createdAt: true } }),
  ]);
  const connected = Boolean(row.minecraftUuid);
  const stats = [
    { label: "ยอดในกระเป๋า", value: `${row.balance.toLocaleString("th-TH")} บาท`, detail: "ใช้ซื้อสินค้าในร้าน", href: "/dashboard/wallet", tone: "text-gold", icon: "฿" },
    { label: "รายการที่กำลังดำเนินการ", value: openOrders.toLocaleString("th-TH"), detail: "ติดตามชำระเงินและส่งของ", href: "/dashboard/orders", tone: "text-sky-300", icon: "↗" },
    { label: "บัญชี Minecraft", value: connected ? row.minecraftName ?? "เชื่อมแล้ว" : "ยังไม่เชื่อม", detail: connected ? "จัดการบัญชีที่เชื่อมไว้" : "เชื่อมบัญชีก่อนสั่งซื้อไอเทม", href: "/dashboard/profile", tone: connected ? "text-emerald-300" : "text-violet-200", icon: "◇" },
  ];

  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-accent/20 bg-surface">
        <img src="/harperfun-boss.png" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_38%] opacity-40" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(7_7_11/.96)_0%,rgb(7_7_11/.8)_52%,rgb(7_7_11/.3)_100%),linear-gradient(0deg,rgb(7_7_11/.5),transparent)]" />
        <div className="relative flex min-h-64 flex-col justify-between gap-8 p-6 sm:min-h-72 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-bold uppercase tracking-[.18em] text-white/80">
              <span className="h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_rgb(245_197_66/.7)]" />
              Player portal
            </p>
            <span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-white/70">
              สมาชิกตั้งแต่ {row.createdAt.toLocaleDateString("th-TH", { month: "long", year: "numeric", timeZone: "Asia/Bangkok" })}
            </span>
          </div>
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-gold">ยินดีต้อนรับกลับมา</p>
            <h1 className="mt-2 break-words text-3xl font-bold sm:text-4xl">{user.username}</h1>
            <p className="mt-3 max-w-xl leading-7 text-white/75">จัดการบัญชี ติดตามคำสั่งซื้อ และเตรียมตัวออกผจญภัยต่อในโลก Harperfun</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/shop" className="rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-black transition hover:brightness-110">เลือกซื้อสินค้า</Link>
              <Link href="/dashboard/profile" className="rounded-full border border-white/20 bg-black/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-accent">จัดการโปรไฟล์</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="สรุปบัญชีผู้เล่น" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="card group flex min-h-36 flex-col justify-between border-white/[.08] transition hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[.04]">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm text-muted">{stat.label}</p>
              <span aria-hidden="true" className={`grid h-9 w-9 place-items-center rounded-xl bg-white/[.06] text-lg font-bold ${stat.tone}`}>{stat.icon}</span>
            </div>
            <div>
              <p className={`truncate text-xl font-bold ${stat.tone}`}>{stat.value}</p>
              <p className="mt-1 text-xs text-muted">{stat.detail}</p>
            </div>
          </Link>
        ))}
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[1.25fr_.75fr]">
        <section className="card space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-accent">Your activity</p>
              <h2 className="mt-1 text-xl font-bold">คำสั่งซื้อล่าสุด</h2>
            </div>
            <Link href="/dashboard/orders" className="text-sm font-semibold text-gold hover:text-white">ดูทั้งหมด →</Link>
          </div>
          {!latestOrders.length ? (
            <div className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center">
              <p className="font-semibold">ยังไม่มีคำสั่งซื้อ</p>
              <p className="mt-1 text-sm text-muted">เลือกไอเทมที่ชอบ แล้วเริ่มการผจญภัยได้เลย</p>
              <Link href="/shop" className="mt-4 inline-flex rounded-full border border-accent/50 px-4 py-2 text-sm font-semibold hover:bg-accent/10">ไปที่ร้านค้า</Link>
            </div>
          ) : <ul className="space-y-3">
            {latestOrders.map((order) => {
              const [label, tone] = orderStatus[order.status] ?? ["กำลังดำเนินการ", "text-muted"];
              return (
                <li key={order.id} className="rounded-xl border border-white/[.08] bg-black/10 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{order.items.map((item) => `${item.name} × ${item.qty}`).join(", ")}</p>
                      <time dateTime={order.createdAt.toISOString()} className="mt-1 block text-xs text-muted">
                        {order.createdAt.toLocaleDateString("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" })}
                      </time>
                    </div>
                    <span className={`rounded-full bg-white/[.05] px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>
                  </div>
                  <p className="mt-3 text-right font-bold text-gold">{order.total.toLocaleString("th-TH")} บาท</p>
                </li>
              );
            })}
          </ul>}
        </section>

        <aside className="space-y-5">
          <section className="card space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-accent">Community</p>
              <h2 className="mt-1 text-xl font-bold">ข่าวสารล่าสุด</h2>
            </div>
            {!latestPosts.length ? <p className="text-sm text-muted">ยังไม่มีประกาศใหม่</p> : <ul className="space-y-3">
              {latestPosts.map((post) => (
                <li key={post.id} className="border-t border-white/10 pt-3 first:border-0 first:pt-0">
                  <p className="font-semibold leading-6">{post.title}</p>
                  <time dateTime={post.createdAt.toISOString()} className="mt-1 block text-xs text-muted">
                    {post.createdAt.toLocaleDateString("th-TH", { dateStyle: "medium", timeZone: "Asia/Bangkok" })}
                  </time>
                </li>
              ))}
            </ul>}
            <Link href="/news" className="inline-flex text-sm font-semibold text-gold hover:text-white">อ่านข่าวทั้งหมด →</Link>
          </section>
          <section className="rounded-2xl border border-accent/20 bg-[radial-gradient(ellipse_at_100%_0%,rgb(139_92_246/.16),transparent_60%),rgb(255_255_255/.025)] p-5">
            <p className="text-sm font-bold">พร้อมกลับเข้าเกมหรือยัง?</p>
            <p className="mt-1 text-sm leading-6 text-muted">แวะดูประกาศหรือเข้าร่วมชุมชนเพื่อไม่พลาดข่าวจาก Harperfun</p>
            <Link href="/#home" className="mt-4 inline-flex rounded-full border border-white/15 px-4 py-2 text-sm font-semibold transition hover:border-accent hover:text-gold">ไปหน้าเซิร์ฟเวอร์ →</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
