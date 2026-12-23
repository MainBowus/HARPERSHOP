"use client";
import { useActionState } from "react";
import type { Result } from "@/lib/actions";

type PostData = { id: string; title: string; body: string; hasImage: boolean };
const fieldClass = "mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-ink transition focus:border-accent focus:outline-none";

export function NewsPostForm({ post, action }: {
  post?: PostData;
  action: (state: Result, formData: FormData) => Promise<Result>;
}) {
  const [state, run, pending] = useActionState(action, {});

  return (
    <form action={run} className="space-y-4">
      {post && <input type="hidden" name="id" value={post.id} />}
      <label className="block text-sm text-muted">
        หัวข้อข่าว
        <input name="title" defaultValue={post?.title} required maxLength={120} className={fieldClass} />
      </label>
      <label className="block text-sm text-muted">
        เนื้อหาข่าว
        <textarea name="body" defaultValue={post?.body} rows={6} required maxLength={5000} className={fieldClass} />
      </label>
      <label className="block text-sm text-muted">
        {post?.hasImage ? "เปลี่ยนรูปประกอบ (ไม่บังคับ)" : "รูปประกอบ (ไม่บังคับ)"}
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-accent/20 file:px-3 file:py-2 file:font-semibold file:text-ink" />
        <span className="mt-1 block text-xs text-muted">รองรับ JPG, PNG หรือ WebP ขนาดไม่เกิน 3 MB</span>
      </label>
      {post?.hasImage && (
        <label className="flex items-center gap-2 text-sm text-muted">
          <input name="removeImage" type="checkbox" className="accent-red-400" />
          ลบรูปปัจจุบัน
        </label>
      )}
      {(state.error || state.ok) && (
        <p aria-live="polite" role={state.error ? "alert" : "status"} className={state.error ? "text-sm text-red-300" : "text-sm text-green-300"}>
          {state.error ?? state.ok}
        </p>
      )}
      <button disabled={pending} className="rounded-full bg-gold px-6 py-2.5 font-bold text-black transition hover:brightness-110 disabled:opacity-50">
        {pending ? "กำลังบันทึก..." : post ? "บันทึกการแก้ไข" : "เผยแพร่ข่าว"}
      </button>
    </form>
  );
}
