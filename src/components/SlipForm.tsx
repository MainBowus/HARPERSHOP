"use client";
import { useActionState } from "react";
import { uploadSlip } from "@/lib/slip-actions";

export function SlipForm({ id }: { id: string }) {
  const [msg, run, pending] = useActionState(uploadSlip, "");
  return (
    <form action={run} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
      <input type="hidden" name="id" value={id} />
      <label className="min-w-0 flex-1 text-xs text-muted">แนบสลิป JPG/PNG ไม่เกิน 2 MB
        <input type="file" name="slip" accept="image/jpeg,image/png" required aria-label="สลิปโอนเงิน"
          className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-accent/20 file:px-4 file:py-2 file:text-ink" />
      </label>
      <button disabled={pending} className="rounded-full bg-gold px-4 py-2 font-bold text-black disabled:opacity-50">{pending ? "กำลังส่ง..." : "ส่งสลิป"}</button>
      {msg && <span aria-live="polite" role="status" className="w-full">{msg}</span>}
    </form>
  );
}
