"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { placeOrder } from "@/lib/shop-actions";

type P = { id: string; name: string; description: string; price: number };

export function Shop({ products }: { products: P[] }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const picked = products.filter((p) => cart[p.id]);
  const total = picked.reduce((s, p) => s + p.price * cart[p.id], 0);

  function change(id: string, d: number) {
    const next = { ...cart, [id]: Math.min(99, (cart[id] ?? 0) + d) };
    if (next[id] < 1) delete next[id];
    setCart(next);
    setMsg("");
  }
  const checkout = () => start(async () => {
    const r = await placeOrder(cart);
    if (r.ok) setCart({});
    setMsg(r.ok ?? r.error ?? "");
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="grid content-start gap-4 sm:grid-cols-2">
        {products.length === 0 && <p className="text-muted">ยังไม่มีสินค้า</p>}
        {products.map((p) => (
          <article key={p.id} className="card flex flex-col gap-3">
            <h2 className="text-xl font-bold">{p.name}</h2>
            <p className="grow text-muted">{p.description}</p>
            <p className="text-gold">{p.price} บาท</p>
            <button onClick={() => change(p.id, 1)} className="rounded-full border border-accent py-2">ใส่ตะกร้า</button>
          </article>
        ))}
      </div>
      <aside className="card h-fit space-y-3">
        <h2 className="text-xl font-bold">ตะกร้า</h2>
        {picked.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-2">
            <span>{p.name}</span>
            <span className="flex items-center gap-2">
              <button aria-label="ลดจำนวน" onClick={() => change(p.id, -1)}>−</button>{cart[p.id]}
              <button aria-label="เพิ่มจำนวน" onClick={() => change(p.id, 1)}>+</button>
            </span>
          </div>
        ))}
        <p className="font-bold">รวม {total} บาท</p>
        <button disabled={!total || pending} onClick={checkout} className="w-full rounded-full bg-gold py-2 font-bold text-black disabled:opacity-40">สั่งซื้อ</button>
        <p aria-live="polite" className="text-sm">{msg}</p>
        <Link href="/dashboard/orders" className="block text-sm text-muted hover:text-gold">ดูคำสั่งซื้อของฉัน</Link>
      </aside>
    </div>
  );
}
