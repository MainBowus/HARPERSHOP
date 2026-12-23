import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getUser } from "@/lib/session";
import { PortalNav, type PortalNavItem } from "@/components/PortalNav";

const nav: PortalNavItem[] = [["/admin", "สรุปภาพรวม"], ["/admin/topups", "ตรวจเติมเงิน"], ["/admin/slips", "ตรวจสลิปสินค้า"], ["/admin/promo", "โปรโมชั่น"], ["/admin/delivery", "ส่งสินค้า"], ["/admin/products", "สินค้า"], ["/admin/news", "ข่าว"], ["/admin/members", "สมาชิก"], ["/admin/audit", "Audit Log"], ["/dashboard", "ไปหน้าผู้เล่น"]].map(([href, label]) => ({ href, label }));

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (user?.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="min-h-svh md:flex">
      <aside className="border-b-2 border-red-500 bg-surface/95 p-4 md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:border-t-4 md:p-6">
        <div className="mb-4 flex items-center justify-between md:mb-8 md:block">
          <Link href="/admin" className="font-mono text-lg font-bold text-red-300">ADMIN <span className="text-muted">/</span> Harperfun</Link>
          <span className="text-xs text-muted md:hidden">{user.username}</span>
        </div>
        <PortalNav items={nav} variant="admin" />
        <form action={logout} className="mt-2 md:mt-6">
          <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-muted transition-colors hover:bg-red-500/10 hover:text-red-300">ออกจากระบบ</button>
        </form>
      </aside>
      <main className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 md:p-10">{children}</main>
    </div>
  );
}
