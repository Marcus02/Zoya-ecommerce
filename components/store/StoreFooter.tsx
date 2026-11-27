import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border-gold)]/50 bg-black/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-3 md:px-8">
        <div>
          <p className="font-[family-name:var(--font-display)] text-2xl tracking-[0.2em] text-[var(--gold-soft)]">
            ZOYA
          </p>
          <p className="mt-3 max-w-xs text-sm text-[var(--muted)]">
            Premium black & gold marketplace for curated modern luxury.
          </p>
        </div>
        <div className="space-y-2 text-sm text-[var(--muted)]">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--gold)]">Explore</p>
          <Link href="/shop" className="block hover:text-[var(--gold-soft)]">
            Shop
          </Link>
          <Link href="/cart" className="block hover:text-[var(--gold-soft)]">
            Cart
          </Link>
          <Link href="/account" className="block hover:text-[var(--gold-soft)]">
            Account
          </Link>
        </div>
        <div className="space-y-2 text-sm text-[var(--muted)]">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--gold)]">Policies</p>
          <Link href="/policies/shipping" className="block hover:text-[var(--gold-soft)]">
            Shipping
          </Link>
          <Link href="/policies/returns" className="block hover:text-[var(--gold-soft)]">
            Returns
          </Link>
          <Link href="/policies/privacy" className="block hover:text-[var(--gold-soft)]">
            Privacy
          </Link>
          <Link href="/policies/terms" className="block hover:text-[var(--gold-soft)]">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
