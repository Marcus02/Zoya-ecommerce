"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { CLOTHING_SIZES, SHOE_SIZES, type SizeStock } from "@/lib/sizes";

type Category = { _id: string; name: string };

type ProductFormProps = {
  categories: Category[];
  mode?: "create" | "edit";
  initial?: {
    _id?: string;
    title?: string;
    description?: string;
    price?: number;
    compareAtPrice?: number;
    stock?: number;
    sku?: string;
    categoryId?: string;
    images?: string[];
    tags?: string[];
    status?: string;
    sizes?: SizeStock[];
  };
  apiBase?: string;
  redirectTo?: string;
};

const selectClass =
  "w-full rounded-[0.9rem] border border-[var(--border-gold)] bg-[#121212] px-4 py-3 text-[#f4efe4] outline-none focus:border-[rgba(198,167,94,0.7)]";

const optionClass = "bg-[#121212] text-[#f4efe4]";

const MAX_IMAGES = 8;

export function ProductForm({
  categories,
  mode = "create",
  initial,
  apiBase = "/api/products",
  redirectTo = "/admin/products",
}: ProductFormProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<string[]>(initial?.images || []);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [sizePreset, setSizePreset] = useState<"clothing" | "shoes">(
    (initial?.sizes || []).some((s) => /^\d+$/.test(s.label)) ? "shoes" : "clothing"
  );
  const [sizeStock, setSizeStock] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const s of initial?.sizes || []) {
      map[String(s.label).toUpperCase()] = Number(s.stock || 0);
    }
    return map;
  });

  const sizeLabels = useMemo(
    () => (sizePreset === "shoes" ? [...SHOE_SIZES] : [...CLOTHING_SIZES]),
    [sizePreset]
  );

  const sizeTotal = sizeLabels.reduce(
    (sum, label) => sum + Number(sizeStock[label] || 0),
    0
  );

  async function uploadOne(file: File) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data.url as string;
  }

  async function onFilesSelected(fileList: FileList | null) {
    if (!fileList?.length) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setError(`Maximum ${MAX_IMAGES} images per product.`);
      return;
    }

    const files = Array.from(fileList)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, remaining);

    if (!files.length) {
      setError("Please choose image files.");
      return;
    }

    setError(null);
    setUploading(true);
    const uploaded: string[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        setUploadProgress(`Uploading ${i + 1} of ${files.length}…`);
        uploaded.push(await uploadOne(files[i]));
      }
      setImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      setUploadProgress("");
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((i) => i !== url));
  }

  function makePrimary(url: string) {
    setImages((prev) => [url, ...prev.filter((i) => i !== url)]);
  }

  function moveImage(url: string, dir: -1 | 1) {
    setImages((prev) => {
      const idx = prev.indexOf(url);
      if (idx < 0) return prev;
      const next = idx + dir;
      if (next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[next]] = [copy[next], copy[idx]];
      return copy;
    });
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const sizes = sizeLabels.map((label) => ({
      label,
      stock: Math.max(0, Number(sizeStock[label] || 0)),
    }));

    const payload = {
      title: String(form.get("title") || ""),
      description: String(form.get("description") || ""),
      price: Number(form.get("price")),
      compareAtPrice: form.get("compareAtPrice")
        ? Number(form.get("compareAtPrice"))
        : undefined,
      stock: sizeTotal,
      sku: String(form.get("sku") || ""),
      categoryId: String(form.get("categoryId") || "") || null,
      tags: String(form.get("tags") || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      images,
      sizes,
      status: String(form.get("status") || "live"),
    };

    const url = mode === "edit" && initial?._id ? `${apiBase}/${initial._id}` : apiBase;
    const method = mode === "edit" ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed");
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Input name="title" label="Title" required defaultValue={initial?.title} />
      <Textarea
        name="description"
        label="Description"
        required
        defaultValue={initial?.description}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="price"
          label="Price (INR)"
          type="number"
          min={0}
          required
          defaultValue={initial?.price}
        />
        <Input
          name="compareAtPrice"
          label="Compare at"
          type="number"
          min={0}
          defaultValue={initial?.compareAtPrice}
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-[var(--border-gold)] bg-black/30 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              Sizes & stock
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Set stock per size. Total stock:{" "}
              <span className="text-[var(--gold-soft)]">{sizeTotal}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSizePreset("clothing")}
              className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
                sizePreset === "clothing"
                  ? "border-[var(--gold)] text-[var(--gold-soft)]"
                  : "border-[var(--border-gold)] text-[var(--muted)]"
              }`}
            >
              Apparel
            </button>
            <button
              type="button"
              onClick={() => setSizePreset("shoes")}
              className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] ${
                sizePreset === "shoes"
                  ? "border-[var(--gold)] text-[var(--gold-soft)]"
                  : "border-[var(--border-gold)] text-[var(--muted)]"
              }`}
            >
              Shoes
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          {sizeLabels.map((label) => (
            <label key={label} className="auth-field">
              <span>{label}</span>
              <input
                type="number"
                min={0}
                value={sizeStock[label] ?? 0}
                onChange={(e) =>
                  setSizeStock((prev) => ({
                    ...prev,
                    [label]: Math.max(0, Number(e.target.value || 0)),
                  }))
                }
              />
            </label>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="sku" label="SKU" defaultValue={initial?.sku} />
        <label className="auth-field">
          <span>Category</span>
          <select
            name="categoryId"
            defaultValue={initial?.categoryId || ""}
            className={selectClass}
          >
            <option value="" className={optionClass}>
              Uncategorized
            </option>
            {categories.map((c) => (
              <option key={c._id} value={c._id} className={optionClass}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Input
        name="tags"
        label="Tags (comma separated)"
        defaultValue={(initial?.tags || []).join(", ")}
      />
      <label className="auth-field">
        <span>Status</span>
        <select
          name="status"
          defaultValue={initial?.status || "live"}
          className={selectClass}
        >
          <option value="live" className={optionClass}>
            Live
          </option>
          <option value="draft" className={optionClass}>
            Draft
          </option>
          <option value="pending" className={optionClass}>
            Pending
          </option>
          <option value="rejected" className={optionClass}>
            Rejected
          </option>
        </select>
      </label>

      <div className="space-y-4 rounded-2xl border border-[var(--border-gold)] bg-black/30 p-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
              Product images
            </p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Upload up to {MAX_IMAGES} photos (Flipkart-style). First image is the
              main cover.
            </p>
          </div>
          <p className="text-xs text-[var(--gold)]">
            {images.length}/{MAX_IMAGES}
          </p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => onFilesSelected(e.target.files)}
        />

        <button
          type="button"
          disabled={uploading || images.length >= MAX_IMAGES}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
          }}
          onDrop={(e) => {
            e.preventDefault();
            onFilesSelected(e.dataTransfer.files);
          }}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border-gold)] bg-[rgba(198,167,94,0.04)] px-4 py-10 text-center transition hover:border-[var(--gold)] hover:bg-[rgba(198,167,94,0.08)] disabled:opacity-50"
        >
          <span className="text-sm text-[var(--gold-soft)]">
            {uploading
              ? uploadProgress || "Uploading…"
              : "Click to add images, or drag & drop"}
          </span>
          <span className="text-xs text-[var(--muted)]">
            Select multiple files at once · JPG, PNG, WEBP · max 5MB each
          </span>
        </button>

        {images.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((url, index) => (
              <div
                key={url}
                className="group relative overflow-hidden rounded-xl border border-[var(--border-gold)] bg-[#121212]"
              >
                <div className="aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </div>
                {index === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-[var(--gold)] px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-[#1a1408]">
                    Main
                  </span>
                ) : null}
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-1 bg-gradient-to-t from-black/90 to-transparent p-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                  {index !== 0 ? (
                    <button
                      type="button"
                      className="rounded bg-black/70 px-2 py-1 text-[0.6rem] uppercase tracking-[0.1em] text-[var(--gold-soft)]"
                      onClick={() => makePrimary(url)}
                    >
                      Set main
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="rounded bg-black/70 px-2 py-1 text-[0.6rem] text-[var(--muted)]"
                    onClick={() => moveImage(url, -1)}
                    disabled={index === 0}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="rounded bg-black/70 px-2 py-1 text-[0.6rem] text-[var(--muted)]"
                    onClick={() => moveImage(url, 1)}
                    disabled={index === images.length - 1}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    className="ml-auto rounded bg-black/70 px-2 py-1 text-[0.6rem] uppercase tracking-[0.1em] text-[#f0b4b4]"
                    onClick={() => removeImage(url)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {error ? <p className="auth-alert auth-alert-error">{error}</p> : null}
      <Button type="submit" disabled={loading || uploading}>
        {loading ? "Saving…" : mode === "edit" ? "Update product" : "Create product"}
      </Button>
    </form>
  );
}
