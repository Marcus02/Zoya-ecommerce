import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata = {
  title: "Seller signup · Zoya",
  description: "Create a Zoya seller admin account",
};

export default function SellerAdminSignupPage() {
  return (
    <AuthShell
      eyebrow="Seller admin"
      title="Open your store"
      subtitle="Register as a seller. Your store stays pending until Master Admin approval."
      badge="Seller"
      footer={
        <p>
          Already approved?{" "}
          <Link
            href="/seller-admin"
            className="text-[var(--gold-soft)] hover:underline"
          >
            Seller Admin sign in
          </Link>
        </p>
      }
    >
      <Suspense fallback={null}>
        <AuthForm
          mode="signup"
          role="seller"
          showStoreName
          showPhone
          submitLabel="Create seller account"
          alternateHref="/seller-admin"
          alternateLabel="Have a seller account? Sign in"
        />
      </Suspense>
    </AuthShell>
  );
}
