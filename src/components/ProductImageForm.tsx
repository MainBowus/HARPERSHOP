"use client";
import { useActionState } from "react";
import { updateProductImage } from "@/lib/shop-actions";

export function ProductImageForm({ id, hasImage }: { id: string; hasImage: boolean }) {
  const [state, run, pending] = useActionState(updateProductImage, {});
  return (
    <form action={run} className="space-y-2 border-t border-white/10 pt-3">
      <input type="hidden" name="id" value={id} />
      <label className="block text-xs text-muted">{hasImage ? "เปลี่ยนรูปสินค้า" : "เพิ่มรูปสินค้า"}
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required aria-label="เลือกรูปสินค้า" className="mt-1 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-accent/20 file:px-3 file:py-2 file:text-ink" />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={pending} className="rounded-full border border-white/15 px-4 py-2 text-sm hover:border-accent disabled:opacity-50">
          {pending ? "กำลังอัปโหลด..." : hasImage ? "บันทึกรูปใหม่" : "อัปโหลดรูป"}
        </button>
        {(state.error || state.ok) && <p aria-live="polite" role={state.error ? "alert" : "status"} className={state.error ? "text-sm text-red-300" : "text-sm text-green-300"}>{state.error ?? state.ok}</p>}
      </div>
    </form>
  );
}