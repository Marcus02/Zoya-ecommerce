import { redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sellerNav } from "@/lib/dashboard-nav";
import { Category } from "@/models/Category";
import { SellerProfile } from "@/models/SellerProfile";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ProductForm } from "@/components/admin/ProductForm";

export const instant = false;

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/seller-admin");
}

export default async function SellerNewProductPage() {
  const session = await getSession();
  if (!session || session.role !== "seller") redirect("/seller-admin");
  await connectDB();
  const profile = await SellerProfile.findOne({ userId: session.sub }).lean();
  if (!profile || profile.approvalStatus !== "approved") redirect("/seller-admin/products");
  const categories = await Category.find({ isActive: true }).sort({ name: 1 }).lean();

  return (
    <DashboardShell
      title={profile.storeName}
      subtitle="New product"
      badge="Seller Admin"
      userName={session.name}
      nav={sellerNav}
      logoutAction={logoutAction}
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--border-gold)] bg-black/40 p-6">
        <ProductForm
          categories={categories.map((c) => ({ _id: String(c._id), name: c.name }))}
          initial={{ status: "pending" }}
          redirectTo="/seller-admin/products"
        />
      </div>
    </DashboardShell>
  );
}
