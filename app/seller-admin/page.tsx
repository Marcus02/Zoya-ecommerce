import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata = {
  title: "Seller Admin · Zoya",
  description: "Sign in to your Zoya seller admin dashboard",
};

export default function SellerAdminLoginPage() {
  return (
    <AuthShell
      eyebrow="Seller admin"
      title="Seller access"
      subtitle="Manage products, fulfill orders, and track earnings from your boutique dashboard."
      badge="Seller"
      footer={
        <p>
          Want to sell on Zoya?{" "}
          <Link
            href="/seller-admin/signup"
            className="text-[var(--gold-soft)] hover:underline"
          >
            Apply as a seller
          </Link>
        </p>
      }
    >
      <Suspense fallback={null}>
        <AuthForm
          mode="login"
          role="seller"
          submitLabel="Enter seller dashboard"
          alternateHref="/seller-admin/signup"
          alternateLabel="New seller? Create store account"
        />
      </Suspense>
    </AuthShell>
  );
}
