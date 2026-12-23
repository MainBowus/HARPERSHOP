import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";

const nav = [["/admin", "สรุปภาพรวม"], ["/admin/topups", "ตรวจเติมเงิน"], ["/admin/slips", "ตรวจสลิปสินค้า"], ["/admin/promo", "โปรโมชั่น"], ["/admin/delivery", "ส่งสินค้า"], ["/admin/products", "สินค้า"], ["/admin/news", "ข่าว"], ["/admin/members", "สมาชิก"], ["/admin/audit", "Audit Log"], ["/dashboard", "ไปหน้าผู้เล่น"]];

export default async function Layout({ children }: { children: React.ReactNode }) {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  return (
    <div className="min-h-svh md:flex">
      <aside className="border-t-4 border-red-500 bg-surface p-6 md:w-60">
        <p className="mb-6 font-mono text-lg font-bold text-red-400">ADMIN หลังบ้าน</p>
        <nav className="flex flex-wrap gap-2 md:flex-col">
          {nav.map(([href, label]) => <Link key={href} href={href} className="rounded-lg px-3 py-2 hover:bg-red-500/20">{label}</Link>)}
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-4xl space-y-6 p-6 md:p-10">{children}</main>
    </div>
  );
}
