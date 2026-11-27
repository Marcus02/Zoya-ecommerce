"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { Button } from "@/components/ui/Button";

type Product = {
  _id: string;
  title: string;
  slug: string;
  price: number;
  images?: string[];
};

export default function WishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);

  async function load() {
    const res = await fetch("/api/wishlist");
    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }
    const data = await res.json();
    setProducts(data.products || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    await fetch("/api/wishlist", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)]">
        Wishlist
      </h1>
      {products.length === 0 ? (
        <p className="text-[var(--muted)]">
          No saved pieces. <Link href="/shop" className="text-[var(--gold-soft)]">Browse shop</Link>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p._id} className="rounded-2xl border border-[var(--border-gold)] p-4">
              <Link href={`/product/${p.slug}`} className="text-[var(--gold-soft)]">
                {p.title}
              </Link>
              <p className="mt-1 text-sm text-[var(--muted)]">{formatINR(p.price)}</p>
              <Button variant="outline" className="mt-3" onClick={() => remove(p._id)}>
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
