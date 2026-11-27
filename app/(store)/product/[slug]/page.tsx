import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { formatINR } from "@/lib/money";
import { BuyBox } from "@/components/store/BuyBox";
import { ProductGallery } from "@/components/store/ProductGallery";
import { Badge } from "@/components/ui/Badge";

export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  await connectDB();
  const product = await Product.findOne({ slug, status: "live", isActive: true })
    .populate("categoryId", "name")
    .lean();
  if (!product) notFound();

  const categoryName = (product.categoryId as { name?: string } | null)?.name;
  const sizes = (product.sizes || []).map((s: { label: string; stock: number }) => ({
    label: s.label,
    stock: s.stock,
  }));

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <ProductGallery images={product.images || []} title={product.title} />

      <div className="space-y-5">
        <Badge>{categoryName || "Zoya edit"}</Badge>
        <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)] md:text-5xl">
          {product.title}
        </h1>
        <div className="flex items-center gap-3">
          <p className="text-2xl text-[var(--foreground)]">{formatINR(product.price)}</p>
          {product.compareAtPrice ? (
            <p className="text-[var(--muted)] line-through">
              {formatINR(product.compareAtPrice)}
            </p>
          ) : null}
        </div>
        <p className="leading-relaxed text-[var(--muted)]">{product.description}</p>
        <BuyBox
          productId={String(product._id)}
          sizes={sizes}
          fallbackStock={product.stock}
        />
      </div>
    </div>
  );
}
