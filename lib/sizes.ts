export const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export const SHOE_SIZES = ["6", "7", "8", "9", "10", "11"] as const;

export type SizeStock = { label: string; stock: number };

export function normalizeSizes(input: unknown): SizeStock[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((row) => ({
      label: String((row as SizeStock)?.label || "").trim().toUpperCase(),
      stock: Math.max(0, Number((row as SizeStock)?.stock || 0)),
    }))
    .filter((row) => row.label);
}

export function availableSizeLabels(sizes?: SizeStock[]) {
  return (sizes || [])
    .filter((s) => Number(s.stock) > 0)
    .map((s) => s.label);
}
