import { ApiError, request } from "./client";
import type { Product, ProductsResponse } from "../types/product";

// Small helper: "is this a non-null object?" Used by the checks below.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// NEW IN DAY 7: a RUNTIME CHECK. "value is Product" tells TypeScript: when this returns true,
// treat the value as a Product. We check the fields the UI cannot work without.
function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.category === "string" &&
    typeof value.price === "number" &&
    typeof value.stock === "number" &&
    typeof value.thumbnail === "string"
  );
}

function isProductsResponse(value: unknown): value is ProductsResponse {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.products) &&
    value.products.every(isProduct) && // EVERY product must pass the check
    typeof value.total === "number" &&
    typeof value.skip === "number" &&
    typeof value.limit === "number"
  );
}

interface GetProductsParams {
  limit: number; // page size
  skip: number; // how many to skip
  signal?: AbortSignal; // OPTIONAL: lets a caller cancel the request (Step 3)
}

// GET /products?limit=10&skip=0
export async function getProducts({ limit, skip, signal }: GetProductsParams): Promise<ProductsResponse> {
  // URLSearchParams builds and ENCODES the query string for us: "limit=10&skip=0"
  const query = new URLSearchParams({ limit: String(limit), skip: String(skip) });
  const data = await request(`/products?${query}`, { signal });

  // Do not trust the data. If the shape is wrong, fail loudly with a clear message.
  if (!isProductsResponse(data)) {
    throw new ApiError("The server sent data in an unexpected format.", 0);
  }
  return data; // from here on, TypeScript knows this is a ProductsResponse
}