import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { ProductCard } from "@/components/store/ProductCard";
import { ShopFilters } from "@/components/store/ShopFilters";

export const instant = false;

type Props = {
  searchParams: Promise<{
    category?: string;
    q?: string;
    minPrice?: string;
    maxPrice?: string;
    size?: string;
    sort?: string;
  }>;
};

export default async function ShopPage({ searchParams }: Props) {
  const sp = await searchParams;
  await connectDB();

  const filter: Record<string, unknown> = { status: "live", isActive: true };
  if (sp.category) filter.categoryId = sp.category;
  if (sp.q) filter.title = { $regex: sp.q, $options: "i" };
  if (sp.minPrice || sp.maxPrice) {
    filter.price = {};
    if (sp.minPrice) (filter.price as Record<string, number>).$gte = Number(sp.minPrice);
    if (sp.maxPrice) (filter.price as Record<string, number>).$lte = Number(sp.maxPrice);
  }
  if (sp.size) {
    filter.sizes = {
      $elemMatch: { label: sp.size.toUpperCase(), stock: { $gt: 0 } },
    };
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name: { title: 1 },
  };

  const [products, categories] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sp.sort || "newest"] || sortMap.newest)
      .lean(),
    Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--gold)]">Catalog</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)]">
          Shop
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {products.length} product{products.length === 1 ? "" : "s"} found
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <ShopFilters
          categories={categories.map((c) => ({ _id: String(c._id), name: c.name }))}
          filters={{
            category: sp.category,
            q: sp.q,
            minPrice: sp.minPrice,
            maxPrice: sp.maxPrice,
            size: sp.size?.toUpperCase(),
            sort: sp.sort || "newest",
          }}
        />

        <div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((p) => (
              <ProductCard
                key={String(p._id)}
                product={{
                  _id: String(p._id),
                  title: p.title,
                  slug: p.slug,
                  price: p.price,
                  compareAtPrice: p.compareAtPrice,
                  images: p.images,
                  stock: p.stock,
                }}
              />
            ))}
          </div>
          {products.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-[var(--border-gold)] p-8 text-[var(--muted)]">
              No products match these filters.
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
