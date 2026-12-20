'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface ServerStatus {
  online: number | null;
  max_players: number | null;
  plugin_version: string | null;
  at: string | null;
}

export default function Home() {
  const [status, setStatus] = useState<ServerStatus | null>(null);

  useEffect(() => {
    api<ServerStatus>('/server/status').then(setStatus).catch(() => setStatus(null));
  }, []);

  return (
    <>
      <section className="grid items-center gap-10 py-10 md:grid-cols-2 md:py-16">
        <div>
          <h1 className="font-display text-4xl leading-tight text-bone md:text-6xl">
            ฝ่าดันเจี้ยน<br />สะสมไอเทม<br />สร้างตำนานของคุณ
          </h1>
          <p className="mt-5 max-w-md text-mute">
            เติมเงินด้วย PromptPay แล้วเลือกซื้อ Rank, Coin และไอเทม MMO
            สินค้าจะถูกส่งเข้าตัวละครของคุณในเกมอัตโนมัติ
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-gold">เข้าร้านค้า</Link>
            <Link href="/register" className="btn-ghost">สมัครสมาชิก</Link>
          </div>
        </div>

        {/* tooltip ไอเทมตัวอย่าง: ใช้อธิบายว่าสินค้าในร้านทำงานอย่างไร */}
        <aside aria-label="ตัวอย่างสินค้า" className="panel border-gold p-6 shadow-rune md:ml-auto md:w-full md:max-w-sm">
          <p className="text-sm text-gold-soft">VIP / Rank</p>
          <h2 className="mt-1 font-display text-3xl text-bone">Legend</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex justify-between"><span className="text-mute">ระยะเวลา</span><span>ถาวร</span></li>
            <li className="flex justify-between"><span className="text-mute">การส่งของ</span><span className="text-azure-soft">อัตโนมัติในเกม</span></li>
            <li className="flex justify-between"><span className="text-mute">ชำระเงิน</span><span>Wallet</span></li>
          </ul>
        </aside>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ['1. เชื่อมบัญชี', 'เข้าเกมแล้วพิมพ์ /link จากนั้นนำรหัสมากรอกที่หน้าบัญชีของฉัน เราไม่เก็บรหัสผ่านเกมของคุณ'],
          ['2. เติมเงิน', 'สแกน QR PromptPay เงินเข้า Wallet อัตโนมัติเมื่อชำระสำเร็จ'],
          ['3. ซื้อและรับของ', 'เลือกสินค้าแล้วกดซื้อ ระบบส่งเข้าเกมให้ แม้ตอนนั้นคุณจะออฟไลน์'],
        ].map(([t, d]) => (
          <div key={t} className="panel p-5">
            <h3 className="font-display text-lg text-gold-soft">{t}</h3>
            <p className="mt-2 text-sm text-mute">{d}</p>
          </div>
        ))}
      </section>

      <section className="panel mt-8 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-sm text-mute">สถานะเซิร์ฟเวอร์</p>
          <p className="mt-1 font-display text-xl text-gold-soft">
            {status?.online === null || status?.online === undefined
              ? 'รอข้อมูลจาก Plugin'
              : `${status.online} / ${status.max_players ?? '-'} ออนไลน์`}
          </p>
        </div>
        {status?.plugin_version && <p className="text-sm text-mute">Plugin {status.plugin_version}</p>}
      </section>
    </>
  );
}
