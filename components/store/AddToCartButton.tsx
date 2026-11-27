"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AuthRequiredModal } from "@/components/auth/AuthRequiredModal";

export function AddToCartButton({ productId }: { productId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  async function add() {
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, qty: 1 }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.status === 401) {
      setAuthOpen(true);
      return;
    }
    if (!res.ok) {
      setMsg(data.error || "Failed");
      return;
    }
    setMsg("Added to cart");
    window.dispatchEvent(new Event("zoya:cart-updated"));
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <Button onClick={add} disabled={loading} className="w-full sm:w-auto">
        {loading ? "Adding…" : "Add to cart"}
      </Button>
      {msg ? <p className="text-sm text-[var(--gold)]">{msg}</p> : null}
      <AuthRequiredModal
        open={authOpen}
        intent="cart"
        nextPath={pathname || "/"}
        onClose={() => setAuthOpen(false)}
      />
    </div>
  );
}
