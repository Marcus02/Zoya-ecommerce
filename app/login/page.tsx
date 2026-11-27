import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { safeNextPath } from "@/lib/safe-next";

export const metadata = {
  title: "Sign in · Zoya",
  description: "Sign in to your Zoya customer account",
};

function LoginFooter({ next }: { next?: string }) {
  const signupHref = next ? `/signup?next=${encodeURIComponent(next)}` : "/signup";
  return (
    <p>
      New here?{" "}
      <Link href={signupHref} className="text-[var(--gold-soft)] hover:underline">
        Create an account
      </Link>
      {" · "}
      <Link href="/seller-admin" className="text-[var(--gold)]/80 hover:underline">
        Seller Admin
      </Link>
    </p>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next, "/");

  return (
    <AuthShell
      eyebrow="Customer portal"
      title="Welcome back"
      subtitle="Sign in to shop curated collections, track orders, and manage your wishlist."
      badge="User"
      footer={<LoginFooter next={next === "/" ? undefined : next} />}
    >
      <div className="space-y-5">
        <AuthForm
          mode="login"
          role="user"
          redirectHint="/"
          submitLabel="Sign in"
          alternateHref="/signup"
          alternateLabel="Need an account? Sign up"
        />
        <SocialAuthButtons nextPath={next} />
      </div>
    </AuthShell>
  );
}

export default function UserLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <AuthShell
          eyebrow="Customer portal"
          title="Welcome back"
          subtitle="Loading sign-in…"
          badge="User"
        >
          <div className="h-40 animate-pulse rounded-2xl bg-[rgba(198,167,94,0.08)]" />
        </AuthShell>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
