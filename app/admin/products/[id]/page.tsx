import { notFound, redirect } from "next/navigation";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { masterNav } from "@/lib/dashboard-nav";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { DashboardShell } from "@/components/admin/DashboardShell";
import { ProductForm } from "@/components/admin/ProductForm";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

async function logoutAction() {
  "use server";
  await clearSessionCookie();
  redirect("/admin");
}

export default async function EditProductPage({ params }: Props) {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin");
  const { id } = await params;
  await connectDB();
  const [product, categories] = await Promise.all([
    Product.findById(id).lean(),
    Category.find({ isActive: true }).sort({ name: 1 }).lean(),
  ]);
  if (!product) notFound();

  return (
    <DashboardShell
      title="Master Admin"
      subtitle="Edit product"
      badge="Master Admin"
      userName={session.name}
      nav={masterNav}
      logoutAction={logoutAction}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
          Edit product
        </h2>
        <div className="rounded-2xl border border-[var(--border-gold)] bg-black/40 p-6">
          <ProductForm
            mode="edit"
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
      </div>
    </DashboardShell>
  );
}
