'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { baht, dateTime, ORDER_STATUS } from '@/lib/format';
import type { Order, Paginated, WalletTx } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

const TX_LABEL: Record<string, string> = { deposit: 'เติมเงิน', purchase: 'ซื้อสินค้า', refund: 'คืนเงิน', admin_adjustment: 'ปรับยอดโดยแอดมิน' };

export default function Dashboard() {
  const { user, loading, refresh } = useAuth();
  const router = useRouter();
  const [token, setToken] = useState('');
  const [linkMsg, setLinkMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [txs, setTxs] = useState<WalletTx[]>([]);

  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api<Paginated<Order>>('/shop/orders').then((r) => setOrders(r.data)).catch(() => {});
    api<Paginated<WalletTx>>('/wallet/transactions').then((r) => setTxs(r.data)).catch(() => {});
  }, [user]);

  async function link(e: React.FormEvent) {
    e.preventDefault();
    setLinkMsg(null);
    try {
      await api('/minecraft/link/verify', { method: 'POST', body: { token } });
      await refresh();
      setToken('');
      setLinkMsg({ ok: true, text: 'เชื่อมบัญชี Minecraft สำเร็จ' });
    } catch (err) {
      setLinkMsg({ ok: false, text: err instanceof ApiError ? err.message : 'เชื่อมบัญชีไม่สำเร็จ' });
    }
  }

  if (!user) return <p className="text-mute">กำลังโหลด…</p>;

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">สวัสดี {user.username}</h1>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="panel p-5">
          <h2 className="text-sm text-mute">ยอดเงินใน Wallet</h2>
          <p className="mt-1 text-3xl font-semibold text-gold-soft">{baht(user.balance)}</p>
          <Link href="/dashboard/topup" className="btn-gold mt-4">เติมเงิน</Link>
        </section>

        <section className="panel p-5">
          <h2 className="text-sm text-mute">บัญชี Minecraft</h2>
          {user.minecraft ? (
            <>
              <p className="mt-1 text-2xl font-semibold text-azure-soft">{user.minecraft.username}</p>
              <p className="mt-1 break-all text-xs text-mute">UUID {user.minecraft.uuid}</p>
            </>
          ) : (
            <form onSubmit={link} className="mt-2 space-y-3">
              <p className="text-sm text-mute">เข้าเกมแล้วพิมพ์ <code className="text-gold-soft">/link</code> จะได้รหัสที่ใช้ได้ 5 นาที</p>
              <label htmlFor="token" className="label">รหัสเชื่อมบัญชี</label>
              <input id="token" className="input uppercase tracking-widest" maxLength={12} required value={token} onChange={(e) => setToken(e.target.value)} />
              <button className="btn-arcane">เชื่อมบัญชี</button>
            </form>
          )}
          {linkMsg && <p role="status" className={`mt-3 text-sm ${linkMsg.ok ? 'text-azure-soft' : 'text-red-400'}`}>{linkMsg.text}</p>}
        </section>
      </div>

      <section>
        <h2 className="mb-3 font-display text-xl">ประวัติคำสั่งซื้อ</h2>
        <div className="panel overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">สินค้า</th><th className="th">ราคา</th><th className="th">สถานะ</th><th className="th">วันที่</th></tr></thead>
            <tbody>
              {orders.length === 0 && <tr><td className="td text-mute" colSpan={4}>ยังไม่มีคำสั่งซื้อ <Link href="/shop" className="text-gold-soft underline">ไปที่ร้านค้า</Link></td></tr>}
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-edge">
                  <td className="td">{o.product} ×{o.quantity}</td><td className="td">{baht(o.total_price)}</td>
                  <td className="td">{ORDER_STATUS[o.status] ?? o.status}</td><td className="td">{dateTime(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl">ประวัติธุรกรรม</h2>
        <div className="panel overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">รายการ</th><th className="th">จำนวน</th><th className="th">คงเหลือ</th><th className="th">วันที่</th></tr></thead>
            <tbody>
              {txs.length === 0 && <tr><td className="td text-mute" colSpan={4}>ยังไม่มีธุรกรรม</td></tr>}
              {txs.map((t) => (
                <tr key={t.id} className="border-t border-edge">
                  <td className="td">{TX_LABEL[t.type] ?? t.type}</td>
                  <td className={`td ${t.amount >= 0 ? 'text-azure-soft' : 'text-bone'}`}>{t.amount >= 0 ? '+' : ''}{baht(t.amount)}</td>
                  <td className="td">{baht(t.balance_after)}</td><td className="td">{dateTime(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
