import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { AccountMenu } from "@/components/store/AccountMenu";
import { CartLink } from "@/components/store/CartLink";
import { WishlistLink } from "@/components/store/WishlistLink";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { getSession } from "@/lib/auth";

export async function StoreHeader() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-gold)]/60 bg-[var(--header-bg)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 md:px-8">
        <Link href="/">
          <Logo size="sm" />
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)] sm:gap-3">
          <Link
            href="/shop"
            className="mr-1 rounded-full px-3 py-1.5 hover:text-[var(--gold-soft)]"
          >
            Shop
          </Link>
          <WishlistLink />
          <CartLink />
          <AccountMenu
            isLoggedIn={Boolean(session)}
            userName={session?.name}
          />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
