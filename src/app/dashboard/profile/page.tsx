import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { MinecraftSkin } from "@/components/MinecraftSkin";
import { changePassword, updateProfile } from "@/lib/actions";
import { createLinkCode } from "@/lib/link-actions";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

const orderStatus: Record<string, [string, string]> = {
  PENDING: ["รอชำระเงิน", "text-gold"],
  REVIEW: ["กำลังตรวจสอบ", "text-blue-300"],
  PAID: ["รอส่งสินค้า", "text-blue-300"],
  REJECTED: ["สลิปไม่ผ่าน", "text-red-300"],
  DELIVERED: ["ส่งสินค้าแล้ว", "text-green-300"],
  DELIVERING: ["กำลังส่งสินค้า", "text-blue-300"],
  FAILED: ["ส่งไม่สำเร็จ", "text-red-300"],
  UNKNOWN: ["รอตรวจสอบ", "text-orange-300"],
  CANCELLED: ["ยกเลิกแล้ว", "text-muted"],
};

export default async function Profile() {
  const user = await getUser();
  if (!user) redirect("/login");

  const [row, latestOrders, walletEntries, deliveredOrders] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: user.id },
      select: {
        username: true,
        email: true,
        role: true,
        createdAt: true,
        balance: true,
        minecraftName: true,
        minecraftUuid: true,
        discordId: true,
        discordUsername: true,
        linkCode: true,
        linkExpires: true,
        _count: { select: { orders: true } },
      },
    }),
    db.order.findMany({
      where: { userId: user.id },
      select: { id: true, total: true, status: true, createdAt: true, items: { select: { name: true, qty: true } } },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    db.walletEntry.findMany({
      where: { userId: user.id },
      select: { id: true, amount: true, note: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.order.aggregate({
      where: { userId: user.id, status: "DELIVERED" },
      _count: { _all: true },
      _sum: { total: true },
    }),
  ]);

  const code = row.linkExpires && row.linkExpires > new Date() ? row.linkCode : null;
  const connected = Boolean(row.minecraftUuid);
  const date = (value: Date) => value.toLocaleString("th-TH", { timeZone: "Asia/Bangkok", dateStyle: "medium", timeStyle: "short" });
  const role = row.role === "ADMIN" ? "ผู้ดูแลระบบเว็บ" : "สมาชิกเว็บ";

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-accent">PLAYER PROFILE</p>
        <h1 className="text-3xl font-bold sm:text-4xl">โปรไฟล์ของฉัน</h1>
        <p className="text-sm text-muted">จัดการบัญชีเว็บและดูข้อมูลบัญชี Minecraft ที่เชื่อมไว้</p>
      </header>

      <section className="relative overflow-hidden rounded-3xl border border-accent/20 bg-[radial-gradient(ellipse_at_80%_0%,rgb(139_92_246/.16),transparent_45%),linear-gradient(145deg,rgb(255_255_255/.045),rgb(255_255_255/.015))] p-5 sm:p-7">
        <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(240px,.8fr)]">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">เว็บไอดี</p>
              <h2 className="mt-2 break-all text-3xl font-bold">{row.username}</h2>
              <p className="mt-2 break-all text-sm text-muted">{row.email}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-violet-200">{role}</span>
              <span className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${connected ? "border-green-400/25 bg-green-400/10 text-green-300" : "border-gold/25 bg-gold/10 text-gold"}`}>
                {connected ? "เชื่อม Minecraft แล้ว" : "ยังไม่เชื่อม Minecraft"}
              </span>
            </div>
            <p className="text-sm text-muted">
              สมาชิกตั้งแต่ {row.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}
            </p>
            {connected && row.minecraftUuid && (
              <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                <p className="text-xs text-muted">Minecraft UUID</p>
                <code className="mt-1 block break-all font-mono text-xs text-ink">{row.minecraftUuid}</code>
              </div>
            )}
          </div>

          {connected && row.minecraftUuid ? (
            <div className="mx-auto w-full max-w-sm">
              <MinecraftSkin uuid={row.minecraftUuid} name={row.minecraftName ?? "Minecraft player"} />
              <p className="mt-3 text-center text-lg font-bold">{row.minecraftName ?? "Minecraft player"}</p>
              <p className="text-center text-xs text-muted">ชื่อที่ยืนยันจากบัญชีในเกม</p>
            </div>
          ) : (
            <div className="mx-auto grid min-h-56 w-full max-w-sm place-items-center rounded-2xl border border-dashed border-white/15 bg-black/10 p-6 text-center">
              <div>
                <span aria-hidden="true" className="text-5xl">⛏</span>
                <p className="mt-4 font-bold">เชื่อมบัญชีเพื่อแสดงสกิน</p>
                <p className="mt-2 text-sm leading-6 text-muted">หลังยืนยันการเชื่อมจากในเกม ชื่อและสกิน Minecraft จะแสดงที่นี่</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section aria-label="สรุปข้อมูลบัญชี" className={`grid gap-3 sm:grid-cols-2 ${row.role === "ADMIN" ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
        <div className="card">
          <p className="text-sm text-muted">เครดิตร้านค้าบนเว็บ</p>
          <p className="mt-2 text-2xl font-bold text-gold">{row.balance.toLocaleString("th-TH")} บาท</p>
          <p className="mt-1 text-xs text-muted">ไม่ใช่เงินในเกม Minecraft</p>
        </div>
        <div className="card">
          <p className="text-sm text-muted">คำสั่งซื้อทั้งหมด</p>
          <p className="mt-2 text-2xl font-bold">{row._count.orders.toLocaleString("th-TH")}</p>
          <Link href="/dashboard/orders" className="mt-1 inline-block text-xs text-accent hover:text-gold">ดูคำสั่งซื้อ →</Link>
        </div>
        {row.role === "ADMIN" && <div className="card">
          <p className="text-sm text-muted">ส่งสินค้าแล้ว</p>
          <p className="mt-2 text-2xl font-bold text-green-300">{deliveredOrders._count._all.toLocaleString("th-TH")}</p>
          <p className="mt-1 text-xs text-muted">มูลค่ารวม { (deliveredOrders._sum.total ?? 0).toLocaleString("th-TH") } บาท</p>
        </div>}
        <div className="card">
          <p className="text-sm text-muted">ข้อมูลยศในเกม</p>
          <p className="mt-2 text-lg font-bold">{connected ? "ยังไม่ได้รับข้อมูล" : "รอเชื่อมบัญชี"}</p>
          <p className="mt-1 text-xs text-muted">ต้องเชื่อมระบบปลั๊กอินเซิร์ฟเวอร์</p>
        </div>
      </section>

      {connected && (
        <section className="card space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">GAME DATA</p>
            <h2 className="mt-1 text-xl font-bold">ข้อมูลจากเซิร์ฟเวอร์ Minecraft</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["เงินในเกม", "ยังไม่มีข้อมูล"],
              ["ยศในเกม", "ยังไม่มีข้อมูล"],
              ["เวลาเล่น / สถิติ", "ยังไม่มีข้อมูล"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/10 bg-white/[.025] p-4">
                <p className="text-sm text-muted">{label}</p>
                <p className="mt-2 font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <p className="text-sm leading-6 text-muted">
            ตอนนี้เว็บไซต์ได้รับเฉพาะชื่อและ UUID ตอนเชื่อมบัญชี จึงยังไม่แสดงยอดเงิน ยศ หรือสถิติในเกมเป็นตัวเลข
            ต้องเพิ่มการส่งข้อมูลจากปลั๊กอิน Minecraft ก่อน
          </p>
        </section>
      )}

      <section className="grid gap-4 xl:grid-cols-2">
        <ActionForm title="ตั้งค่าบัญชีเว็บ" button="บันทึกโปรไฟล์" action={updateProfile} fields={[
          { name: "username", label: "ชื่อผู้ใช้เว็บ", value: row.username, maxLength: 16 },
          {
            name: "minecraftName",
            label: connected ? "ชื่อใน Minecraft · ล็อกแล้ว" : "ชื่อใน Minecraft",
            value: row.minecraftName ?? "",
            required: false,
            maxLength: 16,
            readOnly: connected,
            hint: connected ? "ชื่อนี้มาจากบัญชีที่เชื่อมไว้และเปลี่ยนจากหน้าเว็บไม่ได้" : "กรอกชื่อไว้ล่วงหน้า หรือเชื่อมบัญชีจากในเกมเพื่อยืนยันชื่อ",
          },
        ]} />
        <ActionForm title="เปลี่ยนรหัสผ่าน" button="เปลี่ยนรหัสผ่าน" action={changePassword} fields={[
          { name: "current", label: "รหัสผ่านปัจจุบัน", type: "password" },
          { name: "next", label: "รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)", type: "password", maxLength: 72 },
        ]} />
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="card space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">ACCOUNT LINK</p>
              <h2 className="mt-1 text-xl font-bold">เชื่อมบัญชี Minecraft</h2>
            </div>
            {connected && <span className="text-sm font-semibold text-green-300">เชื่อมแล้ว</span>}
          </div>
          {connected ? (
            <p className="text-sm leading-6 text-muted">บัญชีเกมนี้ผูกกับโปรไฟล์เว็บแล้ว ชื่อ Minecraft จะเปลี่ยนตามบัญชีที่ยืนยันจากเซิร์ฟเวอร์เท่านั้น</p>
          ) : (
            <>
              {code && <p className="rounded-xl bg-white/5 p-4 text-sm">พิมพ์คำสั่งนี้ในเกมภายใน 10 นาที:<br /><code className="mt-2 inline-block text-2xl text-gold">/link {code}</code></p>}
              <form action={createLinkCode}>
                <button className="rounded-full border border-accent/60 px-5 py-2.5 hover:bg-accent/10">{code ? "สร้างรหัสใหม่" : "สร้างรหัสเชื่อมบัญชี"}</button>
              </form>
              <p className="text-sm leading-6 text-muted">ต้องติดตั้งปลั๊กอินเชื่อมบัญชีบนเซิร์ฟเวอร์ก่อน จึงจะใช้รหัสนี้ได้</p>
            </>
          )}
        </div>

        <div className="card space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">DISCORD LINK</p>
              <h2 className="mt-1 text-xl font-bold">เชื่อมบัญชี Discord</h2>
            </div>
            {row.discordId && <span className="text-sm font-semibold text-green-300">เชื่อมแล้ว</span>}
          </div>
          {row.discordId ? (
            <p className="text-sm leading-6 text-muted">Discord: <span className="font-semibold text-ink">{row.discordUsername ?? "บัญชีที่เชื่อมไว้"}</span></p>
          ) : (
            <p className="text-sm leading-6 text-muted">เชื่อม Discord เพื่อใช้บัญชีร่วมกับชุมชนและรองรับระบบสิทธิ์ในอนาคต</p>
          )}
          <a href="/api/auth/discord" className="inline-block rounded-full border border-accent/60 px-5 py-2.5 text-sm font-semibold hover:bg-accent/10">
            {row.discordId ? "เชื่อม Discord ใหม่" : "เชื่อม Discord"}
          </a>
        </div>

        <div className="card space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">RECENT ACTIVITY</p>
            <h2 className="mt-1 text-xl font-bold">ประวัติบนเว็บไซต์</h2>
          </div>
          {walletEntries.length === 0 ? (
            <p className="rounded-xl bg-white/[.03] p-4 text-sm text-muted">ยังไม่มีรายการเปลี่ยนแปลงเครดิตเว็บ</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {walletEntries.map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium">{entry.note}</p>
                    <p className="mt-1 text-xs text-muted">{date(entry.createdAt)}</p>
                  </div>
                  <span className={`shrink-0 font-bold ${entry.amount >= 0 ? "text-green-300" : "text-red-300"}`}>
                    {entry.amount > 0 ? "+" : ""}{entry.amount.toLocaleString("th-TH")} บาท
                  </span>
                </li>
              ))}
            </ul>
          )}
          {latestOrders.length > 0 && (
            <div className="border-t border-white/10 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">คำสั่งซื้อล่าสุด</h3>
                <Link href="/dashboard/orders" className="text-xs text-accent hover:text-gold">ดูทั้งหมด →</Link>
              </div>
              <ul className="space-y-3">
                {latestOrders.map((order) => (
                  <li key={order.id} className="flex items-start justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate">{order.items.map((item) => `${item.name} × ${item.qty}`).join(", ") || "คำสั่งซื้อ"}</p>
                      <p className="mt-1 text-xs text-muted">{date(order.createdAt)}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-semibold">{order.total.toLocaleString("th-TH")} บาท</p>
                      <p className={`mt-1 text-xs ${orderStatus[order.status]?.[1] ?? "text-muted"}`}>{orderStatus[order.status]?.[0] ?? "กำลังดำเนินการ"}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
