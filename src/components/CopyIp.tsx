"use client";
import { useState } from "react";

export function CopyIp({ ip }: { ip: string }) {
  const [label, setLabel] = useState("คัดลอก IP");
  const unavailable = !ip || ip.includes("example.");
  async function copy() {
    if (unavailable) return;
    try {
      await navigator.clipboard.writeText(ip);
      setLabel("คัดลอกแล้ว");
    } catch {
      setLabel("คัดลอกไม่สำเร็จ");
    }
  }
  return (
    <button onClick={copy} disabled={unavailable}
      className="rounded-full bg-gold px-8 py-3 font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-muted">
      <span className="font-mono">{unavailable ? "IP จะประกาศเร็ว ๆ นี้" : ip}</span>
      {!unavailable && <> · <span aria-live="polite">{label}</span></>}
    </button>
  );
}
