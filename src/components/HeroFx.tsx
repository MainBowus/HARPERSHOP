"use client";
import { useEffect, useRef, useState } from "react";

const lines = ["สำรวจโลก MMO ได้อย่างอิสระ", "สร้างตัวละครในแบบของคุณ", "ค้าขายในเศรษฐกิจของผู้เล่น", "พักจากการผจญภัยในโหมด Survival"];

export function Typed() {
  const [s, set] = useState({ i: 0, n: lines[0].length, del: true });
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const full = lines[s.i].length;
    const t = setTimeout(() => {
      if (s.del) set(s.n > 0 ? { ...s, n: s.n - 1 } : { i: (s.i + 1) % lines.length, n: 0, del: false });
      else set(s.n < full ? { ...s, n: s.n + 1 } : { ...s, del: true });
    }, !s.del && s.n === full ? 1800 : 50);
    return () => clearTimeout(t);
  }, [s]);
  return <p className="h-8 text-lg text-gold">{lines[s.i].slice(0, s.n)}|</p>;
}

export function Net() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random() - 0.5, Math.random() - 0.5]);
    let id = 0;
    const draw = () => {
      const w = (c.width = c.clientWidth), h = (c.height = c.clientHeight);
      for (const a of p) {
        a[0] = (a[0] + a[2] * 0.0006 + 1) % 1;
        a[1] = (a[1] + a[3] * 0.0006 + 1) % 1;
        x.fillStyle = "#8b5cf6";
        x.fillRect(a[0] * w - 2, a[1] * h - 2, 4, 4);
        for (const b of p) {
          const d = Math.hypot((a[0] - b[0]) * w, (a[1] - b[1]) * h);
          if (d < 130) {
            x.strokeStyle = `rgba(139,92,246,${(1 - d / 130) * 0.3})`;
            x.beginPath(); x.moveTo(a[0] * w, a[1] * h); x.lineTo(b[0] * w, b[1] * h); x.stroke();
          }
        }
      }
      if (!still) id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
