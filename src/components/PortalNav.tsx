"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type PortalNavItem = { href: string; label: string };

export function PortalNav({ items, variant = "player" }: { items: PortalNavItem[]; variant?: "player" | "admin" }) {
  const pathname = usePathname();
  const activeClass = variant === "admin"
    ? "bg-red-500/15 text-red-200"
    : "bg-accent/20 text-white";

  return (
    <nav aria-label={variant === "admin" ? "เมนูแอดมิน" : "เมนูสมาชิก"}
      className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0">
      {items.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`shrink-0 snap-start rounded-xl px-3 py-2.5 text-sm transition-colors ${active ? activeClass : "text-muted hover:bg-white/5 hover:text-ink"}`}>
            <span className="flex items-center gap-2">
              {active && <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${variant === "admin" ? "bg-red-400" : "bg-gold"}`} />}
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
