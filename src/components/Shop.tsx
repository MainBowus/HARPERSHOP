"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { placeOrder } from "@/lib/shop-actions";

type P = { id: string; name: string; description: string; price: number; imageMime: string | null };

export function Shop({ products, signedIn, balance }: { products: P[]; signedIn: boolean; balance: number | null }) {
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
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-label="รายการสินค้า" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-accent">Store inventory</p>
            <h2 className="mt-1 text-xl font-bold">สินค้าในร้าน</h2>
          </div>
          <p className="text-xs text-muted">{products.length.toLocaleString("th-TH")} รายการ</p>
        </div>
        <div className="grid content-start gap-4 sm:grid-cols-2">
        {products.length === 0 && <div className="card col-span-full space-y-2 text-center">
          <h2 className="text-xl font-bold">ยังไม่มีสินค้าเปิดขาย</h2>
          <p className="text-sm text-muted">แวะกลับมาใหม่ภายหลัง หรือดูข่าวสารของเซิร์ฟเวอร์</p>
          <Link href="/news" className="inline-flex rounded-full border border-white/15 px-4 py-2 text-sm hover:border-accent">ดูข่าวสาร</Link>
        </div>}
        {products.map((p) => (
          <article key={p.id} className="card group flex flex-col gap-3 border-white/[.08] transition duration-200 hover:-translate-y-0.5 hover:border-accent/35">
            {p.imageMime
              ? <img src={`/api/product/${p.id}/image`} alt={`รูปสินค้า ${p.name}`} className="aspect-[4/3] w-full rounded-xl border border-white/10 object-cover transition duration-300 group-hover:brightness-110" />
              : <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_35%,rgb(139_92_246/.18),transparent_60%),linear-gradient(145deg,rgb(255_255_255/.04),rgb(0_0_0/.2))]">
                <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl border border-gold/25 bg-gold/[.06] text-2xl text-gold">◇</span>
              </div>}
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-bold">{p.name}</h3>
              {cart[p.id] > 0 && <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-violet-200">ในตะกร้า {cart[p.id]}</span>}
            </div>
            <p className="grow whitespace-pre-wrap leading-7 text-muted">{p.description}</p>
            <p className="text-2xl font-bold text-gold">{p.price.toLocaleString("th-TH")} <span className="text-sm font-normal">บาท</span></p>
            <button onClick={() => change(p.id, 1)} disabled={!storageReady || cart[p.id] >= 99}
              className="rounded-full border border-accent/60 py-2.5 font-bold transition hover:bg-accent/15 disabled:cursor-not-allowed disabled:opacity-40">
              {cart[p.id] ? `เพิ่มในตะกร้า (${cart[p.id]})` : "ใส่ตะกร้า"}
            </button>
          </article>
        ))}
        </div>
      </section>
      <aside className="space-y-4 lg:sticky lg:top-6">
        {signedIn ? (
          <div className="rounded-2xl border border-gold/20 bg-[radial-gradient(ellipse_at_100%_0%,rgb(245_197_66/.11),transparent_65%),rgb(255_255_255/.025)] p-4">
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-muted">Player wallet</p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <span className="text-sm text-muted">ยอดคงเหลือ</span>
              <span className="text-xl font-bold text-gold">{(balance ?? 0).toLocaleString("th-TH")} บาท</span>
            </div>
            <Link href="/dashboard/wallet" className="mt-3 inline-flex text-xs font-semibold text-gold hover:text-white">จัดการกระเป๋าเงิน →</Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-accent/20 bg-[radial-gradient(ellipse_at_100%_0%,rgb(139_92_246/.13),transparent_65%),rgb(255_255_255/.025)] p-4">
            <p className="font-bold">เลือกชมได้โดยไม่ต้องล็อกอิน</p>
            <p className="mt-1 text-sm leading-6 text-muted">ตะกร้าจะอยู่ในเบราว์เซอร์นี้ เมื่อพร้อมสั่งซื้อค่อยเข้าสู่ระบบ</p>
            <Link href="/register" className="mt-3 inline-flex text-xs font-semibold text-violet-200 hover:text-white">สมัครสมาชิก Harperfun →</Link>
          </div>
        )}
        <div className="card h-fit space-y-4 border-white/[.08]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold">ตะกร้าสินค้า</h2>
          <span className="rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1 text-xs text-muted">{quantity} ชิ้น</span>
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
        {signedIn && total > 0 && balance !== null && (
          <p className={`rounded-lg px-3 py-2 text-xs leading-5 ${balance >= total ? "bg-emerald-400/[.06] text-emerald-200" : "bg-white/[.04] text-muted"}`}>
            {balance >= total
              ? "ยอดกระเป๋าเพียงพอสำหรับคำสั่งซื้อนี้ หรือเลือกชำระผ่านช่องทางอื่นได้"
              : "ยอดกระเป๋ายังไม่พอ คุณยังเลือกชำระผ่านช่องทางอื่นได้"}
          </p>
        )}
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
        {!signedIn && total > 0 && <p className="text-center text-xs leading-5 text-muted">เข้าสู่ระบบเมื่อพร้อมสร้างคำสั่งซื้อ ตะกร้าของคุณจะยังอยู่ในเบราว์เซอร์นี้</p>}
        </div>
      </aside>
    </div>
  );
}
