"use client";
import { useActionState } from "react";
import { payWithWallet, requestTopup } from "@/lib/wallet-actions";

const gold = "rounded-full bg-gold px-5 py-2 font-bold text-black disabled:opacity-50";
const input = "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-ink focus:border-accent focus:outline-none";

export function TopupForm({ rate, bankEnabled, walletEnabled, pendingTopups }: { rate: number; bankEnabled: boolean; walletEnabled: boolean; pendingTopups: number }) {
  const [msg, run, pending] = useActionState(requestTopup, "");
  const enabled = bankEnabled || walletEnabled;
  const canSubmit = enabled && pendingTopups < 3;
  return (
    <form action={run} className="card space-y-3">
      <h2 className="text-xl font-bold">เติมเงิน</h2>
      <p className="text-sm text-muted">รายการรอตรวจ {pendingTopups}/3</p>
      {rate > 100 && <p className="text-lg font-bold text-gold">โปรตอนนี้ เติมคูณ {rate / 100}</p>}
      {!enabled && <p className="rounded-lg bg-orange-500/10 p-3 text-sm text-orange-200">ยังไม่มีช่องทางเติมเงินที่พร้อมใช้งาน กรุณาติดต่อทีมงาน</p>}
      {pendingTopups >= 3 && <p className="rounded-lg bg-orange-500/10 p-3 text-sm text-orange-200">มีรายการรอตรวจครบ 3 รายการแล้ว กรุณารอผลตรวจสอบก่อนส่งสลิปใหม่</p>}
      <label className="block text-sm text-muted">ช่องทางโอน
        <select name="method" aria-label="ช่องทางชำระเงิน" defaultValue={bankEnabled ? "BANK" : "TRUEWALLET"} disabled={!enabled} className={`${input} mt-1 disabled:opacity-40`}>
        <option value="BANK" disabled={!bankEnabled}>โอนผ่านธนาคาร{!bankEnabled ? " (ยังไม่พร้อม)" : ""}</option>
        <option value="TRUEWALLET" disabled={!walletEnabled}>TrueMoney Wallet{!walletEnabled ? " (ยังไม่พร้อม)" : ""}</option>
        </select>
      </label>
      <label className="block text-sm text-muted">ยอดที่โอน (1–100,000 บาท)
        <input name="amount" type="number" min={1} max={100000} required disabled={!canSubmit} placeholder="เช่น 100" aria-label="ยอดที่โอน" className={`${input} mt-1 disabled:opacity-40`} />
      </label>
      <label className="block text-sm text-muted">แนบสลิป (JPG/PNG ไม่เกิน 2 MB)
        <input name="slip" type="file" accept="image/jpeg,image/png" required disabled={!canSubmit} aria-label="สลิปโอนเงิน" className="mt-2 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-accent/20 file:px-4 file:py-2 file:text-ink disabled:opacity-40" />
      </label>
      <button disabled={pending || !canSubmit} className={gold}>{pending ? "กำลังส่ง..." : "ส่งคำขอเติมเงิน"}</button>
      {msg && <p aria-live="polite" role="status">{msg}</p>}
    </form>
  );
}

export function PayButton({ id }: { id: string }) {
  const [msg, run, pending] = useActionState(payWithWallet, "");
  return (
    <form action={run} className="mt-3 flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <button disabled={pending} className={gold}>{pending ? "กำลังชำระ..." : "จ่ายจากยอดเงิน"}</button>
      {msg && <span aria-live="polite" role="status">{msg}</span>}
    </form>
  );
}
