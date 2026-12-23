import Link from "next/link";
import { Shop } from "@/components/Shop";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [products, user] = await Promise.all([
    db.product.findMany({ where: { active: true }, orderBy: { price: "asc" }, select: { id: true, name: true, description: true, price: true, imageMime: true } }),
    getUser(),
  ]);
  const returnHref = user ? "/dashboard" : "/";
  const returnLabel = user ? "กลับแดชบอร์ด" : "กลับหน้าแรก";
  return (
    <main className="dots mx-auto min-h-svh max-w-6xl space-y-6 px-4 py-10 sm:px-6 sm:py-16">
      <Link href={returnHref} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-muted transition hover:border-accent/50 hover:text-gold">
        <span aria-hidden="true">←</span>{returnLabel}
      </Link>
      <header className="space-y-2">
        <p className="text-sm font-bold uppercase tracking-widest text-accent">Harperfun Store</p>
        <h1 className="text-4xl font-bold">ร้านค้า</h1>
        <p className="text-sm text-muted">เลือกสินค้าแล้วตรวจสอบจำนวนและยอดรวมก่อนสร้างคำสั่งซื้อ</p>
      </header>
      <Shop products={products} signedIn={Boolean(user)} />
    </main>
  );
}
