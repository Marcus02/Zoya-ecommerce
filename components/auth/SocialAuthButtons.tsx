"use client";

import { useSearchParams } from "next/navigation";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.2-1.9 2.9l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
      />
      <path
        fill="#34A853"
        d="M6.6 14.3l-.5.4-2.2 1.7C5.5 19.1 8.5 21 12 21c2.4 0 4.4-.8 5.9-2.1l-3.1-2.4c-.8.6-1.9.9-2.8.9-2.2 0-4-1.5-4.7-3.5z"
      />
      <path
        fill="#4A90E2"
        d="M3.9 7.6C3.3 8.8 3 10.1 3 11.5s.3 2.7.9 3.9c0 .1 2.7-2.1 2.7-2.1-.2-.5-.3-1.1-.3-1.7 0-.6.1-1.2.3-1.7L3.9 7.6z"
      />
      <path
        fill="#FBBC05"
        d="M12 6.5c1.3 0 2.5.5 3.4 1.3l2.6-2.6C16.4 3.7 14.4 3 12 3 8.5 3 5.5 4.9 3.9 7.6l2.7 2.1C7.9 7.9 9.8 6.5 12 6.5z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
      <path d="M12 2C6.5 2 2 6.6 2 12.2c0 4.5 2.9 8.3 6.9 9.6.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.4-3.4-1.4-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.2-4.6-5.1 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1 .8-.2 1.6-.3 2.4-.3s1.6.1 2.4.3c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 4-2.3 4.8-4.6 5.1.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5 4-1.3 6.9-5.1 6.9-9.6C22 6.6 17.5 2 12 2z" />
    </svg>
  );
}

export function SocialAuthButtons({ nextPath }: { nextPath?: string }) {
  const params = useSearchParams();
  const next = nextPath || params.get("next") || "/";

  const hrefFor = (provider: "google" | "github") =>
    `/api/auth/oauth/${provider}?next=${encodeURIComponent(next)}`;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.22em] text-[var(--muted)]">
        <span className="h-px flex-1 bg-[var(--border-gold)]" />
        Or continue with
        <span className="h-px flex-1 bg-[var(--border-gold)]" />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <a
          href={hrefFor("google")}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-gold)] px-4 py-2.5 text-sm text-[var(--gold-soft)] transition hover:bg-[rgba(198,167,94,0.1)]"
        >
          <GoogleIcon />
          Google
        </a>
        <a
          href={hrefFor("github")}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border-gold)] px-4 py-2.5 text-sm text-[var(--gold-soft)] transition hover:bg-[rgba(198,167,94,0.1)]"
        >
          <GitHubIcon />
          GitHub
        </a>
      </div>
    </div>
  );
}
