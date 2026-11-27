"use client";

import Link from "next/link";
import { Suspense } from "react";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";

export function AuthRequiredModal({
  open,
  nextPath,
  onClose,
  intent = "cart",
}: {
  open: boolean;
  nextPath: string;
  onClose: () => void;
  intent?: "cart" | "buy";
}) {
  if (!open) return null;

  const loginHref = `/login?next=${encodeURIComponent(nextPath)}`;
  const signupHref = `/signup?next=${encodeURIComponent(nextPath)}`;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-required-title"
        className="relative z-10 w-full max-w-md space-y-5 rounded-[1.5rem] border border-[var(--border-gold)] bg-[var(--panel-bg)] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.35)]"
      >
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--gold)]">Account needed</p>
          <h3
            id="auth-required-title"
            className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]"
          >
            {intent === "buy" ? "Sign in to buy" : "Sign in to add to cart"}
          </h3>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Create a free Zoya account or sign in to continue. You can also use Google or GitHub.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Link
            href={loginHref}
            className="inline-flex items-center justify-center rounded-full bg-[var(--gold)] px-4 py-2.5 text-sm font-medium text-[#1a1408] transition hover:brightness-105"
          >
            Login
          </Link>
          <Link
            href={signupHref}
            className="inline-flex items-center justify-center rounded-full border border-[var(--border-gold)] px-4 py-2.5 text-sm text-[var(--gold-soft)] transition hover:bg-[rgba(198,167,94,0.1)]"
          >
            Sign up
          </Link>
        </div>

        <Suspense fallback={null}>
          <SocialAuthButtons nextPath={nextPath} />
        </Suspense>

        <button
          type="button"
          onClick={onClose}
          className="w-full text-center text-xs uppercase tracking-[0.2em] text-[var(--muted)] hover:text-[var(--gold-soft)]"
        >
          Keep browsing
        </button>
      </div>
    </div>
  );
}
