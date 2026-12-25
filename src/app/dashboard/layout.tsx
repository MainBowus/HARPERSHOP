import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getUser } from "@/lib/session";
import { PortalNav, type PortalNavItem } from "@/components/PortalNav";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const nav: PortalNavItem[] = [["/dashboard", "ภาพรวม"], ["/dashboard/profile", "โปรไฟล์"], ["/dashboard/wallet", "กระเป๋าเงิน"], ["/shop", "ร้านค้า"], ["/dashboard/orders", "คำสั่งซื้อ"], ["/news", "ข่าวสาร"], ["/", "หน้าแรก"]].map(([href, label]) => ({ href, label }));
  return (
    <div className="dots min-h-svh md:flex">
      <aside className="border-b border-accent/20 bg-[#0c0b12]/95 p-4 md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:border-t-4 md:border-t-accent md:p-5">
        <div className="mb-4 flex items-center justify-between md:mb-8 md:block">
          <Link href="/dashboard" className="flex items-center gap-3">
            <Image src="/mcserver.jpg" alt="" width={40} height={40} className="size-10 shrink-0 rounded-xl border border-accent/30 object-cover" />
            <span>
              <span className="block font-mono text-sm font-bold tracking-wide">HARPERFUN</span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[.2em] text-gold">Player portal</span>
            </span>
          </Link>
          <span className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-xs text-muted md:hidden">{user.username}</span>
        </div>
        <div className="mb-3 hidden rounded-xl border border-white/[.08] bg-white/[.025] px-3 py-3 md:block">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-muted">บัญชีผู้เล่น</p>
          <p className="mt-1 truncate text-sm font-semibold">{user.username}</p>
          <p className="mt-1 truncate text-xs text-muted">{user.email}</p>
        </div>
        {user.role === "ADMIN" && (
          <Link href="/admin" className="group mb-5 mt-4 flex items-center justify-between rounded-xl border border-gold/45 bg-linear-to-r from-gold/15 via-accent/10 to-red-400/10 px-3.5 py-3 text-ink shadow-[0_8px_24px_rgb(245_197_66/.08)] transition hover:-translate-y-0.5 hover:border-gold/75 hover:shadow-[0_10px_28px_rgb(245_197_66/.16)]">
            <span>
              <span className="block text-[10px] font-bold uppercase text-gold">Admin access</span>
              <span className="mt-1 block text-sm font-bold">เปิดหน้าแอดมิน</span>
            </span>
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg border border-gold/30 bg-gold/10 text-lg text-gold transition group-hover:bg-gold group-hover:text-black">↗</span>
          </Link>
        )}
        <p className="mb-2 hidden px-3 text-[10px] font-bold uppercase tracking-[.2em] text-muted md:block">เมนูผู้เล่น</p>
        <PortalNav items={nav} />
        <form action={logout} className="mt-2 border-t border-white/[.08] pt-2 md:mt-6">
          <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-muted transition-colors hover:bg-red-500/10 hover:text-red-300">
            <span aria-hidden="true" className="mr-2">↪</span>ออกจากระบบ
          </button>
        </form>
      </aside>
      <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="mb-6 flex items-center justify-between border-b border-white/[.06] pb-4">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-muted">บัญชีผู้เล่น · Harperfun</p>
          <Link href="/#home" className="text-xs text-muted transition hover:text-gold">กลับหน้าเซิร์ฟเวอร์ ↗</Link>
        </div>
        <div className="space-y-4 sm:space-y-5">{children}</div>
      </main>
    </div>
  );
}
