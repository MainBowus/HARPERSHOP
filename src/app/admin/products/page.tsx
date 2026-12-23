import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { addProduct, toggleProduct } from "@/lib/shop-actions";

export default async function Products() {
  if ((await getUser())?.role !== "ADMIN") redirect("/dashboard");
  const products = await db.product.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">สินค้าในร้านค้า</h1>
        <p className="text-sm text-muted">เพิ่มสินค้าและคำสั่ง RCON ที่จะใช้ส่งให้ผู้เล่นหลังชำระเงิน</p>
      </header>
      <ActionForm title="เพิ่มสินค้า" button="เพิ่มสินค้า" action={addProduct} fields={[
        { name: "name", label: "ชื่อสินค้า", maxLength: 80 }, { name: "description", label: "รายละเอียด", maxLength: 500 }, { name: "price", label: "ราคา (บาท)", type: "number" },
        { name: "command", label: "คำสั่งส่งของ เช่น give {player} diamond 5", maxLength: 200 },
      ]} />
      {!products.length && <p className="card text-center text-muted">ยังไม่มีสินค้า เพิ่มสินค้าด้านบนเพื่อเริ่มเปิดร้าน</p>}
      {products.map((p) => (
        <form key={p.id} action={toggleProduct} className="card flex justify-between gap-4">
          <span>{p.name} · {p.price} บาท</span><input type="hidden" name="id" value={p.id} />
          <button className="text-gold">{p.active ? "ปิดการขาย" : "เปิดการขาย"}</button>
        </form>
      ))}
    </>
  );
}
