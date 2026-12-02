import type { BadgeTone } from "../components/ui/Badge"; // the allowed badge colors

// "mens-shirts" -> "Mens shirts"
export function formatCategory(slug: string): string {
  const text = slug.replace(/-/g, " "); // hyphens become spaces
  return text.charAt(0).toUpperCase() + text.slice(1); // capital first letter
}

// DAY 2 RECAP: a pure util returning what to SHOW. The caller decides how to draw it.
export function getStockStatus(stock: number): { label: string; tone: BadgeTone } {
  if (stock === 0) return { label: "Out of stock", tone: "red" };
  if (stock < 10) return { label: "Low stock", tone: "amber" };
  return { label: "In stock", tone: "emerald" };
}

// A URL param is text or undefined. Only whole numbers 1 or more are valid ids.
export function parseId(value: string | undefined): number | null {
  if (value === undefined || !/^\d+$/.test(value)) return null; // digits only
  const id = Number(value);
  return id >= 1 ? id : null;
}