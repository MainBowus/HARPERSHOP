'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from './AuthProvider';
import { baht } from '@/lib/format';

export default function Nav() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/shop', label: 'ร้านค้า' },
    { href: '/news', label: 'ข่าวสาร' },
    ...(user ? [{ href: '/dashboard', label: 'บัญชีของฉัน' }] : []),
    ...(user?.role === 'admin' ? [{ href: '/admin', label: 'จัดการระบบ' }] : []),
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-edge bg-ink/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-display text-xl tracking-wide text-gold">HARPERFUN</Link>

        <button className="btn-ghost md:hidden" aria-expanded={open} aria-label="เมนู" onClick={() => setOpen(!open)}>เมนู</button>

        <nav className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-1 border-b border-edge bg-ink p-4 md:static md:flex md:flex-row md:items-center md:gap-5 md:border-0 md:bg-transparent md:p-0`}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-1 text-mute hover:text-gold-soft">{l.label}</Link>
          ))}
          {loading ? null : user ? (
            <>
              <Link href="/dashboard/topup" className="rounded border border-edge px-3 py-1 text-sm text-gold-soft hover:border-gold">{baht(user.balance)}</Link>
              <button onClick={logout} className="py-1 text-left text-mute hover:text-bone">ออกจากระบบ</button>
            </>
          ) : (
            <>
              <Link href="/login" className="py-1 text-mute hover:text-bone">เข้าสู่ระบบ</Link>
              <Link href="/register" className="btn-gold">สมัครสมาชิก</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
