import Link from "next/link";
import { Shop } from "@/components/Shop";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Page() {
  const products = await db.product.findMany({ where: { active: true }, orderBy: { price: "asc" }, select: { id: true, name: true, description: true, price: true } });
  return (
    <main className="dots mx-auto min-h-svh max-w-5xl space-y-6 px-4 py-16">
      <Link href="/" className="text-muted hover:text-gold">กลับหน้าแรก</Link>
      <h1 className="text-4xl font-bold">ร้านค้า</h1>
      <Shop products={products} />
    </main>
  );
}
