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
      <ActionForm title="เพิ่มสินค้า" button="เพิ่มสินค้า" action={addProduct} fields={[
        { name: "name", label: "ชื่อสินค้า" }, { name: "description", label: "รายละเอียด" }, { name: "price", label: "ราคา (บาท)", type: "number" },
        { name: "command", label: "คำสั่งส่งของ เช่น give {player} diamond 5" },
      ]} />
      {products.map((p) => (
        <form key={p.id} action={toggleProduct} className="card flex justify-between gap-4">
          <span>{p.name} · {p.price} บาท</span><input type="hidden" name="id" value={p.id} />
          <button className="text-gold">{p.active ? "ปิดการขาย" : "เปิดการขาย"}</button>
        </form>
      ))}
    </>
  );
}
