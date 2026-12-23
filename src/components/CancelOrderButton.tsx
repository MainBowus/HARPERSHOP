"use client";
import { useActionState } from "react";
import { cancelOrder } from "@/lib/shop-actions";
import type { Result } from "@/lib/actions";

export function CancelOrderButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState<Result, FormData>(cancelOrder, {});
  return (
    <form action={action} onSubmit={(event) => {
      if (!window.confirm("ยืนยันยกเลิกคำสั่งซื้อนี้? การยกเลิกไม่สามารถย้อนกลับได้")) event.preventDefault();
    }} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <button type="submit" disabled={pending}
        className="rounded-full border border-red-400/50 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10 disabled:opacity-50">
        {pending ? "กำลังยกเลิก..." : "ยกเลิกคำสั่งซื้อ"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-green-300">{state.ok}</p>}
    </form>
  );
}
