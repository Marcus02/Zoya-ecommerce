import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { Category } from "@/models/Category";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ProductForm } from "@/components/admin/ProductForm";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function NewProductPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  await connectDB();
  const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="New product"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Upload product
        </h2>
        <div className="rounded-2xl border border-[var(--border-gold)] bg-black/40 p-6">
          <ProductForm
            categories={categories.map((c) => ({ _id: String(c._id), name: c.name }))}
          />
        </div>
      </div>
    </DashboardShell>
  );
}
