import Link from "next/link";
import { Shop } from "@/components/Shop";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Page() {
  const user = await getUser();
  const [products, member] = await Promise.all([
    db.product.findMany({ where: { active: true }, orderBy: { price: "asc" }, select: { id: true, name: true, description: true, price: true, imageMime: true } }),
    user ? db.user.findUniqueOrThrow({ where: { id: user.id }, select: { balance: true, minecraftName: true, minecraftUuid: true } }) : Promise.resolve(null),
  ]);
  const signedIn = Boolean(user);
  return (
    <main className={`min-h-svh ${signedIn ? "dots bg-[radial-gradient(ellipse_at_80%_0%,rgb(139_92_246/.09),transparent_35%)]" : "dots"}`}>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
        <nav aria-label="เส้นทางนำทาง" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href={signedIn ? "/dashboard" : "/#home"} className="text-muted transition hover:text-gold">{signedIn ? "Player Portal" : "หน้าแรก"}</Link>
            <span aria-hidden="true" className="text-white/25">/</span>
            <span className="font-semibold text-ink">ร้านค้า</span>
          </div>
          {signedIn ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/dashboard/wallet" className="rounded-full border border-gold/25 bg-gold/[.06] px-4 py-2 text-sm font-semibold text-gold transition hover:border-gold/50">
                กระเป๋า {member?.balance.toLocaleString("th-TH") ?? "0"} บาท
              </Link>
              <Link href="/dashboard/orders" className="rounded-full border border-white/10 px-4 py-2 text-sm text-muted transition hover:border-accent/50 hover:text-white">คำสั่งซื้อ</Link>
              <Link href="/dashboard" className="rounded-full border border-white/10 px-4 py-2 text-sm text-muted transition hover:border-accent/50 hover:text-white">แดชบอร์ด</Link>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Link href="/#home" className="rounded-full border border-white/10 px-4 py-2 text-sm text-muted transition hover:border-accent/50 hover:text-white">กลับหน้าแรก</Link>
              <Link href="/login" className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold transition hover:border-accent/50 hover:text-white">เข้าสู่ระบบ</Link>
              <Link href="/register" className="rounded-full bg-gold px-4 py-2 text-sm font-bold text-black transition hover:brightness-110">สมัครสมาชิก</Link>
            </div>
          )}
        </nav>

        <header className={`relative isolate overflow-hidden rounded-3xl border p-6 sm:p-8 ${signedIn ? "border-accent/20 bg-[radial-gradient(ellipse_at_90%_0%,rgb(139_92_246/.18),transparent_48%),linear-gradient(135deg,rgb(255_255_255/.045),rgb(255_255_255/.015))]" : "border-gold/20 bg-[radial-gradient(ellipse_at_90%_0%,rgb(245_197_66/.13),transparent_48%),linear-gradient(135deg,rgb(255_255_255/.045),rgb(255_255_255/.015))]"}`}>
          <div className="relative max-w-3xl">
            <p className={`text-xs font-bold uppercase tracking-[.22em] ${signedIn ? "text-violet-200" : "text-gold"}`}>
              {signedIn ? "PLAYER PORTAL · STORE" : "HARPERFUN · COMMUNITY STORE"}
            </p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{signedIn ? `ร้านค้าสำหรับ ${user?.username}` : "เลือกไอเทมสำหรับการผจญภัย"}</h1>
            <p className="mt-3 max-w-2xl leading-7 text-muted">
              {signedIn
                ? "เลือกสินค้า ตรวจสอบยอดรวม แล้วสร้างคำสั่งซื้อได้จากตะกร้า คุณสามารถติดตามสถานะและชำระเงินจากบัญชีของคุณ"
                : "เลือกชมสินค้าและเพิ่มลงตะกร้าได้ก่อน โดยยังไม่ต้องสมัครสมาชิก เมื่อต้องการสั่งซื้อจึงเข้าสู่ระบบหรือสร้างบัญชี Harperfun"}
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5 text-muted">เลือกสินค้าก่อนสั่งซื้อ</span>
              <span className="rounded-full border border-white/10 bg-black/10 px-3 py-1.5 text-muted">ตรวจสอบยอดรวมได้ทันที</span>
              {signedIn && member?.minecraftUuid && <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[.06] px-3 py-1.5 text-emerald-200">เชื่อม Minecraft: {member.minecraftName}</span>}
              {signedIn && !member?.minecraftUuid && <Link href="/dashboard/profile" className="rounded-full border border-gold/20 bg-gold/[.06] px-3 py-1.5 text-gold hover:border-gold/40">เชื่อม Minecraft ก่อนรับสินค้า</Link>}
            </div>
          </div>
        </header>

        {!signedIn && (
          <aside className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[.08] bg-white/[.025] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold">ยังไม่ต้องล็อกอินเพื่อเลือกสินค้า</p>
              <p className="mt-1 text-sm leading-6 text-muted">เพิ่มสินค้าลงตะกร้าไว้ก่อนได้ ระบบจะขอให้เข้าสู่ระบบตอนสร้างคำสั่งซื้อ</p>
            </div>
            <Link href="/register" className="inline-flex shrink-0 rounded-full border border-accent/40 px-4 py-2 text-sm font-semibold text-violet-200 transition hover:bg-accent/10">เริ่มสมัครสมาชิก →</Link>
          </aside>
        )}

        <Shop products={products} signedIn={signedIn} balance={member?.balance ?? null} />
      </div>
    </main>
  );
}
