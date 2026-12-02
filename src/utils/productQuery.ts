// CONTRACT FIRST: describe everything the list screen can ask for, before building any UI for it.

// DAY 5 RECAP: "as const" arrays are the single source for the dropdown AND the type.
export const sortKeys = ["default", "price-asc", "price-desc", "title-asc", "rating-desc", "stock-asc"] as const;
export type SortKey = (typeof sortKeys)[number];

export interface SortOption {
  label: string; // text in the dropdown
  sortBy?: string; // the API's field name (missing for "default")
  order?: "asc" | "desc";
}

// DAY 2 RECAP: a lookup table. Record forces one entry for every sort key.
export const SORT_OPTIONS: Record<SortKey, SortOption> = {
  default: { label: "Default order" },
  "price-asc": { label: "Price: low to high", sortBy: "price", order: "asc" },
  "price-desc": { label: "Price: high to low", sortBy: "price", order: "desc" },
  "title-asc": { label: "Name: A to Z", sortBy: "title", order: "asc" },
  "rating-desc": { label: "Rating: high to low", sortBy: "rating", order: "desc" },
  "stock-asc": { label: "Stock: low to high", sortBy: "stock", order: "asc" },
};

export const PAGE_SIZE = 10; // products per page

// Everything that decides WHICH products to fetch. If any of these changes, we need new data.
export interface ProductQuery {
  search: string; // "" means no search
  category: string; // a category slug, or "all"
  sort: SortKey;
  page: number; // starts at 1
}

export const DEFAULT_QUERY: ProductQuery = { search: "", category: "all", sort: "default", page: 1 };

// DAY 6 RECAP: type guard for a value that came from the URL. A URL can hold ANYTHING.
export function isSortKey(value: string | null): value is SortKey {
  return value !== null && (sortKeys as readonly string[]).includes(value);
}

// "3" -> 3. A missing, negative, decimal or text value becomes 1.
export function parsePage(value: string | null): number {
  const page = Number(value); // Number(null) is 0, Number("abc") is NaN
  return Number.isInteger(page) && page >= 1 ? page : 1;
}