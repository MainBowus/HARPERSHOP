"use client";
import { useActionState } from "react";
import { payWithWallet, requestTopup } from "@/lib/wallet-actions";

const gold = "rounded-full bg-gold px-5 py-2 font-bold text-black disabled:opacity-50";

export function TopupForm({ rate }: { rate: number }) {
  const [msg, run, pending] = useActionState(requestTopup, "");
  return (
    <form action={run} className="card space-y-3">
      <h2 className="text-xl font-bold">เติมเงิน</h2>
      {rate > 100 && <p className="text-lg font-bold text-gold">โปรตอนนี้ เติมคูณ {rate / 100}</p>}
      <select name="method" aria-label="ช่องทางชำระเงิน" className="w-full rounded-lg bg-surface px-4 py-2">
        <option value="BANK">โอนผ่านธนาคาร</option>
        <option value="TRUEWALLET">TrueMoney Wallet</option>
      </select>
      <input name="amount" type="number" min={1} max={100000} required placeholder="ยอดที่โอน (บาท)" aria-label="ยอดที่โอน" className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2" />
      <input name="slip" type="file" accept="image/jpeg,image/png" required aria-label="สลิปโอนเงิน" />
      <button disabled={pending} className={gold}>ส่งสลิปเติมเงิน</button>
      <p aria-live="polite">{msg}</p>
    </form>
  );
}

export function PayButton({ id }: { id: string }) {
  const [msg, run, pending] = useActionState(payWithWallet, "");
  return (
    <form action={run} className="mt-3 flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <button disabled={pending} className={gold}>จ่ายจากยอดเงิน</button>
      <span aria-live="polite">{msg}</span>
    </form>
  );
}
