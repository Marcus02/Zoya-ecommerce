import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sellerNav } from "@/lib/dashboard-nav";
import { formatINR } from "@/lib/money";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { SellerProfile } from "@/models/SellerProfile";
import {
  DashboardShell,
  Panel,
  StatCard,
} from "@/components/admin/DashboardShell";
import { Button } from "@/components/ui/Button";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/seller-admin");
}

export default async function SellerAdminDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "seller") redirect("/seller-admin");

  await connectDB();
  const profile = await SellerProfile.findOne({ userId: session.sub }).lean();
  const status = profile?.approvalStatus || "pending";

  const [productCount, lowStock, orders] = await Promise.all([
    Product.countDocuments({ sellerId: session.sub }),
    Product.countDocuments({ sellerId: session.sub, stock: { $lte: 5 } }),
    Order.find({ "items.sellerId": session.sub }).lean(),
  ]);

  const sales = orders.reduce((sum, o) => {
    const mine = o.items.filter(
      (i: { sellerId?: unknown; price: number; qty: number }) =>
        String(i.sellerId) === session.sub
    );
    return (
      sum +
      mine.reduce(
        (s: number, i: { price: number; qty: number }) => s + i.price * i.qty,
        0
      )
    );
  }, 0);

  return (
    <DashboardShell
      title={profile?.storeName || "Seller Admin"}
      subtitle="Your store console"
      badge="Seller Admin"
      userName={session.name}
      nav={sellerNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--gold)]">
              Dashboard
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
              Welcome, {session.name}
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Status: <span className="text-[var(--gold-soft)]">{status}</span>
            </p>
          </div>
          {status === "approved" ? (
            <Button href="/seller-admin/products/new">Add product</Button>
          ) : null}
        </div>

        {status === "pending" ? (
          <div className="rounded-2xl border border-[var(--gold)]/35 bg-[rgba(198,167,94,0.08)] px-5 py-4 text-sm text-[var(--gold-soft)]">
            Your seller account is awaiting Master Admin approval.
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Sales" value={formatINR(sales)} />
          <StatCard label="Orders" value={String(orders.length)} />
          <StatCard label="Products" value={String(productCount)} />
          <StatCard label="Low stock" value={String(lowStock)} />
        </div>

        <Panel title="Next steps">
          <div className="flex flex-wrap gap-3">
            <Button href="/seller-admin/products" variant="outline">
              Products
            </Button>
            <Button href="/seller-admin/orders" variant="outline">
              Orders
            </Button>
            <Button href="/seller-admin/settings" variant="outline">
              Store settings
            </Button>
          </div>
        </Panel>
      </div>
    </DashboardShell>
  );
}
