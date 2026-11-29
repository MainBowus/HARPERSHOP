'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/auth/register', { method: 'POST', body: form });
      await refresh();
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'สมัครสมาชิกไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel mx-auto max-w-sm space-y-4 p-6">
      <h1 className="font-display text-2xl">สมัครสมาชิก</h1>
      <div>
        <label htmlFor="username" className="label">ชื่อผู้ใช้ (ตัวอักษร ตัวเลข และ _ เท่านั้น)</label>
        <input id="username" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_]+" autoComplete="username" className="input" value={form.username} onChange={set('username')} />
      </div>
      <div>
        <label htmlFor="email" className="label">อีเมล</label>
        <input id="email" type="email" required autoComplete="email" className="input" value={form.email} onChange={set('email')} />
      </div>
      <div>
        <label htmlFor="password" className="label">รหัสผ่าน (อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข)</label>
        <input id="password" type="password" required minLength={8} autoComplete="new-password" className="input" value={form.password} onChange={set('password')} />
      </div>
      <div>
        <label htmlFor="pc" className="label">ยืนยันรหัสผ่าน</label>
        <input id="pc" type="password" required autoComplete="new-password" className="input" value={form.password_confirmation} onChange={set('password_confirmation')} />
      </div>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <button disabled={busy} className="btn-gold w-full">{busy ? 'กำลังสมัคร…' : 'สมัครสมาชิก'}</button>
      <p className="text-sm text-mute">มีบัญชีแล้ว? <Link href="/login" className="text-gold-soft underline">เข้าสู่ระบบ</Link></p>
    </form>
  );
}
