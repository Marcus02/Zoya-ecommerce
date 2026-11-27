import Link from "next/link";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { HeroSlide } from "@/models/HeroSlide";
import { ProductCard } from "@/components/store/ProductCard";
import { HeroCarousel } from "@/components/store/HeroCarousel";

export const instant = false;

export default async function HomePage() {
  await connectDB();
  const [products, categories, slides] = await Promise.all([
    Product.find({ status: "live", isActive: true }).sort({ createdAt: -1 }).limit(8).lean(),
    Category.find({ isActive: true }).sort({ sortOrder: 1 }).limit(6).lean(),
    HeroSlide.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }).lean(),
  ]);

  return (
    <div className="space-y-16">
      <HeroCarousel
        slides={slides.map((s) => ({
          _id: String(s._id),
          image: s.image,
          title: s.title,
          subtitle: s.subtitle,
        }))}
      />

      {categories.length > 0 ? (
        <section className="space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
            Categories
          </h2>
          <div className="flex flex-wrap gap-3">
            {categories.map((c) => (
              <Link
                key={String(c._id)}
                href={`/shop?category=${c._id}`}
                className="rounded-full border border-[var(--border-gold)] px-4 py-2 text-xs uppercase tracking-[0.18em] text-[var(--gold-soft)] hover:bg-[rgba(198,167,94,0.08)]"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
            New arrivals
          </h2>
          <Link href="/shop" className="text-xs uppercase tracking-[0.18em] text-[var(--gold)]">
            View all
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="rounded-2xl border border-[var(--border-gold)] p-8 text-[var(--muted)]">
            No products yet. Add some from Master Admin → Products.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
        )}
      </section>
    </div>
  );
}
