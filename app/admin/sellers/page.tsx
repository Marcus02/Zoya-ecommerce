import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { SellerProfile } from "@/models/SellerProfile";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { SellerActions } from "@/components/admin/SellerActions";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function AdminSellersPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  await connectDB();
  const sellers = await SellerProfile.find()
    .populate("userId", "name email phone")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Sellers"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Sellers
        </h2>
        <SellerActions
          sellers={sellers.map((s) => ({
            _id: String(s._id),
            storeName: s.storeName,
            approvalStatus: s.approvalStatus,
            commissionRate: s.commissionRate,
            email: (s.userId as { email?: string })?.email || "",
            name: (s.userId as { name?: string })?.name || "",
          }))}
        />
      </div>
    </DashboardShell>
  );
}
