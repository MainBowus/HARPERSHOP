/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { logout } from "@/lib/auth-actions";

type Me = { username: string; role: string; mc: string | null; balance: number } | null;
const item = "block w-full rounded-lg px-3 py-2 text-left hover:bg-accent/20";

export function UserMenu() {
  const [me, setMe] = useState<Me | undefined>();
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    fetch("/api/me").then((r) => r.json()).then(setMe).catch(() => setMe(null));
  }, []);

  if (me === undefined) return <span className="h-9 w-24" />;
  if (!me)
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link href="/login" className="hover:text-gold">เข้าสู่ระบบ</Link>
        <Link href="/register" className="rounded-full bg-gold px-5 py-2 font-bold text-black">สมัครสมาชิก</Link>
      </div>
    );
  const links = [["/dashboard", "แดชบอร์ด"], ["/dashboard/profile", "โปรไฟล์"], ["/dashboard/orders", "คำสั่งซื้อ"], ["/dashboard/wallet", "กระเป๋าเงิน / เติมเงิน"], ["/shop", "ร้านค้า"], ["/news", "ข่าวสาร"]];
  if (me.role === "ADMIN") links.push(["/dashboard/slips", "ตรวจสลิป"], ["/dashboard/topups", "ตรวจเติมเงิน"]);
  return (
    <details className="relative text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-white/15 py-1 pr-4 pl-1">
        {me.mc && !broken
          ? <img src={`https://mc-heads.net/avatar/${me.mc}/32`} alt="" width={32} height={32} className="rounded-full" onError={() => setBroken(true)} />
          : <span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-bold">{me.username[0].toUpperCase()}</span>}
        {me.username}<span className="text-gold">฿{me.balance.toLocaleString()}</span> ▾
      </summary>
      <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-surface p-2 shadow-xl">
        {links.map(([href, label]) => <Link key={href} href={href} className={item}>{label}</Link>)}
        <form action={logout} onSubmit={() => setMe(null)}><button className={`${item} text-red-400`}>ออกจากระบบ</button></form>
      </div>
    </details>
  );
}
