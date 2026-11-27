import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata = {
  title: "Master Admin · Zoya",
  description: "Sign in to the Zoya master admin console",
};

export default function MasterAdminLoginPage() {
  return (
    <AuthShell
      eyebrow="Master admin"
      title="Control center"
      subtitle="Full platform control — including every Seller Admin tool — plus seller approvals, users, payments, and settings."
      badge="Master"
    >
      <Suspense fallback={null}>
        <AuthForm mode="login" role="admin" submitLabel="Enter master dashboard" />
      </Suspense>
    </AuthShell>
  );
}
