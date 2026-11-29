'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { baht } from '@/lib/format';
import type { Payment } from '@/lib/types';
import { useAuth } from '@/components/AuthProvider';

const PRESETS = [50, 100, 300, 500, 1000];

export default function TopUp() {
  const { user, loading, refresh } = useAuth();
  const router = useRouter();
  const [amount, setAmount] = useState(100);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user, router]);
  useEffect(() => () => clearInterval(timer.current), []);

  async function create() {
    setBusy(true);
    setError('');
    try {
      const p = await api<Payment>('/payments/promptpay', { method: 'POST', body: { amount_baht: amount } });
      setPayment(p);
      // สถานะจริงมาจาก Gateway ผ่าน Webhook ที่นี่แค่ถามสถานะซ้ำเป็นระยะ
      clearInterval(timer.current);
      timer.current = setInterval(async () => {
        const s = await api<Payment>(`/payments/${p.id}`).catch(() => null);
        if (!s) return;
        setPayment(s);
        if (s.status !== 'pending') {
          clearInterval(timer.current);
          if (s.status === 'paid') refresh();
        }
      }, 3000);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'สร้าง QR ไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  if (!user) return <p className="text-mute">กำลังโหลด…</p>;

  return (
    <div className="panel mx-auto max-w-md space-y-5 p-6">
      <h1 className="font-display text-2xl">เติมเงินด้วย PromptPay</h1>

      {!payment || payment.status === 'expired' || payment.status === 'failed' ? (
        <>
          {payment && <p role="alert" className="text-sm text-red-400">{payment.status === 'expired' ? 'QR หมดอายุแล้ว' : 'การชำระเงินไม่สำเร็จ'} กรุณาสร้างใหม่</p>}
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((v) => (
              <button key={v} onClick={() => setAmount(v)} className={`rounded border px-3 py-1.5 text-sm ${amount === v ? 'border-gold text-gold-soft' : 'border-edge text-mute hover:text-bone'}`}>{v} บาท</button>
            ))}
          </div>
          <div>
            <label htmlFor="amt" className="label">หรือระบุจำนวน (บาท)</label>
            <input id="amt" type="number" min={20} max={50000} className="input" value={amount} onChange={(e) => setAmount(Math.floor(Number(e.target.value)) || 0)} />
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <button onClick={create} disabled={busy || amount < 20} className="btn-gold w-full">{busy ? 'กำลังสร้าง QR…' : `สร้าง QR ${amount} บาท`}</button>
        </>
      ) : payment.status === 'paid' ? (
        <p role="status" className="text-azure-soft">ชำระเงินสำเร็จ เติมเข้า Wallet {baht(payment.amount)} แล้ว</p>
      ) : (
        <div className="space-y-3 text-center">
          {payment.qr_image_url && /* eslint-disable-next-line @next/next/no-img-element */
            <img src={payment.qr_image_url} alt="QR PromptPay" className="mx-auto w-64 rounded bg-white p-2" />}
          <p className="text-xl font-semibold text-gold-soft">{baht(payment.amount)}</p>
          <p className="text-sm text-mute">สแกนด้วยแอปธนาคาร ระบบจะอัปเดตอัตโนมัติเมื่อชำระแล้ว QR หมดอายุภายใน 15 นาที</p>
        </div>
      )}
    </div>
  );
}
