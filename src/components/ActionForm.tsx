"use client";
import { useActionState } from "react";
import type { Result } from "@/lib/actions";

type Field = { name: string; label: string; type?: string; value?: string };
const input = "mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2.5";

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
            ? <textarea name={f.name} rows={6} className={input} />
            : <input name={f.name} type={f.type ?? "text"} defaultValue={f.value} className={input} />}
        </label>
      ))}
      <p aria-live="polite" className={s.error ? "text-red-400" : "text-green-400"}>{s.error ?? s.ok}</p>
      <button disabled={pending} className="rounded-full bg-gold px-6 py-2 font-bold text-black disabled:opacity-50">{button}</button>
    </form>
  );
}
