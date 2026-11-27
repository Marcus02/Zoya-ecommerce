import Link from "next/link";

type Category = { _id: string; name: string };

type Filters = {
  category?: string;
  q?: string;
  minPrice?: string;
  maxPrice?: string;
  size?: string;
  sort?: string;
};

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "6", "7", "8", "9", "10", "11"];

function buildHref(base: Filters, patch: Partial<Filters>) {
  const next = { ...base, ...patch };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.category) params.set("category", next.category);
  if (next.minPrice) params.set("minPrice", next.minPrice);
  if (next.maxPrice) params.set("maxPrice", next.maxPrice);
  if (next.size) params.set("size", next.size);
  if (next.sort && next.sort !== "newest") params.set("sort", next.sort);
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export function ShopFilters({
  categories,
  filters,
}: {
  categories: Category[];
  filters: Filters;
}) {
  return (
    <aside className="h-fit max-h-[calc(100vh-7rem)] space-y-6 self-start overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border-gold)] bg-[var(--panel-bg)] p-5 [scrollbar-width:thin] [scrollbar-color:rgba(198,167,94,0.45)_transparent] lg:sticky lg:top-24">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--gold)]">Filters</p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[var(--gold-soft)]">
          Refine
        </h2>
      </div>

      <form className="space-y-3">
        <input type="hidden" name="category" value={filters.category || ""} />
        <input type="hidden" name="size" value={filters.size || ""} />
        <input type="hidden" name="sort" value={filters.sort || "newest"} />
        <label className="auth-field">
          <span>Search</span>
          <input name="q" defaultValue={filters.q || ""} placeholder="Search products" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="auth-field">
            <span>Min ₹</span>
            <input
              name="minPrice"
              type="number"
              min={0}
              defaultValue={filters.minPrice || ""}
              placeholder="0"
            />
          </label>
          <label className="auth-field">
            <span>Max ₹</span>
            <input
              name="maxPrice"
              type="number"
              min={0}
              defaultValue={filters.maxPrice || ""}
              placeholder="99999"
            />
          </label>
        </div>
        <button className="auth-submit">
          <span>Apply</span>
        </button>
      </form>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Sort</p>
        <div className="flex flex-wrap gap-2">
          {[
            ["newest", "Newest"],
            ["price_asc", "Price ↑"],
            ["price_desc", "Price ↓"],
            ["name", "Name"],
          ].map(([value, label]) => (
            <Link
              key={value}
              href={buildHref(filters, { sort: value })}
              className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
                (filters.sort || "newest") === value
                  ? "border-[var(--gold)] text-[var(--gold-soft)]"
                  : "border-[var(--border-gold)] text-[var(--muted)]"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Category</p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildHref(filters, { category: "" })}
            className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
              !filters.category
                ? "border-[var(--gold)] text-[var(--gold-soft)]"
                : "border-[var(--border-gold)] text-[var(--muted)]"
            }`}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c._id}
              href={buildHref(filters, { category: c._id })}
              className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
                filters.category === c._id
                  ? "border-[var(--gold)] text-[var(--gold-soft)]"
                  : "border-[var(--border-gold)] text-[var(--muted)]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">Size</p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildHref(filters, { size: "" })}
            className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
              !filters.size
                ? "border-[var(--gold)] text-[var(--gold-soft)]"
                : "border-[var(--border-gold)] text-[var(--muted)]"
            }`}
          >
            Any
          </Link>
          {SIZES.map((size) => (
            <Link
              key={size}
              href={buildHref(filters, { size })}
              className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
                filters.size === size
                  ? "border-[var(--gold)] text-[var(--gold-soft)]"
                  : "border-[var(--border-gold)] text-[var(--muted)]"
              }`}
            >
              {size}
            </Link>
          ))}
        </div>
      </div>

      <Link
        href="/shop"
        className="inline-block text-xs uppercase tracking-[0.16em] text-[var(--gold)] hover:underline"
      >
        Clear all filters
      </Link>
    </aside>
  );
}
