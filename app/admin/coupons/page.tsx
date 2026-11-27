import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { Coupon } from "@/models/Coupon";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { CouponManager } from "@/components/admin/CouponManager";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function AdminCouponsPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  await connectDB();
  const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Coupons"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Coupons
        </h2>
        <CouponManager
          initial={coupons.map((c) => ({
            _id: String(c._id),
            code: c.code,
            type: c.type,
            value: c.value,
            usedCount: c.usedCount,
            maxUses: c.maxUses,
            isActive: c.isActive,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
