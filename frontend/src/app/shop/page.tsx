'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { CATEGORY, type Category } from '@/lib/format';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

export default function ShopPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');

  useEffect(() => {
    api<Product[]>('/shop/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  const shown = products?.filter((p) => cat === 'all' || p.category === cat) ?? [];

  return (
    <>
      <h1 className="font-display text-3xl">ร้านค้า</h1>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {(['all', ...Object.keys(CATEGORY)] as const).map((k) => (
          <button key={k} role="tab" aria-selected={cat === k} onClick={() => setCat(k as Category | 'all')}
            className={`rounded border px-4 py-1.5 text-sm ${cat === k ? 'border-gold text-gold-soft' : 'border-edge text-mute hover:text-bone'}`}>
            {k === 'all' ? 'ทั้งหมด' : CATEGORY[k as Category].label}
          </button>
        ))}
      </div>

      {error && <p className="mt-6 text-red-400">{error}</p>}
      {!products && !error && <p className="mt-6 text-mute">กำลังโหลดสินค้า…</p>}
      {products && shown.length === 0 && <p className="mt-6 text-mute">ยังไม่มีสินค้าในหมวดนี้</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </>
  );
}
