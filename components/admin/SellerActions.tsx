"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";

type Seller = {
  _id: string;
  storeName: string;
  approvalStatus: string;
  commissionRate: number;
  email: string;
  name: string;
};

export function SellerActions({ sellers }: { sellers: Seller[] }) {
  const router = useRouter();

  async function update(id: string, approvalStatus: string) {
    await fetch("/api/admin/sellers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approvalStatus }),
    });
    router.refresh();
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-gold)]">
      <table className="w-full text-left text-sm">
        <thead className="bg-black/50 text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
          <tr>
            <th className="px-4 py-3">Store</th>
            <th className="px-4 py-3">Owner</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sellers.map((s) => (
            <tr key={s._id} className="border-t border-[var(--border-gold)]/40">
              <td className="px-4 py-3 text-[var(--gold-soft)]">{s.storeName}</td>
              <td className="px-4 py-3 text-[var(--muted)]">
                {s.name}
                <br />
                {s.email}
              </td>
              <td className="px-4 py-3">
                <Badge
                  tone={
                    s.approvalStatus === "approved"
                      ? "success"
                      : s.approvalStatus === "pending"
                        ? "gold"
                        : "danger"
                  }
                >
                  {s.approvalStatus}
                </Badge>
              </td>
              <td className="space-x-2 px-4 py-3">
                <button
                  className="text-xs uppercase tracking-[0.12em] text-[var(--gold)]"
                  onClick={() => update(s._id, "approved")}
                >
                  Approve
                </button>
                <button
                  className="text-xs uppercase tracking-[0.12em] text-[#f0b4b4]"
                  onClick={() => update(s._id, "rejected")}
                >
                  Reject
                </button>
                <button
                  className="text-xs uppercase tracking-[0.12em] text-[var(--muted)]"
                  onClick={() => update(s._id, "suspended")}
                >
                  Suspend
                </button>
              </td>
            </tr>
          ))}
          {sellers.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-[var(--muted)]">
                No sellers yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
