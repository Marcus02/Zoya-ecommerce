"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import { AuthRequiredModal } from "@/components/auth/AuthRequiredModal";

type CartItem = {
  productId: string;
  size?: string;
  qty: number;
  priceSnapshot: number;
  titleSnapshot: string;
  imageSnapshot?: string;
};

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);

  async function load() {
    const res = await fetch("/api/cart");
    if (res.status === 401) {
      setItems([]);
      setAuthOpen(true);
      setLoading(false);
      return;
    }
    const data = await res.json();
    setItems(data.cart?.items || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateQty(productId: string, size: string, qty: number) {
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, size, qty }),
    });
    load();
  }

  const subtotal = items.reduce((s, i) => s + i.priceSnapshot * i.qty, 0);

  if (loading) return <p className="text-[var(--muted)]">Loading cart…</p>;

  return (
    <div className="space-y-8">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)]">
        Your cart
      </h1>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-gold)] p-8">
          <p className="text-[var(--muted)]">
            {authOpen ? "Sign in to view your cart." : "Cart is empty."}
          </p>
          <Button href="/shop" className="mt-4">
            Continue shopping
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.size || "default"}`}
                className="flex gap-4 rounded-2xl border border-[var(--border-gold)] bg-black/35 p-4"
              >
                <div className="h-24 w-24 overflow-hidden rounded-xl bg-[#121212]">
                  {item.imageSnapshot ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageSnapshot}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-[var(--gold-soft)]">{item.titleSnapshot}</p>
                  <p className="text-sm text-[var(--muted)]">
                    {formatINR(item.priceSnapshot)}
                    {item.size ? ` · Size ${item.size}` : ""}
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      className="h-8 w-8 rounded-full border border-[var(--border-gold)]"
                      onClick={() =>
                        updateQty(String(item.productId), item.size || "", item.qty - 1)
                      }
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      className="h-8 w-8 rounded-full border border-[var(--border-gold)]"
                      onClick={() =>
                        updateQty(String(item.productId), item.size || "", item.qty + 1)
                      }
                    >
                      +
                    </button>
                    <button
                      className="ml-auto text-xs uppercase tracking-[0.14em] text-[#f0b4b4]"
                      onClick={() =>
                        updateQty(String(item.productId), item.size || "", 0)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <aside className="h-fit rounded-2xl border border-[var(--border-gold)] bg-black/40 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
              Subtotal
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl text-[var(--gold-soft)]">
              {formatINR(subtotal)}
            </p>
            <p className="mt-2 text-xs text-[var(--muted)]">
              Shipping calculated at checkout. Free over ₹1999.
            </p>
            <Button href="/checkout" className="mt-6 w-full">
              Checkout
            </Button>
            <Link
              href="/shop"
              className="mt-4 block text-center text-xs uppercase tracking-[0.16em] text-[var(--gold)]"
            >
              Keep shopping
            </Link>
          </aside>
        </div>
      )}

      <AuthRequiredModal
        open={authOpen}
        intent="cart"
        nextPath="/cart"
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
