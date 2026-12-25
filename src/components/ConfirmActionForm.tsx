"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

function ConfirmButton({ label, buttonRef }: { label: string; buttonRef: (button: HTMLButtonElement | null) => void }) {
  const { pending } = useFormStatus();
  return (
    <button ref={buttonRef} type="submit" disabled={pending} className="rounded-full bg-gold px-5 py-2.5 font-bold text-black transition hover:brightness-110 disabled:opacity-50">
      {pending ? "กำลังดำเนินการ..." : label}
    </button>
  );
}

export function ConfirmActionForm({
  action,
  title,
  description,
  trigger,
  confirmLabel,
  children,
}: {
  action: (formData: FormData) => Promise<void>;
  title: string;
  description: string;
  trigger: ReactNode;
  confirmLabel: string;
  children: ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) triggerRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    confirmRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (submitter !== confirmRef.current) {
      event.preventDefault();
      setOpen(true);
      return;
    }
    setOpen(false);
  }

  return (
    <form ref={formRef} action={action} onSubmit={handleSubmit}>
      {children}
      <button ref={triggerRef} type="button" onClick={() => setOpen(true)} className="border-0 bg-transparent p-0 text-left">{trigger}</button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
        >
          <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-description" className="w-full max-w-md space-y-5 rounded-2xl border border-red-300/25 bg-surface p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-red-400/10 text-xl text-red-300">!</span>
              <div className="space-y-2">
                <h2 id="confirm-title" className="text-xl font-bold text-ink">{title}</h2>
                <p id="confirm-description" className="text-sm leading-6 text-muted">{description}</p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-white/5">ยกเลิก</button>
              <ConfirmButton label={confirmLabel} buttonRef={(button) => { confirmRef.current = button; }} />
            </div>
          </section>
        </div>
      )}
    </form>
  );
}