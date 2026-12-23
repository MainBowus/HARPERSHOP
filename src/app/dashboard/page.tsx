import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export default async function Dashboard() {
  const user = await getUser();
  if (!user) redirect("/login");
  const row = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { minecraftName: true, minecraftUuid: true, createdAt: true, balance: true } });
  return (
    <>
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-widest text-accent">บัญชีผู้เล่น</p>
        <h1 className="text-3xl font-bold">ยินดีต้อนรับ, {user.username}</h1>
        <p className="text-sm text-muted">ทางลัดไปยังส่วนที่ใช้บ่อยและสถานะบัญชีของคุณ</p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/dashboard/wallet" className="card block transition hover:-translate-y-0.5">
          <p className="text-sm text-muted">ยอดเงินในกระเป๋า</p>
          <p className="mt-2 text-3xl font-bold text-gold">{row.balance.toLocaleString("th-TH")} บาท</p>
          <span className="mt-4 inline-block text-sm text-accent">ดูประวัติและเติมเงิน →</span>
        </Link>
        <Link href="/dashboard/orders" className="card block transition hover:-translate-y-0.5">
          <p className="text-sm text-muted">คำสั่งซื้อ</p>
          <p className="mt-2 text-xl font-bold">ติดตามสถานะการชำระและส่งสินค้า</p>
          <span className="mt-4 inline-block text-sm text-accent">ดูคำสั่งซื้อ →</span>
        </Link>
        <Link href="/dashboard/profile" className="card block transition hover:-translate-y-0.5">
          <p className="text-sm text-muted">บัญชี Minecraft</p>
          <p className={`mt-2 text-xl font-bold ${row.minecraftUuid ? "text-green-400" : "text-gold"}`}>
            {row.minecraftUuid ? `เชื่อมแล้ว · ${row.minecraftName}` : "ยังไม่ได้เชื่อมบัญชี"}
          </p>
          <span className="mt-4 inline-block text-sm text-accent">{row.minecraftUuid ? "จัดการโปรไฟล์ →" : "เชื่อมบัญชีเพื่อรับสินค้า →"}</span>
        </Link>
        <section className="card">
          <p className="text-sm text-muted">ข้อมูลบัญชี</p>
          <p className="mt-2 break-all font-medium">{user.email}</p>
          <p className="mt-2 text-sm text-muted">
            สมาชิกตั้งแต่ {row.createdAt.toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "Asia/Bangkok" })}
          </p>
        </section>
      </div>
    </>
  );
}
