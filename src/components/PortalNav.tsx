"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type PortalNavItem = { href: string; label: string };

export function PortalNav({ items, variant = "player" }: { items: PortalNavItem[]; variant?: "player" | "admin" }) {
  const pathname = usePathname();
  const activeClass = variant === "admin"
    ? "bg-red-500/15 text-red-100 shadow-[inset_2px_0_0_rgb(248_113_113)]"
    : "bg-accent/20 text-white shadow-[inset_2px_0_0_rgb(245_197_66)]";
  const adminIcons: Record<string, string> = {
    "/admin": "⌂",
    "/admin/topups": "↗",
    "/admin/slips": "▣",
    "/admin/promo": "✦",
    "/admin/delivery": "➜",
    "/admin/products": "◇",
    "/admin/news": "▤",
    "/admin/members": "◎",
    "/admin/audit": "≡",
    "/dashboard": "←",
  };

  return (
    <nav aria-label={variant === "admin" ? "เมนูแอดมิน" : "เมนูสมาชิก"}
      className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 md:flex-col md:overflow-visible md:pb-0">
      {items.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`shrink-0 snap-start rounded-xl px-3 py-2.5 text-sm transition-colors ${active ? activeClass : "text-muted hover:bg-white/5 hover:text-ink"} ${variant === "admin" ? "md:w-full" : ""}`}>
            <span className="flex items-center gap-2">
              {variant === "admin"
                ? <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center text-base ${active ? "text-red-200" : "text-muted"}`}>{adminIcons[href] ?? "·"}</span>
                : <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center text-base ${active ? "text-gold" : "text-muted"}`}>{({ "/dashboard": "⌂", "/dashboard/profile": "◎", "/dashboard/wallet": "฿", "/shop": "◇", "/dashboard/orders": "▣", "/news": "▤", "/": "←" } as Record<string, string>)[href] ?? "·"}</span>}
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
