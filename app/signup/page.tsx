import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { safeNextPath } from "@/lib/safe-next";

export const metadata = {
  title: "Create account · Zoya",
  description: "Create your Zoya customer account",
};

function SignupFooter({ next }: { next?: string }) {
  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  return (
    <p>
      Already have an account?{" "}
      <Link href={loginHref} className="text-[var(--gold-soft)] hover:underline">
        Sign in
      </Link>
    </p>
  );
}

async function SignupContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next, "/");

  return (
    <AuthShell
      eyebrow="Customer portal"
      title="Join Zoya"
      subtitle="Create your account to unlock premium shopping, faster checkout, and order tracking."
      badge="User"
      footer={<SignupFooter next={next === "/" ? undefined : next} />}
    >
      <div className="space-y-5">
        <AuthForm
          mode="signup"
          role="user"
          showPhone
          redirectHint="/"
          submitLabel="Create account"
          alternateHref="/login"
          alternateLabel="Already registered? Sign in"
        />
        <SocialAuthButtons nextPath={next} />
      </div>
    </AuthShell>
  );
}

export default function UserSignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <AuthShell
          eyebrow="Customer portal"
          title="Join Zoya"
          subtitle="Loading signup…"
          badge="User"
        >
          <div className="h-40 animate-pulse rounded-2xl bg-[rgba(198,167,94,0.08)]" />
        </AuthShell>
      }
    >
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}
