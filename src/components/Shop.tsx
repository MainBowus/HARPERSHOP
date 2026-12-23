"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { placeOrder } from "@/lib/shop-actions";

type P = { id: string; name: string; description: string; price: number; imageMime: string | null };

export function Shop({ products, signedIn }: { products: P[]; signedIn: boolean }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState("");
  const [storageReady, setStorageReady] = useState(false);
  const [pending, start] = useTransition();
  const picked = products.filter((p) => cart[p.id]);
  const total = picked.reduce((s, p) => s + p.price * cart[p.id], 0);
  const quantity = picked.reduce((s, p) => s + cart[p.id], 0);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("harperfun-cart");
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          const validIds = new Set(products.map((p) => p.id));
          const restored: Record<string, number> = {};
          for (const [id, qty] of Object.entries(parsed)) {
            if (validIds.has(id) && typeof qty === "number" && Number.isInteger(qty) && qty >= 1 && qty <= 99)
              restored[id] = qty;
          }
          setCart(restored);
        }
      }
    } catch {
      setMsg("กู้คืนตะกร้าเดิมไม่ได้ เริ่มเลือกสินค้าใหม่ได้เลย");
    } finally {
      setStorageReady(true);
    }
  }, [products]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      if (Object.keys(cart).length) sessionStorage.setItem("harperfun-cart", JSON.stringify(cart));
      else sessionStorage.removeItem("harperfun-cart");
    } catch {
      setMsg("บันทึกตะกร้าในเบราว์เซอร์ไม่ได้ กรุณาอย่าเพิ่งออกจากหน้านี้");
    }
  }, [cart, storageReady]);

  function change(id: string, d: number) {
    const next = { ...cart, [id]: Math.min(99, (cart[id] ?? 0) + d) };
    if (next[id] < 1) delete next[id];
    setCart(next);
    setMsg("");
  }
  const checkout = () => start(async () => {
    const r = await placeOrder(cart);
    if (r.ok) {
      setCart({});
    }
    setMsg(r.ok ?? r.error ?? "");
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="grid content-start gap-4 sm:grid-cols-2">
        {products.length === 0 && <div className="card col-span-full space-y-2 text-center">
          <h2 className="text-xl font-bold">ยังไม่มีสินค้าเปิดขาย</h2>
          <p className="text-sm text-muted">แวะกลับมาใหม่ภายหลัง หรือดูข่าวสารของเซิร์ฟเวอร์</p>
          <Link href="/news" className="inline-flex rounded-full border border-white/15 px-4 py-2 text-sm hover:border-accent">ดูข่าวสาร</Link>
        </div>}
        {products.map((p) => (
          <article key={p.id} className="card flex flex-col gap-3">
            {p.imageMime && <img src={`/api/product/${p.id}/image`} alt={`รูปสินค้า ${p.name}`} className="aspect-[4/3] w-full rounded-xl border border-white/10 object-cover" />}
            <h2 className="text-xl font-bold">{p.name}</h2>
            <p className="grow leading-7 text-muted">{p.description}</p>
            <p className="text-2xl font-bold text-gold">{p.price.toLocaleString("th-TH")} <span className="text-sm font-normal">บาท</span></p>
            <button onClick={() => change(p.id, 1)} disabled={!storageReady || cart[p.id] >= 99}
              className="rounded-full border border-accent/70 py-2.5 font-bold transition hover:bg-accent/15 disabled:cursor-not-allowed disabled:opacity-40">
              {cart[p.id] ? `เพิ่มในตะกร้า (${cart[p.id]})` : "ใส่ตะกร้า"}
            </button>
          </article>
        ))}
      </div>
      <aside className="card h-fit space-y-4 lg:sticky lg:top-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">ตะกร้าสินค้า</h2>
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-muted">{quantity} ชิ้น</span>
        </div>
        {!picked.length ? <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-sm text-muted">
          ตะกร้ายังว่าง เลือกสินค้าที่ต้องการได้เลย
        </p> : <ul className="space-y-3">
          {picked.map((p) => (
            <li key={p.id} className="border-b border-white/10 pb-3">
              <div className="flex justify-between gap-3">
                <span className="font-medium">{p.name}</span>
                <span className="shrink-0 text-sm text-muted">{(p.price * cart[p.id]).toLocaleString("th-TH")} ฿</span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <button type="button" aria-label={`ลดจำนวน ${p.name}`} onClick={() => change(p.id, -1)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 hover:border-accent">−</button>
                <span aria-live="polite" className="min-w-5 text-center">{cart[p.id]}</span>
                <button type="button" aria-label={`เพิ่มจำนวน ${p.name}`} disabled={cart[p.id] >= 99} onClick={() => change(p.id, 1)}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 hover:border-accent disabled:opacity-40">+</button>
              </div>
            </li>
          ))}
        </ul>}
        <div className="flex items-center justify-between border-t border-white/10 pt-3">
          <span className="text-muted">ยอดรวม</span>
          <span className="text-xl font-bold text-gold">{total.toLocaleString("th-TH")} บาท</span>
        </div>
        {signedIn
          ? <button disabled={!total || pending || !storageReady} onClick={checkout}
            className="w-full rounded-full bg-gold py-3 font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">
            {pending ? "กำลังสร้างคำสั่งซื้อ..." : "สร้างคำสั่งซื้อ"}
          </button>
          : <Link href="/login" className={`block rounded-full bg-gold py-3 text-center font-bold text-black transition hover:brightness-110 ${!total || !storageReady ? "pointer-events-none opacity-40" : ""}`}>
            เข้าสู่ระบบเพื่อสั่งซื้อ
          </Link>}
        <p aria-live="polite" className="min-h-5 text-sm text-muted">{!storageReady ? "กำลังกู้คืนตะกร้า..." : msg}</p>
        {signedIn && <Link href="/dashboard/orders" className="block text-center text-sm text-muted hover:text-gold">ดูคำสั่งซื้อของฉัน</Link>}
      </aside>
    </div>
  );
}
