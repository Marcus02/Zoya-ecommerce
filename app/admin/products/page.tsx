import Link from "next/link";
import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { formatINR } from "@/lib/money";
import { Product } from "@/models/Product";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function AdminProductsPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  await connectDB();
  const products = await Product.find().sort({ createdAt: -1 }).lean();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Products"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
            Products
          </h2>
          <Button href="/admin/products/new">Add product</Button>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[var(--border-gold)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/50 text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Edit</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={String(p._id)} className="border-t border-[var(--border-gold)]/40">
                  <td className="px-4 py-3 text-[var(--gold-soft)]">{p.title}</td>
                  <td className="px-4 py-3">{formatINR(p.price)}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.status === "live" ? "success" : "muted"}>{p.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/products/${p._id}`}
                      className="text-xs uppercase tracking-[0.14em] text-[var(--gold)]"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[var(--muted)]">
                    No products yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
