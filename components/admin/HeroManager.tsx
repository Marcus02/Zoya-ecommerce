"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

type Slide = {
  _id: string;
  image: string;
  title?: string;
  subtitle?: string;
  isActive: boolean;
  sortOrder: number;
};

export function HeroManager({ initial }: { initial: Slide[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);

  async function uploadFile(file: File) {
    setUploading(true);
    setError(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error || "Upload failed");
      return;
    }
    setImage(data.url);
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!image) {
      setError("Upload or paste an image URL first.");
      return;
    }
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/hero", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image,
        title: form.get("title"),
        subtitle: form.get("subtitle"),
        sortOrder: Number(form.get("sortOrder") || 0),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed");
      return;
    }
    setImage("");
    e.currentTarget.reset();
    router.refresh();
  }

  async function toggle(slide: Slide) {
    await fetch(`/api/hero/${slide._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !slide.isActive }),
    });
    router.refresh();
  }

  async function remove(id: string) {
    if (!confirm("Delete this hero image?")) return;
    await fetch(`/api/hero/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-2xl border border-[var(--border-gold)] bg-[var(--panel-bg)] p-5"
      >
        <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
          Add hero background
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <Input name="title" label="Title (optional)" placeholder="Zoya" />
          <Input name="sortOrder" label="Sort order" type="number" defaultValue={0} />
        </div>
        <Input
          name="subtitle"
          label="Subtitle (optional)"
          placeholder="Curated modern luxury"
        />

        <div className="space-y-3">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadFile(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? "Uploading…" : "Upload image"}
          </Button>
          <Input
            label="Or image URL"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://... or /uploads/..."
          />
          {image ? (
            <div className="h-36 w-full overflow-hidden rounded-xl border border-[var(--border-gold)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="h-full w-full object-cover" />
            </div>
          ) : null}
        </div>

        {error ? <p className="auth-alert auth-alert-error">{error}</p> : null}
        <Button type="submit" disabled={loading || uploading}>
          {loading ? "Saving…" : "Add to carousel"}
        </Button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {initial.map((slide) => (
          <div
            key={slide._id}
            className="overflow-hidden rounded-2xl border border-[var(--border-gold)] bg-[var(--panel-bg)]"
          >
            <div className="aspect-[16/10] bg-[var(--card-bg)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slide.image} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm text-[var(--gold-soft)]">
                  {slide.title || "Hero slide"}
                </p>
                <Badge tone={slide.isActive ? "success" : "muted"}>
                  {slide.isActive ? "Active" : "Hidden"}
                </Badge>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="text-xs uppercase tracking-[0.14em] text-[var(--gold)]"
                  onClick={() => toggle(slide)}
                >
                  Toggle
                </button>
                <button
                  type="button"
                  className="text-xs uppercase tracking-[0.14em] text-[#f0b4b4]"
                  onClick={() => remove(slide._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {initial.length === 0 ? (
          <p className="text-[var(--muted)] sm:col-span-2 lg:col-span-3">
            No hero images yet. Add some above — homepage will use fallbacks until then.
          </p>
        ) : null}
      </div>
    </div>
  );
}
