'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { baht, CATEGORY } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, refresh } = useAuth();
  const [p, setP] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Product>(`/shop/products/${id}`).then(setP).catch(() => setMsg({ ok: false, text: 'ไม่พบสินค้านี้' }));
  }, [id]);

  async function buy() {
    if (!user) return router.push('/login');
    setBusy(true);
    setMsg(null);
    try {
      await api('/shop/orders', { method: 'POST', body: { product_id: Number(id), quantity: qty } });
      await refresh();
      setMsg({ ok: true, text: 'ซื้อสำเร็จ สินค้ากำลังถูกส่งเข้าเกม ดูสถานะได้ที่หน้าบัญชีของฉัน' });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof ApiError ? e.message : 'ซื้อไม่สำเร็จ' });
    } finally {
      setBusy(false);
    }
  }

  if (!p) return <p className="text-mute">{msg?.text ?? 'กำลังโหลด…'}</p>;
  const c = CATEGORY[p.category];
  const total = p.price * qty;

  return (
    <div className={`panel mx-auto max-w-xl border-l-4 ${c.border} p-6`}>
      <p className={`text-sm ${c.text}`}>{c.label}</p>
      <h1 className="mt-1 font-display text-3xl">{p.name}</h1>
      <p className="mt-3 text-mute">{p.description}</p>

      <div className="mt-6 flex items-end justify-between border-t border-edge pt-4">
        <div>
          <label htmlFor="qty" className="label">จำนวน</label>
          <input id="qty" type="number" min={1} max={20} value={qty} className="input w-24"
            onChange={(e) => setQty(Math.min(20, Math.max(1, Number(e.target.value) || 1)))} />
        </div>
        <p className="text-2xl font-semibold text-gold-soft">{baht(total)}</p>
      </div>

      <button onClick={buy} disabled={busy || (p.stock !== null && p.stock < 1)} className="btn-gold mt-5 w-full">
        {busy ? 'กำลังดำเนินการ…' : 'ซื้อด้วย Wallet'}
      </button>

      {user && !user.minecraft && (
        <p className="mt-3 text-sm text-mute">ต้อง <Link className="text-gold-soft underline" href="/dashboard">เชื่อมบัญชี Minecraft</Link> ก่อนซื้อ</p>
      )}
      {user && user.balance < total && (
        <p className="mt-3 text-sm text-mute">ยอด Wallet ไม่พอ <Link className="text-gold-soft underline" href="/dashboard/topup">เติมเงิน</Link></p>
      )}
      {msg && <p role="status" className={`mt-4 text-sm ${msg.ok ? 'text-azure-soft' : 'text-red-400'}`}>{msg.text}</p>}
    </div>
  );
}
