"use client";
import { deletePost } from "@/lib/actions";

export function DeleteNewsForm({ id, title }: { id: string; title: string }) {
  return (
    <form action={deletePost} onSubmit={(event) => {
      if (!window.confirm(`ลบข่าว "${title}" ใช่หรือไม่?`)) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <button className="rounded-full border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-300 transition hover:border-red-300 hover:bg-red-400/10">
        ลบข่าว
      </button>
    </form>
  );
}
