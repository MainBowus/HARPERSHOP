"use client";
import { useState } from "react";

export function CopyIp({ ip }: { ip: string }) {
  const [label, setLabel] = useState("คัดลอก IP");
  async function copy() {
    try {
      await navigator.clipboard.writeText(ip);
      setLabel("คัดลอกแล้ว");
    } catch {
      setLabel("คัดลอกไม่สำเร็จ");
    }
  }
  return (
    <button onClick={copy} className="rounded-full bg-gold px-8 py-3 font-bold text-black">
      <span className="font-mono">{ip}</span> · <span aria-live="polite">{label}</span>
    </button>
  );
}
