"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, UserRound } from "lucide-react";

type AccountMenuProps = {
  isLoggedIn: boolean;
  userName?: string;
};

export function AccountMenu({ isLoggedIn, userName }: AccountMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] px-3 py-1.5 text-[var(--gold-soft)] transition hover:bg-[rgba(198,167,94,0.12)]"
      >
        <UserRound size={15} strokeWidth={1.75} />
        <span className="max-w-[90px] truncate text-[0.7rem] uppercase tracking-[0.14em]">
          {isLoggedIn ? userName?.split(" ")[0] || "Account" : "Login"}
        </span>
        <ChevronDown
          size={14}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--surface)] shadow-[0_20px_50px_rgba(0,0,0,0.25)]"
        >
          {isLoggedIn ? (
            <>
              <div className="border-b border-[var(--border-gold)]/50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                  Signed in
                </p>
                <p className="mt-1 truncate text-sm text-[var(--gold-soft)]">
                  {userName || "Account"}
                </p>
              </div>
              <Link
                href="/account"
                role="menuitem"
                className="block px-4 py-3 text-sm text-[var(--foreground)] transition hover:bg-[rgba(198,167,94,0.1)]"
                onClick={() => setOpen(false)}
              >
                My account
              </Link>
              <Link
                href="/account/orders"
                role="menuitem"
                className="block px-4 py-3 text-sm text-[var(--foreground)] transition hover:bg-[rgba(198,167,94,0.1)]"
                onClick={() => setOpen(false)}
              >
                Orders
              </Link>
              <Link
                href="/wishlist"
                role="menuitem"
                className="block px-4 py-3 text-sm text-[var(--foreground)] transition hover:bg-[rgba(198,167,94,0.1)]"
                onClick={() => setOpen(false)}
              >
                Wishlist
              </Link>
              <Link
                href="/seller-admin/signup"
                role="menuitem"
                className="block px-4 py-3 text-sm text-[var(--foreground)] transition hover:bg-[rgba(198,167,94,0.1)]"
                onClick={() => setOpen(false)}
              >
                Become a Seller
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={loggingOut}
                onClick={logout}
                className="block w-full border-t border-[var(--border-gold)]/50 px-4 py-3 text-left text-sm text-[#d46a6a] transition hover:bg-[rgba(212,106,106,0.08)] disabled:opacity-60"
              >
                {loggingOut ? "Logging out…" : "Log out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                role="menuitem"
                className="block px-4 py-3 text-sm text-[var(--foreground)] transition hover:bg-[rgba(198,167,94,0.1)]"
                onClick={() => setOpen(false)}
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                role="menuitem"
                className="block px-4 py-3 text-sm text-[var(--foreground)] transition hover:bg-[rgba(198,167,94,0.1)]"
                onClick={() => setOpen(false)}
              >
                Create account
              </Link>
              <Link
                href="/seller-admin/signup"
                role="menuitem"
                className="block border-t border-[var(--border-gold)]/50 px-4 py-3 text-sm text-[var(--foreground)] transition hover:bg-[rgba(198,167,94,0.1)]"
                onClick={() => setOpen(false)}
              >
                Become a Seller
              </Link>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
