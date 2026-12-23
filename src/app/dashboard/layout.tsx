import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getUser } from "@/lib/session";
import { PortalNav, type PortalNavItem } from "@/components/PortalNav";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const nav: PortalNavItem[] = [["/dashboard", "ภาพรวม"], ["/dashboard/profile", "โปรไฟล์"], ["/dashboard/wallet", "กระเป๋าเงิน"], ["/shop", "ร้านค้า"], ["/dashboard/orders", "คำสั่งซื้อ"], ["/news", "ข่าวสาร"], ["/", "หน้าแรก"]].map(([href, label]) => ({ href, label }));
  if (user.role === "ADMIN") nav.push({ href: "/admin", label: "ไปหลังบ้าน Admin" });
  return (
    <div className="dots min-h-svh md:flex">
      <aside className="border-b border-white/10 bg-surface/95 p-4 md:sticky md:top-0 md:h-svh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:p-6">
        <div className="mb-4 flex items-center justify-between md:mb-8 md:block">
          <Link href="/dashboard" className="font-mono text-lg font-bold">Harperfun<span className="text-gold">_</span></Link>
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-muted">{user.username}</span>
        </div>
        <PortalNav items={nav} />
        <form action={logout} className="mt-2 md:mt-6">
          <button className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-muted transition-colors hover:bg-red-500/10 hover:text-red-300">ออกจากระบบ</button>
        </form>
      </aside>
      <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6 md:p-10">{children}</main>
    </div>
  );
}
