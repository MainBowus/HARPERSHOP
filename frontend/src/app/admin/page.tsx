'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { baht, dateTime } from '@/lib/format';
import type { Paginated } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

type Tab = 'overview' | 'users' | 'products' | 'orders' | 'payments' | 'deliveries' | 'logs';

interface Overview { users: number; orders: number; deposits_total: number; pending_deliveries: number; failed_deliveries: number }
interface AdminUser { id: number; username: string; email: string; role: string; wallet?: { balance: number }; minecraft_account?: { username: string } | null }
interface Product { id: number; name: string; description: string | null; price: number; category: string; stock: number | null; delivery_type: string; delivery_config: Record<string, unknown>; is_active: boolean }
interface Order { id: number; status: string; quantity: number; total_price: number; created_at: string; product?: { name: string }; user?: { username: string } }
interface Payment { id: number; amount: number; status: string; gateway_reference: string | null; created_at: string; user?: { username: string } }
interface Delivery { id: number; status: string; delivery_type: string; attempts: number; last_error: string | null }
interface Log { id: number; action: string; data: Record<string, unknown> | null; created_at: string; admin?: { username: string } }

const TABS: [Tab, string][] = [['overview', 'ภาพรวม'], ['users', 'ผู้ใช้'], ['products', 'สินค้า'], ['orders', 'คำสั่งซื้อ'], ['payments', 'การเติมเงิน'], ['deliveries', 'ส่งสินค้า'], ['logs', 'ประวัติ']];

