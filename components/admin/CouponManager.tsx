"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

type Coupon = {
  _id: string;
  code: string;
  type: string;
  value: number;
  usedCount: number;
  maxUses: number;
  isActive: boolean;
};

export function CouponManager({ initial }: { initial: Coupon[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.get("code"),
        type: form.get("type"),
        value: Number(form.get("value")),
        minOrder: Number(form.get("minOrder") || 0),
        maxUses: Number(form.get("maxUses") || 1000),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed");
      return;
    }
    e.currentTarget.reset();
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={onSubmit}
        className="grid gap-4 rounded-2xl border border-[var(--border-gold)] bg-black/40 p-5 md:grid-cols-5"
      >
        <Input name="code" label="Code" required placeholder="ZOYA10" />
        <label className="auth-field">
          <span>Type</span>
          <select
            name="type"
            className="w-full rounded-[0.9rem] border border-[var(--border-gold)] bg-[rgba(255,255,255,0.02)] px-4 py-3"
          >
            <option value="percent">Percent</option>
            <option value="fixed">Fixed</option>
          </select>
        </label>
        <Input name="value" label="Value" type="number" required defaultValue={10} />
        <Input name="minOrder" label="Min order" type="number" defaultValue={0} />
        <div className="flex items-end">
          <Button type="submit" className="w-full">
            Create
          </Button>
        </div>
      </form>
      {error ? <p className="auth-alert auth-alert-error">{error}</p> : null}
      <div className="space-y-2">
        {initial.map((c) => (
          <div
            key={c._id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-gold)] px-4 py-3"
          >
            <div>
              <p className="text-[var(--gold-soft)]">{c.code}</p>
              <p className="text-xs text-[var(--muted)]">
                {c.type} · {c.value} · used {c.usedCount}/{c.maxUses}
              </p>
            </div>
            <Badge tone={c.isActive ? "success" : "muted"}>
              {c.isActive ? "Active" : "Off"}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
