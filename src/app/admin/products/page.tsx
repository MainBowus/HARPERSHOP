import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { ProductEditForm } from "@/components/ProductEditForm";
import { ProductImageForm } from "@/components/ProductImageForm";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { addProduct, deleteProduct, toggleProduct, updateProduct } from "@/lib/shop-actions";

export default async function Products() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const products = await db.product.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, description: true, price: true, active: true, command: true, imageMime: true },
  });
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">สินค้าในร้านค้า</h1>
        <p className="text-sm text-muted">เพิ่มสินค้าและคำสั่ง RCON ที่จะใช้ส่งให้ผู้เล่นหลังชำระเงิน</p>
      </header>
      <ActionForm title="เพิ่มสินค้า" button="เพิ่มสินค้า" action={addProduct} fields={[
        { name: "name", label: "ชื่อสินค้า", maxLength: 80 }, { name: "description", label: "รายละเอียด", maxLength: 500 }, { name: "price", label: "ราคา (บาท)", type: "number" },
        { name: "command", label: "คำสั่งส่งของ เช่น give {player} diamond 5", maxLength: 200 },
        { name: "image", label: "รูปสินค้า (JPG, PNG หรือ WebP ไม่เกิน 2 MB)", type: "file", accept: "image/jpeg,image/png,image/webp", hint: "แนะนำภาพแนวนอนหรือสี่เหลี่ยมจัตุรัส" },
      ]} />
      {!products.length && <p className="card text-center text-muted">ยังไม่มีสินค้า เพิ่มสินค้าด้านบนเพื่อเริ่มเปิดร้าน</p>}
      {products.map((p) => (
        <article key={p.id} className="card grid gap-4 sm:grid-cols-[12rem_1fr]">
          {p.imageMime
            ? <img src={`/api/product/${p.id}/image`} alt={`รูปสินค้า ${p.name}`} className="aspect-square w-full rounded-xl border border-white/10 object-cover" />
            : <div className="grid aspect-square place-items-center rounded-xl border border-dashed border-white/15 text-sm text-muted">ยังไม่มีรูปสินค้า</div>}
          <div className="flex min-w-0 flex-col gap-3">
            <div>
              <p className="text-xl font-bold">{p.name} · {p.price.toLocaleString("th-TH")} บาท</p>
              <p className="mt-1 text-sm leading-6 text-muted">{p.description}</p>
              <p className={`mt-2 text-sm ${p.active ? "text-green-300" : "text-muted"}`}>{p.active ? "กำลังเปิดขาย" : "ปิดการขาย"}</p>
            </div>
            <details className="rounded-xl border border-white/10 bg-black/10 p-4">
              <summary className="cursor-pointer font-semibold text-ink">แก้ไขข้อมูลสินค้า</summary>
              <div className="mt-4">
                <ProductEditForm
                  product={{ id: p.id, name: p.name, description: p.description, price: p.price, command: p.command }}
                  action={updateProduct}
                />
              </div>
            </details>
            <ProductImageForm id={p.id} hasImage={Boolean(p.imageMime)} />
            <div className="mt-auto flex flex-wrap gap-3">
              <form action={toggleProduct}>
                <input type="hidden" name="id" value={p.id} />
                <button className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-accent">{p.active ? "ปิดการขาย" : "เปิดการขาย"}</button>
              </form>
              <form action={deleteProduct}>
                <input type="hidden" name="id" value={p.id} />
                <button className="rounded-full border border-red-400/50 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10">ลบสินค้า</button>
              </form>
            </div>
          </div>
        </article>
      ))}
    </>
  );
}
