import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { formatINR } from "@/lib/money";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { SellerProfile } from "@/models/SellerProfile";
import { User } from "@/models/User";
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
  redirect("/admin");
}

export default async function MasterAdminDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");

  await connectDB();
  const [orderAgg, productCount, sellerCount, userCount, pendingSellers] =
    await Promise.all([
      Order.aggregate([{ $group: { _id: null, gmv: { $sum: "$total" }, count: { $sum: 1 } } }]),
      Product.countDocuments(),
      SellerProfile.countDocuments(),
      User.countDocuments({ role: "user" }),
      SellerProfile.countDocuments({ approvalStatus: "pending" }),
    ]);

  const gmv = orderAgg[0]?.gmv || 0;
  const orders = orderAgg[0]?.count || 0;

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Platform + catalog control"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--gold)]">
              Overview
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)] md:text-4xl">
              Hello, {session.name}
            </h2>
          </div>
          <div className="flex gap-2">
            <Button href="/admin/categories" variant="outline">
              Categories
            </Button>
            <Button href="/admin/products/new">Add product</Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="GMV" value={formatINR(gmv)} hint="All orders" />
          <StatCard label="Orders" value={String(orders)} />
          <StatCard label="Products" value={String(productCount)} />
          <StatCard
            label="Sellers"
            value={String(sellerCount)}
            hint={`${pendingSellers} pending`}
          />
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title="Quick actions">
            <div className="flex flex-wrap gap-3">
              <Button href="/admin/categories" variant="outline">
                Manage categories
              </Button>
              <Button href="/admin/products" variant="outline">
                Manage products
              </Button>
              <Button href="/admin/sellers" variant="outline">
                Approve sellers
              </Button>
              <Button href="/admin/orders" variant="outline">
                View orders
              </Button>
            </div>
          </Panel>
          <Panel title="Customers">
            <p className="text-sm text-[var(--muted)]">
              {userCount} registered customers. Manage bans from Users.
            </p>
            <Button href="/admin/users" variant="ghost" className="mt-4 px-0">
              Open users →
            </Button>
          </Panel>
        </div>
      </div>
    </DashboardShell>
  );
}
