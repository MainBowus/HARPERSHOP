"use client";
import { useActionState } from "react";
import { uploadSlip } from "@/lib/slip-actions";

export function SlipForm({ id }: { id: string }) {
  const [msg, run, pending] = useActionState(uploadSlip, "");
  return (
    <form action={run} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
      <input type="hidden" name="id" value={id} />
      <input type="file" name="slip" accept="image/jpeg,image/png" required aria-label="สลิปโอนเงิน" />
      <button disabled={pending} className="rounded-full bg-gold px-4 py-1.5 font-bold text-black">ส่งสลิป</button>
      <span aria-live="polite">{msg}</span>
    </form>
  );
}
