"use client";

import { useRouter } from "next/navigation";

export function OrderStatusActions({
  id,
  orderStatus,
  paymentStatus,
}: {
  id: string;
  orderStatus: string;
  paymentStatus: string;
}) {
  const router = useRouter();

  async function update(patch: Record<string, string>) {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        className="rounded-full border border-[var(--border-gold)] bg-black/40 px-3 py-1.5 text-xs"
        value={orderStatus}
        onChange={(e) => update({ orderStatus: e.target.value })}
      >
        {["pending", "processing", "shipped", "delivered", "cancelled", "refunded"].map(
          (s) => (
            <option key={s} value={s}>
              {s}
            </option>
          )
        )}
      </select>
      <select
        className="rounded-full border border-[var(--border-gold)] bg-black/40 px-3 py-1.5 text-xs"
        value={paymentStatus}
        onChange={(e) => update({ paymentStatus: e.target.value })}
      >
        {["pending", "paid", "failed", "refunded"].map((s) => (
          <option key={s} value={s}>
            pay:{s}
          </option>
        ))}
      </select>
    </div>
  );
}