export default function Admin() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [ov, setOv] = useState<Overview | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [walletUser, setWalletUser] = useState('');
  const [walletAmount, setWalletAmount] = useState('');
  const [walletReason, setWalletReason] = useState('');
  const [serverName, setServerName] = useState('');
  const [serverSecret, setServerSecret] = useState('');
  const [productForm, setProductForm] = useState({
    name: '', description: '', price: '100', category: 'coin', stock: '',
    delivery_type: 'coin', delivery_config: '{"currency":"coin","amount":100}', is_active: true,
  });

  useEffect(() => { if (!loading && user?.role !== 'admin') router.replace('/'); }, [loading, user, router]);

  const load = useCallback(async () => {
    try {
      const [ovR, userR, productR, orderR, paymentR, deliveryR, logR] = await Promise.all([
        api<Overview>('/admin/overview'), api<Paginated<AdminUser>>('/admin/users'),
        api<Product[]>('/admin/products'), api<Paginated<Order>>('/admin/orders'),
        api<Paginated<Payment>>('/admin/payments'), api<Paginated<Delivery>>('/admin/deliveries'),
        api<Paginated<Log>>('/admin/logs'),
      ]);
      setOv(ovR); setUsers(userR.data); setProducts(productR); setOrders(orderR.data);
      setPayments(paymentR.data); setDeliveries(deliveryR.data); setLogs(logR.data);
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : 'โหลดข้อมูลไม่สำเร็จ');
    }
  }, []);

  useEffect(() => { if (user?.role === 'admin') load(); }, [user, load]);

  async function action(fn: () => Promise<unknown>, success: string) {
    setBusy(true); setMsg('');
    try { await fn(); setMsg(success); await load(); }
    catch (e) { setMsg(e instanceof ApiError ? e.message : 'ทำรายการไม่สำเร็จ'); }
    finally { setBusy(false); }
  }

  async function adjustWallet(e: React.FormEvent) {
    e.preventDefault();
    await action(() => api(`/admin/users/${walletUser}/wallet`, {
      method: 'POST',
      body: { amount_satang: Number(walletAmount), reason: walletReason },
    }), 'ปรับยอดผู้ใช้สำเร็จ');
  }

  async function createServerKey(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg('');
    try {
      const key = await api<{ key_id: string; secret: string }>('/admin/server-keys', { method: 'POST', body: { name: serverName } });
      setServerSecret(`${key.key_id}\n${key.secret}`);
      setMsg('สร้าง key สำเร็จ เก็บ secret ตอนนี้เท่านั้น');
      await load();
    } catch (e) { setMsg(e instanceof ApiError ? e.message : 'สร้าง key ไม่สำเร็จ'); }
    finally { setBusy(false); }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    let deliveryConfig: Record<string, unknown>;
    try { deliveryConfig = JSON.parse(productForm.delivery_config); }
    catch { setMsg('delivery_config ต้องเป็น JSON'); return; }
    await action(() => api('/admin/products', {
      method: 'POST',
      body: {
        name: productForm.name, description: productForm.description || null,
        price: Number(productForm.price), category: productForm.category,
        stock: productForm.stock === '' ? null : Number(productForm.stock),
        delivery_type: productForm.delivery_type, delivery_config: deliveryConfig,
        is_active: productForm.is_active,
      },
    }), 'เพิ่มสินค้าสำเร็จ');
  }

  if (user?.role !== 'admin') return null;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">จัดการระบบ</h1>
      <div className="flex flex-wrap gap-2">
        {TABS.map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`rounded border px-3 py-1.5 text-sm ${tab === key ? 'border-gold text-gold-soft' : 'border-edge text-mute'}`}>{label}</button>
        ))}
      </div>
      {msg && <p role="status" className="text-sm text-azure-soft">{msg}</p>}

      {tab === 'overview' && ov && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {[['ผู้ใช้', ov.users], ['คำสั่งซื้อ', ov.orders], ['ยอดเติม', baht(ov.deposits_total)], ['รอส่ง', ov.pending_deliveries], ['ส่งไม่สำเร็จ', ov.failed_deliveries]].map(([k, v]) =>
            <div key={String(k)} className="panel p-4"><p className="text-sm text-mute">{k}</p><p className="mt-1 text-xl text-gold-soft">{v}</p></div>)}
        </div>
      )}

      {tab === 'users' && (
        <section className="space-y-4">
          <form onSubmit={adjustWallet} className="panel grid gap-3 p-4 md:grid-cols-4">
            <input className="input" placeholder="User ID" value={walletUser} onChange={(e) => setWalletUser(e.target.value)} required />
            <input className="input" type="number" placeholder="จำนวนสตางค์ (+/-)" value={walletAmount} onChange={(e) => setWalletAmount(e.target.value)} required />
            <input className="input" placeholder="เหตุผล" value={walletReason} onChange={(e) => setWalletReason(e.target.value)} required />
            <button disabled={busy} className="btn-gold">ปรับยอด</button>
          </form>
          <div className="panel overflow-x-auto"><table className="w-full"><thead><tr><th className="th">ผู้ใช้</th><th className="th">Minecraft</th><th className="th">ยอดเงิน</th></tr></thead><tbody>
            {users.map((u) => <tr key={u.id} className="border-t border-edge"><td className="td">#{u.id} {u.username}</td><td className="td">{u.minecraft_account?.username ?? '-'}</td><td className="td">{baht(u.wallet?.balance ?? 0)}</td></tr>)}
          </tbody></table></div>
        </section>
      )}

      {tab === 'products' && (
        <section className="space-y-4">
          <form onSubmit={saveProduct} className="panel grid gap-3 p-4 md:grid-cols-3">
            <input className="input" placeholder="ชื่อสินค้า" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
            <input className="input" type="number" min="1" placeholder="ราคา (สตางค์)" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
            <select className="input" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}><option value="rank">Rank</option><option value="coin">Coin</option><option value="mmoitems">MMOItems</option><option value="cosmetic">Cosmetic</option></select>
            <select className="input" value={productForm.delivery_type} onChange={(e) => setProductForm({ ...productForm, delivery_type: e.target.value })}><option value="luckperms_rank">LuckPerms Rank</option><option value="coin">Coin</option><option value="mmoitems">MMOItems</option></select>
            <input className="input" type="number" min="0" placeholder="สต็อก (ว่าง=ไม่จำกัด)" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} />
            <label className="label"><input type="checkbox" checked={productForm.is_active} onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked })} /> เปิดขาย</label>
            <textarea className="input md:col-span-2" placeholder="คำอธิบาย" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
            <textarea className="input" placeholder='{"currency":"coin","amount":100}' value={productForm.delivery_config} onChange={(e) => setProductForm({ ...productForm, delivery_config: e.target.value })} />
            <button disabled={busy} className="btn-gold md:col-span-3">เพิ่มสินค้า</button>
          </form>
          <div className="panel overflow-x-auto"><table className="w-full"><thead><tr><th className="th">สินค้า</th><th className="th">ราคา</th><th className="th">สต็อก</th><th className="th">สถานะ</th></tr></thead><tbody>
            {products.map((p) => <tr key={p.id} className="border-t border-edge"><td className="td">{p.name}</td><td className="td">{baht(p.price)}</td><td className="td">{p.stock ?? 'ไม่จำกัด'}</td><td className="td">{p.is_active ? 'เปิดขาย' : 'ปิด'}</td></tr>)}
          </tbody></table></div>
        </section>
      )}

      {tab === 'orders' && <div className="panel overflow-x-auto"><table className="w-full"><thead><tr><th className="th">#</th><th className="th">ผู้ใช้</th><th className="th">สินค้า</th><th className="th">ยอด</th><th className="th">สถานะ</th><th className="th" /></tr></thead><tbody>
        {orders.map((o) => <tr key={o.id} className="border-t border-edge"><td className="td">{o.id}</td><td className="td">{o.user?.username}</td><td className="td">{o.product?.name} x{o.quantity}</td><td className="td">{baht(o.total_price)}</td><td className="td">{o.status}</td><td className="td">{o.status === 'delivery_failed' && <button disabled={busy} className="btn-ghost py-1" onClick={() => action(() => api(`/admin/orders/${o.id}/refund`, { method: 'POST' }), 'คืนเงินสำเร็จ')}>คืนเงิน</button>}</td></tr>)}
      </tbody></table></div>}

      {tab === 'payments' && <div className="panel overflow-x-auto"><table className="w-full"><thead><tr><th className="th">#</th><th className="th">ผู้ใช้</th><th className="th">ยอด</th><th className="th">สถานะ</th><th className="th">Reference</th></tr></thead><tbody>
        {payments.map((p) => <tr key={p.id} className="border-t border-edge"><td className="td">{p.id}</td><td className="td">{p.user?.username}</td><td className="td">{baht(p.amount)}</td><td className="td">{p.status}</td><td className="td break-all text-xs">{p.gateway_reference ?? '-'}</td></tr>)}
      </tbody></table></div>}

      {tab === 'deliveries' && (
        <section className="space-y-4">
          <form onSubmit={createServerKey} className="panel grid gap-3 p-4 md:grid-cols-[1fr_auto]">
            <input className="input" placeholder="ชื่อ Server" value={serverName} onChange={(e) => setServerName(e.target.value)} required />
            <button disabled={busy} className="btn-gold">สร้าง Server Key</button>
            {serverSecret && <textarea readOnly className="input md:col-span-2" value={serverSecret} />}
          </form>
          <div className="panel overflow-x-auto"><table className="w-full"><thead><tr><th className="th">#</th><th className="th">ประเภท</th><th className="th">สถานะ</th><th className="th">ครั้ง</th><th className="th" /></tr></thead><tbody>
            {deliveries.map((d) => <tr key={d.id} className="border-t border-edge"><td className="td">{d.id}</td><td className="td">{d.delivery_type}</td><td className="td">{d.status}</td><td className="td">{d.attempts}</td><td className="td">{d.status === 'failed' && <button disabled={busy} className="btn-ghost py-1" onClick={() => action(() => api(`/admin/deliveries/${d.id}/retry`, { method: 'POST' }), 'ส่งกลับเข้าคิวแล้ว')}>ลองใหม่</button>}</td></tr>)}
          </tbody></table></div>
        </section>
      )}

      {tab === 'logs' && <div className="panel overflow-x-auto"><table className="w-full"><thead><tr><th className="th">เวลา</th><th className="th">ผู้ดำเนินการ</th><th className="th">Action</th><th className="th">ข้อมูล</th></tr></thead><tbody>
        {logs.map((l) => <tr key={l.id} className="border-t border-edge"><td className="td">{dateTime(l.created_at)}</td><td className="td">{l.admin?.username ?? '-'}</td><td className="td">{l.action}</td><td className="td break-all text-xs">{JSON.stringify(l.data)}</td></tr>)}
      </tbody></table></div>}
    </div>
  );
}
