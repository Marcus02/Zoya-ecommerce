"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function CheckoutPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentMethod: form.get("paymentMethod"),
        couponCode: form.get("couponCode"),
        shippingAddress: {
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          line1: form.get("line1"),
          line2: form.get("line2"),
          city: form.get("city"),
          state: form.get("state"),
          postalCode: form.get("postalCode"),
          country: "India",
        },
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Checkout failed");
      return;
    }
    router.push(`/account/orders?placed=${data.order._id}`);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl text-[var(--gold-soft)]">
        Checkout
      </h1>
      <p className="text-sm text-[var(--muted)]">
        Razorpay comes later — place orders with Cash on Delivery for now.
      </p>
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-[var(--border-gold)] bg-black/40 p-6">
        <Input name="fullName" label="Full name" required />
        <Input name="phone" label="Phone" required />
        <Input name="line1" label="Address line 1" required />
        <Input name="line2" label="Address line 2" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input name="city" label="City" required />
          <Input name="state" label="State" required />
          <Input name="postalCode" label="PIN" required />
        </div>
        <Input name="couponCode" label="Coupon code (optional)" />
        <label className="auth-field">
          <span>Payment</span>
          <select
            name="paymentMethod"
            className="w-full rounded-[0.9rem] border border-[var(--border-gold)] bg-[rgba(255,255,255,0.02)] px-4 py-3"
            defaultValue="cod"
          >
            <option value="cod">Cash on Delivery</option>
            <option value="pay_later">Pay later</option>
          </select>
        </label>
        {error ? <p className="auth-alert auth-alert-error">{error}</p> : null}
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "Placing order…" : "Place order"}
        </Button>
      </form>
    </div>
  );
}
