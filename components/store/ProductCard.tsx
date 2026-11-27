import Link from "next/link";
import { formatINR } from "@/lib/money";

type ProductCardProps = {
  product: {
    _id: string;
    title: string;
    slug: string;
    price: number;
    compareAtPrice?: number;
    images?: string[];
    stock: number;
  };
};

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images?.[0] || "";

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--panel-bg)] transition duration-300 hover:-translate-y-1 hover:border-[rgba(198,167,94,0.55)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.18)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[var(--card-bg)]">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            Zoya
          </div>
        )}
      </div>
      <div className="space-y-2 p-4">
        <h3 className="font-[family-name:var(--font-display)] text-xl text-[var(--gold-soft)]">
          {product.title}
        </h3>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[var(--foreground)]">{formatINR(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-[var(--muted)] line-through">
              {formatINR(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
          {product.stock > 0 ? `${product.stock} in stock` : "Sold out"}
        </p>
      </div>
    </Link>
  );
}
