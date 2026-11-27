"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

export function WishlistLink() {
  return (
    <Link
      href="/wishlist"
      aria-label="Wishlist"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-gold)] text-[var(--gold-soft)] transition hover:bg-[rgba(198,167,94,0.12)]"
    >
      <Heart size={16} strokeWidth={1.75} />
    </Link>
  );
}
