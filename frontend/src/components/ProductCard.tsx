import Link from 'next/link';
import { baht, CATEGORY } from '@/lib/format';
import type { Product } from '@/lib/types';

/** การ์ดสินค้าสไตล์ tooltip ไอเทมในเกม: สีกรอบบอกประเภทสินค้า */
export default function ProductCard({ p }: { p: Product }) {
  const c = CATEGORY[p.category];
  const soldOut = p.stock !== null && p.stock <= 0;

  return (
    <Link href={`/shop/${p.id}`} className={`panel group flex flex-col border-l-4 ${c.border} p-4 hover:bg-raised`}>
      <span className={`text-sm ${c.text}`}>{c.label}</span>
      <h3 className="mt-1 font-display text-xl text-bone">{p.name}</h3>
      <p className="mt-2 line-clamp-2 flex-1 text-sm text-mute">{p.description}</p>
      <div className="mt-4 flex items-center justify-between border-t border-edge pt-3">
        <span className="text-lg font-semibold text-gold-soft">{baht(p.price)}</span>
        <span className="text-sm text-mute">{soldOut ? 'สินค้าหมด' : p.stock !== null ? `เหลือ ${p.stock}` : ''}</span>
      </div>
    </Link>
  );
}
