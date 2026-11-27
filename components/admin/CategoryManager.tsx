"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

type Category = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
};

export function CategoryManager({ initial }: { initial: Category[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function createCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description"),
        sortOrder: Number(form.get("sortOrder") || 0),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed");
      return;
    }
    e.currentTarget.reset();
    router.refresh();
  }

  async function toggleActive(cat: Category) {
    await fetch(`/api/categories/${cat._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !cat.isActive }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={createCategory} className="grid gap-4 rounded-2xl border border-[var(--border-gold)] bg-black/40 p-5 md:grid-cols-4">
        <Input name="name" label="Category name" required placeholder="Jewellery" />
        <Input name="description" label="Description" placeholder="Optional" />
        <Input name="sortOrder" label="Sort order" type="number" defaultValue={0} />
        <div className="flex items-end">
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Adding…" : "Add category"}
          </Button>
        </div>
      </form>
      {error ? <p className="auth-alert auth-alert-error">{error}</p> : null}

      <div className="overflow-hidden rounded-2xl border border-[var(--border-gold)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/50 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Slug</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {initial.map((cat) => (
              <tr key={cat._id} className="border-t border-[var(--border-gold)]/40">
                <td className="px-4 py-3 text-[var(--gold-soft)]">{cat.name}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{cat.slug}</td>
                <td className="px-4 py-3">
                  <Badge tone={cat.isActive ? "success" : "muted"}>
                    {cat.isActive ? "Active" : "Hidden"}
                  </Badge>
                </td>
                <td className="px-4 py-3 space-x-3">
                  <button
                    type="button"
                    className="text-xs uppercase tracking-[0.14em] text-[var(--gold)]"
                    onClick={() => toggleActive(cat)}
                  >
                    Toggle
                  </button>
                  <button
                    type="button"
                    className="text-xs uppercase tracking-[0.14em] text-[#f0b4b4]"
                    onClick={() => remove(cat._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {initial.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[var(--muted)]">
                  No categories yet. Create your first one above.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
