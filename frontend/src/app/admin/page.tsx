'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { baht, dateTime } from '@/lib/format';
import type { Paginated } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

interface Overview { users: number; orders: number; deposits_total: number; pending_deliveries: number; failed_deliveries: number }
interface AdminDelivery { id: number; order_id: number; delivery_type: string; status: string; attempts: number; last_error: string | null; created_at: string }
interface AdminUser { id: number; username: string; email: string; role: string; wallet?: { balance: number }; minecraft_account?: { username: string } | null }

export default function Admin() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [ov, setOv] = useState<Overview | null>(null);
  const [deliveries, setDeliveries] = useState<AdminDelivery[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [msg, setMsg] = useState('');

  useEffect(() => { if (!loading && user?.role !== 'admin') router.replace('/'); }, [loading, user, router]);

  const load = useCallback(() => {
    api<Overview>('/admin/overview').then(setOv).catch(() => {});
    api<Paginated<AdminDelivery>>('/admin/deliveries').then((r) => setDeliveries(r.data)).catch(() => {});
    api<Paginated<AdminUser>>('/admin/users').then((r) => setUsers(r.data)).catch(() => {});
  }, []);
  useEffect(() => { if (user?.role === 'admin') load(); }, [user, load]);

  async function retry(id: number) {
    try {
      await api(`/admin/deliveries/${id}/retry`, { method: 'POST' });
      setMsg(`ส่งงาน #${id} กลับเข้าคิวแล้ว`);
      load();
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : 'ทำรายการไม่สำเร็จ');
    }
  }

  if (user?.role !== 'admin') return null;

  const stats: [string, string | number][] = ov ? [
    ['ผู้ใช้ทั้งหมด', ov.users], ['คำสั่งซื้อ', ov.orders], ['ยอดเติมเงินรวม', baht(ov.deposits_total)],
    ['รอส่งของ', ov.pending_deliveries], ['ส่งไม่สำเร็จ', ov.failed_deliveries],
  ] : [];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">จัดการระบบ</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([k, v]) => (
          <div key={k} className="panel p-4"><p className="text-sm text-mute">{k}</p><p className="mt-1 text-xl font-semibold text-gold-soft">{v}</p></div>
        ))}
      </div>
      {msg && <p role="status" className="text-sm text-azure-soft">{msg}</p>}

      <section>
        <h2 className="mb-3 font-display text-xl">การส่งสินค้าล่าสุด</h2>
        <div className="panel overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">#</th><th className="th">ประเภท</th><th className="th">สถานะ</th><th className="th">ครั้งที่</th><th className="th">ข้อผิดพลาด</th><th className="th" /></tr></thead>
            <tbody>
              {deliveries.map((d) => (
                <tr key={d.id} className="border-t border-edge">
                  <td className="td">{d.id}</td><td className="td">{d.delivery_type}</td><td className="td">{d.status}</td>
                  <td className="td">{d.attempts}</td><td className="td text-mute">{d.last_error ?? '-'}</td>
                  <td className="td">{d.status === 'failed' && <button className="btn-ghost py-1" onClick={() => retry(d.id)}>ลองส่งใหม่</button>}</td>
                </tr>
              ))}
              {deliveries.length === 0 && <tr><td className="td text-mute" colSpan={6}>ยังไม่มีรายการ</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl">ผู้ใช้ล่าสุด</h2>
        <div className="panel overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">ชื่อผู้ใช้</th><th className="th">อีเมล</th><th className="th">Minecraft</th><th className="th">ยอดเงิน</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-edge">
                  <td className="td">{u.username}{u.role === 'admin' ? ' (admin)' : ''}</td><td className="td">{u.email}</td>
                  <td className="td">{u.minecraft_account?.username ?? '-'}</td><td className="td">{baht(u.wallet?.balance ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
