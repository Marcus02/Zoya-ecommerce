"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";

type UserRow = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
};

export function UserActions({ users }: { users: UserRow[] }) {
  const router = useRouter();

  async function toggle(id: string, isActive: boolean) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive }),
    });
    router.refresh();
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-gold)]">
      <table className="w-full text-left text-sm">
        <thead className="bg-black/50 text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id} className="border-t border-[var(--border-gold)]/40">
              <td className="px-4 py-3 text-[var(--gold-soft)]">{u.name}</td>
              <td className="px-4 py-3 text-[var(--muted)]">{u.email}</td>
              <td className="px-4 py-3">
                <Badge tone={u.isActive ? "success" : "danger"}>
                  {u.isActive ? "Active" : "Banned"}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <button
                  className="text-xs uppercase tracking-[0.12em] text-[var(--gold)]"
                  onClick={() => toggle(u._id, !u.isActive)}
                >
                  {u.isActive ? "Ban" : "Unban"}
                </button>
              </td>
            </tr>
          ))}
          {users.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-[var(--muted)]">
                No customers yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
