"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import type { UserRole } from "@/models/User";
import { safeNextPath } from "@/lib/safe-next";

type Mode = "login" | "signup";

type AuthFormProps = {
  mode: Mode;
  role: UserRole;
  redirectHint?: string;
  alternateHref?: string;
  alternateLabel?: string;
  showStoreName?: boolean;
  showPhone?: boolean;
  submitLabel: string;
};

export function AuthForm({
  mode,
  role,
  redirectHint,
  alternateHref,
  alternateLabel,
  showStoreName = false,
  showPhone = false,
  submitLabel,
}: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"), "");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const alternateWithNext = (() => {
    if (!alternateHref) return undefined;
    if (!nextPath) return alternateHref;
    const url = new URL(alternateHref, "http://local");
    url.searchParams.set("next", nextPath);
    return `${url.pathname}${url.search}`;
  })();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      password: String(form.get("password") || ""),
      phone: String(form.get("phone") || ""),
      storeName: String(form.get("storeName") || ""),
      role,
      expectedRole: role,
    };

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? {
                email: payload.email,
                password: payload.password,
                expectedRole: payload.expectedRole,
              }
            : payload
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      if (data.message) setInfo(data.message);
      const destination =
        (role === "user" && nextPath) ||
        data.redirectTo ||
        redirectHint ||
        (role === "user" ? "/" : undefined) ||
        "/";
      router.push(destination);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="auth-form space-y-4">
      {mode === "signup" ? (
        <label className="auth-field">
          <span>Full name</span>
          <input name="name" required autoComplete="name" placeholder="Ayan Sharma" />
        </label>
      ) : null}

      {mode === "signup" && showStoreName ? (
        <label className="auth-field">
          <span>Store name</span>
          <input
            name="storeName"
            required
            placeholder="Zoya Atelier"
            autoComplete="organization"
          />
        </label>
      ) : null}

      <label className="auth-field">
        <span>Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
        />
      </label>

      {mode === "signup" && showPhone ? (
        <label className="auth-field">
          <span>Phone (optional)</span>
          <input name="phone" type="tel" placeholder="+91 98765 43210" />
        </label>
      ) : null}

      <label className="auth-field">
        <span>Password</span>
        <div className="relative">
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={mode === "signup" ? 8 : 1}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder={mode === "signup" ? "Min. 8 characters" : "••••••••"}
            className="pr-16"
          />
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs uppercase tracking-[0.18em] text-[var(--gold)]/80 hover:text-[var(--gold-soft)]"
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </label>

      {error ? <p className="auth-alert auth-alert-error">{error}</p> : null}
      {info ? <p className="auth-alert auth-alert-info">{info}</p> : null}

      <button type="submit" className="auth-submit" disabled={loading}>
        <span>{loading ? "Please wait…" : submitLabel}</span>
        <span className="auth-submit-shine" aria-hidden />
      </button>

      {alternateWithNext && alternateLabel ? (
        <p className="pt-2 text-center text-sm text-[var(--muted)]">
          <Link
            href={alternateWithNext}
            className="text-[var(--gold-soft)] underline-offset-4 hover:underline"
          >
            {alternateLabel}
          </Link>
        </p>
      ) : null}
    </form>
  );
}
