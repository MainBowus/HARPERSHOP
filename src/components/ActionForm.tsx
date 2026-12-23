"use client";
import { useActionState } from "react";
import type { Result } from "@/lib/actions";

type Field = { name: string; label: string; type?: string; value?: string; required?: boolean; maxLength?: number; readOnly?: boolean; hint?: string; accept?: string };
const input = "mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-ink transition focus:border-accent focus:outline-none";

export function ActionForm({ title, fields, button, action }: {
  title: string; fields: Field[]; button: string; action: (s: Result, f: FormData) => Promise<Result>;
}) {
  const [s, run, pending] = useActionState(action, {});
  return (
    <form action={run} className="card space-y-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {fields.map((f) => (
        <label key={f.name} className="block text-sm text-muted">{f.label}
          {f.type === "textarea"
            ? <textarea name={f.name} rows={6} defaultValue={f.value} required={f.required ?? true} maxLength={f.maxLength} className={input} />
            : <input name={f.name} type={f.type ?? "text"} defaultValue={f.value} required={f.required ?? true} maxLength={f.maxLength} accept={f.accept} readOnly={f.readOnly}
              aria-readonly={f.readOnly || undefined} className={`${input} ${f.readOnly ? "cursor-not-allowed border-accent/20 bg-white/[.025] text-muted" : ""}`} />}
          {f.hint && <span className="mt-1 block text-xs leading-5 text-muted">{f.hint}</span>}
        </label>
      ))}
      {(s.error || s.ok) && <p aria-live="polite" role={s.error ? "alert" : "status"} className={s.error ? "text-red-400" : "text-green-400"}>{s.error ?? s.ok}</p>}
      <button disabled={pending} className="rounded-full bg-gold px-6 py-2.5 font-bold text-black transition hover:brightness-110 disabled:opacity-50">
        {pending ? "กำลังบันทึก..." : button}
      </button>
    </form>
  );
}
