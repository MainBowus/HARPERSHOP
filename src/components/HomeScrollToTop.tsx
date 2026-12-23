"use client";
import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

export function HomeScrollToTop() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (pathname !== "/" || window.location.hash) return;

    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => window.scrollTo(0, 0));
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [pathname]);

  return null;
}
