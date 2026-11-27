import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { Category } from "@/models/Category";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function AdminCategoriesPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  await connectDB();
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Categories"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Categories
        </h2>
        <CategoryManager
          initial={categories.map((c) => ({
            _id: String(c._id),
            name: c.name,
            slug: c.slug,
            description: c.description,
            isActive: c.isActive,
            sortOrder: c.sortOrder,
          }))}
        />
      </div>
    </DashboardShell>
  );
}
