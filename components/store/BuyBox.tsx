"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AuthRequiredModal } from "@/components/auth/AuthRequiredModal";

type SizeOption = { label: string; stock: number };

export function BuyBox({
  productId,
  sizes = [],
  fallbackStock = 0,
}: {
  productId: string;
  sizes?: SizeOption[];
  fallbackStock?: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sizeOptions = useMemo(
    () =>
      (sizes || [])
        .map((s) => ({
          label: String(s.label).toUpperCase(),
          stock: Number(s.stock || 0),
        }))
        .filter((s) => s.label),
    [sizes]
  );

  const hasSizes = sizeOptions.length > 0;
  const [size, setSize] = useState(
    sizeOptions.find((s) => s.stock > 0)?.label || sizeOptions[0]?.label || ""
  );
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState<"cart" | "buy" | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [authIntent, setAuthIntent] = useState<"cart" | "buy" | null>(null);

  const selected = sizeOptions.find((s) => s.label === size);
  const maxQty = hasSizes ? Number(selected?.stock || 0) : fallbackStock;
  const soldOut = maxQty <= 0;

  async function addToCart(redirectToCheckout = false) {
    setLoading(redirectToCheckout ? "buy" : "cart");
    setMsg(null);
    setError(null);

    if (hasSizes && !size) {
      setError("Please select a size");
      setLoading(null);
      return;
    }

    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        qty,
        size: hasSizes ? size : "",
      }),
    });
    const data = await res.json();
    setLoading(null);

    if (res.status === 401) {
      setAuthIntent(redirectToCheckout ? "buy" : "cart");
      return;
    }
    if (!res.ok) {
      setError(data.error || "Failed to add");
      return;
    }

    window.dispatchEvent(new Event("zoya:cart-updated"));

    if (redirectToCheckout) {
      router.push("/checkout");
      router.refresh();
      return;
    }

    setMsg(`Added ${qty} item${qty > 1 ? "s" : ""} to cart`);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {hasSizes ? (
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
            Size {size ? `· ${size}` : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {sizeOptions.map((option) => {
              const disabled = option.stock <= 0;
              const active = size === option.label;
              return (
                <button
                  key={option.label}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setSize(option.label);
                    setQty(1);
                  }}
                  className={`min-w-12 rounded-full border px-4 py-2 text-sm transition ${
                    active
                      ? "border-[var(--gold)] bg-[rgba(198,167,94,0.15)] text-[var(--gold-soft)]"
                      : "border-[var(--border-gold)] text-[var(--muted)] hover:border-[var(--gold)]"
                  } ${disabled ? "cursor-not-allowed opacity-35 line-through" : ""}`}
                >
                  {option.label}
                  <span className="ml-1 text-[0.65rem] opacity-70">({option.stock})</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Quantity</p>
        <div className="inline-flex items-center gap-3 rounded-full border border-[var(--border-gold)] px-2 py-1">
          <button
            type="button"
            className="h-9 w-9 rounded-full text-lg text-[var(--gold-soft)] disabled:opacity-40"
            disabled={qty <= 1 || soldOut}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
          >
            −
          </button>
          <span className="min-w-8 text-center text-[var(--foreground)]">{qty}</span>
          <button
            type="button"
            className="h-9 w-9 rounded-full text-lg text-[var(--gold-soft)] disabled:opacity-40"
            disabled={soldOut || qty >= maxQty}
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
          >
            +
          </button>
        </div>
        <p className="text-xs text-[var(--muted)]">
          {soldOut
            ? "Sold out"
            : `${maxQty} available${hasSizes && size ? ` in ${size}` : ""} · selected ${qty}`}
        </p>
      </div>

      {!soldOut ? (
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => addToCart(false)}
            disabled={!!loading}
            variant="outline"
            className="min-w-[140px]"
          >
            {loading === "cart" ? "Adding…" : "Add to cart"}
          </Button>
          <Button
            onClick={() => addToCart(true)}
            disabled={!!loading}
            className="min-w-[140px]"
          >
            {loading === "buy" ? "Please wait…" : "Buy now"}
          </Button>
        </div>
      ) : (
        <p className="text-sm text-[#f0b4b4]">This option is sold out</p>
      )}

      {error ? <p className="text-sm text-[#f0b4b4]">{error}</p> : null}
      {msg ? <p className="text-sm text-[var(--gold)]">{msg}</p> : null}

      <AuthRequiredModal
        open={!!authIntent}
        intent={authIntent || "cart"}
        nextPath={pathname || "/"}
        onClose={() => setAuthIntent(null)}
      />
    </div>
  );
}
