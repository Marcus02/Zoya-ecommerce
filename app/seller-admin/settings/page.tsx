import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sellerNav } from "@/lib/dashboard-nav";
import { SellerProfile } from "@/models/SellerProfile";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { Badge } from "@/components/ui/Badge";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/seller-admin");
}

export default async function SellerSettingsPage() {
  const session = await getSession();
  if (!session || session.role !== "seller") redirect("/seller-admin");
  await connectDB();
  const profile = await SellerProfile.findOne({ userId: session.sub }).lean();

  return (
    <DashboardShell
      title={profile?.storeName || "Seller"}
      subtitle="Store settings"
      badge="Seller Admin"
      userName={session.name}
      nav={sellerNav}
      logoutAction={logoutAction}
    >
      <div className="max-w-xl space-y-4 rounded-2xl border border-[var(--border-gold)] bg-black/40 p-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Store profile
        </h2>
        <p className="text-sm text-[var(--muted)]">Store name: {profile?.storeName}</p>
        <p className="text-sm text-[var(--muted)]">Slug: {profile?.slug}</p>
        <Badge>{profile?.approvalStatus || "pending"}</Badge>
        <p className="text-sm text-[var(--muted)]">
          Commission: {profile?.commissionRate ?? 10}%
        </p>
      </div>
    </DashboardShell>
  );
}
