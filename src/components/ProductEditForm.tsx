"use client";
import { useActionState } from "react";
import type { Result } from "@/lib/actions";

type ProductData = {
  id: string;
  name: string;
  description: string;
  price: number;
  command: string;
};

const fieldClass = "mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-ink transition focus:border-accent focus:outline-none";

export function ProductEditForm({ product, action }: {
  product: ProductData;
  action: (state: Result, formData: FormData) => Promise<Result>;
}) {
  const [state, run, pending] = useActionState(action, {});

  return (
    <form action={run} className="space-y-4">
      <input type="hidden" name="id" value={product.id} />
      <label className="block text-sm text-muted">
        ชื่อสินค้า
        <input name="name" defaultValue={product.name} required maxLength={80} className={fieldClass} />
      </label>
      <label className="block text-sm text-muted">
        รายละเอียด
        <textarea name="description" defaultValue={product.description} rows={4} maxLength={500} className={fieldClass} />
      </label>
      <label className="block text-sm text-muted">
        ราคา (บาท)
        <input name="price" type="number" defaultValue={product.price} required min={1} max={100000} step={1} className={fieldClass} />
      </label>
      <label className="block text-sm text-muted">
        คำสั่งส่งของ
        <input name="command" defaultValue={product.command} required maxLength={200} className={fieldClass} />
        <span className="mt-1 block text-xs leading-5 text-muted">คำสั่งต้องเป็นรูปแบบที่ระบบอนุญาตและมี {"{player}"} สำหรับระบุผู้เล่น</span>
      </label>
      {(state.error || state.ok) && (
        <p aria-live="polite" role={state.error ? "alert" : "status"} className={state.error ? "text-sm text-red-300" : "text-sm text-green-300"}>
          {state.error ?? state.ok}
        </p>
      )}
      <button disabled={pending} className="rounded-full bg-gold px-6 py-2.5 font-bold text-black transition hover:brightness-110 disabled:opacity-50">
        {pending ? "กำลังบันทึก..." : "บันทึกข้อมูลสินค้า"}
      </button>
    </form>
  );
}
