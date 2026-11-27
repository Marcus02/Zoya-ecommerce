import Link from "next/link";
import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sellerNav } from "@/lib/dashboard-nav";
import { formatINR } from "@/lib/money";
import { Product } from "@/models/Product";
import { SellerProfile } from "@/models/SellerProfile";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/seller-admin");
}

export default async function SellerProductsPage() {
  const session = await getSession();
  if (!session || session.role !== "seller") redirect("/seller-admin");
  await connectDB();
  const profile = await SellerProfile.findOne({ userId: session.sub }).lean();
  const products = await Product.find({ sellerId: session.sub }).sort({ createdAt: -1 }).lean();

  return (
    <DashboardShell
      title={profile?.storeName || "Seller"}
      subtitle="Products"
      badge="Seller Admin"
      userName={session.name}
      nav={sellerNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
            Products
          </h2>
          {profile?.approvalStatus === "approved" ? (
            <Button href="/seller-admin/products/new">Add product</Button>
          ) : null}
        </div>
        {profile?.approvalStatus !== "approved" ? (
          <p className="rounded-2xl border border-[var(--gold)]/35 bg-[rgba(198,167,94,0.08)] p-4 text-sm text-[var(--gold-soft)]">
            Awaiting Master Admin approval before you can list products.
          </p>
        ) : null}
        <div className="space-y-2">
          {products.map((p) => (
            <div
              key={String(p._id)}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-gold)] px-4 py-3"
            >
              <div>
                <p className="text-[var(--gold-soft)]">{p.title}</p>
                <p className="text-xs text-[var(--muted)]">
                  {formatINR(p.price)} · stock {p.stock}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge>{p.status}</Badge>
                <Link
                  href={`/seller-admin/products/${p._id}`}
                  className="text-xs uppercase tracking-[0.14em] text-[var(--gold)]"
                >
                  Edit
                </Link>
              </div>
            </div>
          ))}
          {products.length === 0 ? (
            <p className="text-[var(--muted)]">No products yet.</p>
          ) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
