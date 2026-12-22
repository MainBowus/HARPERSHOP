import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { getUser } from "@/lib/session";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");
  const nav = [["/dashboard", "ภาพรวม"], ["/dashboard/profile", "โปรไฟล์"], ["/dashboard/wallet", "กระเป๋าเงิน"], ["/shop", "ร้านค้า"], ["/dashboard/orders", "คำสั่งซื้อ"], ["/news", "ข่าวสาร"], ["/", "หน้าแรก"]];
  if (user.role === "ADMIN") nav.push(["/dashboard/admin", "จัดการข่าว"], ["/dashboard/products", "จัดการสินค้า"], ["/dashboard/slips", "ตรวจสลิป"], ["/dashboard/topups", "ตรวจเติมเงิน"]);
  return (
    <div className="dots min-h-svh md:flex">
      <aside className="border-white/10 bg-surface p-6 md:w-60 md:border-r">
        <p className="mb-6 font-mono text-lg font-bold">Harperfun<span className="text-gold">_</span></p>
        <nav className="flex flex-wrap gap-2 md:flex-col">
          {nav.map(([href, label]) => <Link key={href} href={href} className="rounded-lg px-3 py-2 hover:bg-accent/20">{label}</Link>)}
          <form action={logout}><button className="px-3 py-2 text-muted hover:text-gold">ออกจากระบบ</button></form>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-3xl space-y-6 p-6 md:p-10">{children}</main>
    </div>
  );
}
