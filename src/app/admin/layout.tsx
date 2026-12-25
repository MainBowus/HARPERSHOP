import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getUser } from "@/lib/session";
import { PortalNav, type PortalNavItem } from "@/components/PortalNav";

const nav: PortalNavItem[] = [["/admin", "สรุปภาพรวม"], ["/admin/topups", "ตรวจเติมเงิน"], ["/admin/slips", "ตรวจสลิปสินค้า"], ["/admin/promo", "โปรโมชั่น"], ["/admin/delivery", "ส่งสินค้า"], ["/admin/products", "สินค้า"], ["/admin/news", "ข่าว"], ["/admin/members", "สมาชิก"], ["/admin/audit", "Audit Log"]].map(([href, label]) => ({ href, label }));

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (user?.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="min-h-svh bg-[radial-gradient(ellipse_at_0%_0%,rgb(239_68_68/.07),transparent_35%)] md:flex">
      <aside className="border-b border-red-500/25 bg-[#0b090d]/95 p-4 md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:border-t-4 md:border-t-red-500 md:p-5">
        <div className="mb-4 flex items-center justify-between md:mb-8 md:block">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src="/mcserver.jpg" alt="" width={40} height={40} className="size-10 shrink-0 rounded-xl border border-red-400/30 object-cover" />
            <span>
              <span className="block font-mono text-sm font-bold tracking-wide">HARPERFUN</span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[.2em] text-red-300">Admin console</span>
            </span>
          </Link>
          <span className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-xs text-muted md:hidden">{user.username}</span>
        </div>
        <div className="mb-3 hidden rounded-xl border border-white/[.08] bg-white/[.025] px-3 py-3 md:block">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-muted">Signed in as</p>
          <p className="mt-1 truncate text-sm font-semibold">{user.username}</p>
        </div>
        <Link href="/dashboard" className="group mb-5 mt-4 flex items-center justify-between rounded-xl border border-gold/45 bg-linear-to-r from-gold/15 via-accent/10 to-red-400/10 px-3.5 py-3 text-ink shadow-[0_8px_24px_rgb(245_197_66/.08)] transition hover:-translate-y-0.5 hover:border-gold/75 hover:shadow-[0_10px_28px_rgb(245_197_66/.16)]">
          <span>
            <span className="block text-[10px] font-bold uppercase text-gold">Player portal</span>
            <span className="mt-1 block text-sm font-bold">เปิดหน้าผู้เล่น</span>
          </span>
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg border border-gold/30 bg-gold/10 text-lg text-gold transition group-hover:bg-gold group-hover:text-black">↗</span>
        </Link>
        <p className="mb-2 hidden px-3 text-[10px] font-bold uppercase tracking-[.2em] text-muted md:block">เมนูจัดการ</p>
        <PortalNav items={nav} variant="admin" />
        <form action={logout} className="mt-2 border-t border-white/[.08] pt-2 md:mt-6">
          <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-muted transition-colors hover:bg-red-500/10 hover:text-red-300">
            <span aria-hidden="true" className="mr-2">↪</span>ออกจากระบบ
          </button>
        </form>
      </aside>
      <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="mb-6 flex flex-col gap-3 border-b border-white/[.06] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-muted">Harperfun control panel</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/#home" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[.035] px-4 py-2.5 text-sm font-semibold text-muted transition hover:border-gold/45 hover:bg-gold/5 hover:text-gold">
              <span aria-hidden="true">↗</span>กลับหน้าแรก
            </Link>
          </div>
        </div>
        <div className="space-y-4 sm:space-y-5">{children}</div>
      </main>
    </div>
  );
}
