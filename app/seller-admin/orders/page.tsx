import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sellerNav } from "@/lib/dashboard-nav";
import { formatINR } from "@/lib/money";
import { Order } from "@/models/Order";
import { SellerProfile } from "@/models/SellerProfile";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { OrderStatusActions } from "@/components/admin/OrderStatusActions";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/seller-admin");
}

export default async function SellerOrdersPage() {
  const session = await getSession();
  if (!session || session.role !== "seller") redirect("/seller-admin");
  await connectDB();
  const profile = await SellerProfile.findOne({ userId: session.sub }).lean();
  const orders = await Order.find({ "items.sellerId": session.sub })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <DashboardShell
      title={profile?.storeName || "Seller"}
      subtitle="Orders"
      badge="Seller Admin"
      userName={session.name}
      nav={sellerNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Orders
        </h2>
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={String(o._id)}
              className="rounded-2xl border border-[var(--border-gold)] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[var(--gold-soft)]">#{String(o._id).slice(-8)}</p>
                  <p className="text-sm text-[var(--muted)]">{formatINR(o.total)}</p>
                </div>
                <OrderStatusActions
                  id={String(o._id)}
                  orderStatus={o.orderStatus}
                  paymentStatus={o.paymentStatus}
                />
              </div>
            </div>
          ))}
          {orders.length === 0 ? (
            <p className="text-[var(--muted)]">No seller orders yet.</p>
          ) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
