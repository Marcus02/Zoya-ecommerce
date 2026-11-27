import { notFound, redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sellerNav } from "@/lib/dashboard-nav";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { SellerProfile } from "@/models/SellerProfile";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ProductForm } from "@/components/admin/ProductForm";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/seller-admin");
}

export default async function SellerEditProductPage({ params }: Props) {
  const session = await getSession();
  if (!session || session.role !== "seller") redirect("/seller-admin");
  const { id } = await params;
  await connectDB();
  const [profile, product, categories] = await Promise.all([
    SellerProfile.findOne({ userId: session.sub }).lean(),
    Product.findOne({ _id: id, sellerId: session.sub }).lean(),
    Category.find({ isActive: true }).sort({ name: 1 }).lean(),
  ]);
  if (!product) notFound();

  return (
    <DashboardShell
      title={profile?.storeName || "Seller"}
      subtitle="Edit product"
      badge="Seller Admin"
      userName={session.name}
      nav={sellerNav}
      logoutAction={logoutAction}
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--border-gold)] bg-black/40 p-6">
        <ProductForm
          mode="edit"
          redirectTo="/seller-admin/products"
          categories={categories.map((c) => ({ _id: String(c._id), name: c.name }))}
          initial={{
            _id: String(product._id),
            title: product.title,
            description: product.description,
            price: product.price,
            compareAtPrice: product.compareAtPrice,
            stock: product.stock,
            sku: product.sku,
            categoryId: product.categoryId ? String(product.categoryId) : "",
            images: product.images,
            tags: product.tags,
            status: product.status,
            sizes: (product.sizes || []).map(
              (s: { label: string; stock: number }) => ({
                label: s.label,
                stock: s.stock,
              })
            ),
          }}
        />
      </div>
    </DashboardShell>
  );
}
