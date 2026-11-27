"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";

export function CartLink() {
  const pathname = usePathname();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/cart", { cache: "no-store" });
        if (!res.ok) {
          if (active) setCount(0);
          return;
        }
        const data = await res.json();
        const items = data.cart?.items || [];
        const total = items.reduce(
          (sum: number, item: { qty?: number }) => sum + Number(item.qty || 0),
          0
        );
        if (active) setCount(total);
      } catch {
        if (active) setCount(0);
      }
    }

    load();
    const onFocus = () => load();
    const onCart = () => load();
    window.addEventListener("focus", onFocus);
    window.addEventListener("zoya:cart-updated", onCart);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("zoya:cart-updated", onCart);
    };
  }, [pathname]);

  return (
    <Link
      href="/cart"
      aria-label={`Cart${count ? `, ${count} items` : ""}`}
      className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-gold)] text-[var(--gold-soft)] transition hover:bg-[rgba(198,167,94,0.12)]"
    >
      <ShoppingBag size={16} strokeWidth={1.75} />
      {count > 0 ? (
        <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--gold)] px-1 text-[0.65rem] font-semibold text-[#1a1408]">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
