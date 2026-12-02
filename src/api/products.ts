import { ApiError, request } from "./client";
import { PAGE_SIZE, SORT_OPTIONS } from "../utils/productQuery";
import type { ProductQuery } from "../utils/productQuery";
import type { Product, ProductsResponse } from "../types/product";
import type { ProductInput } from "../utils/productForm";
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// DAY 7 RECAP: a runtime check for everything the UI relies on.
function isProduct(value: unknown): value is Product {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.category === "string" &&
    typeof value.price === "number" &&
    typeof value.discountPercentage === "number" &&
    typeof value.rating === "number" &&
    typeof value.stock === "number" &&
    typeof value.thumbnail === "string" &&
    Array.isArray(value.images)
  );
}

function isProductsResponse(value: unknown): value is ProductsResponse {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.products) &&
    value.products.every(isProduct) &&
    typeof value.total === "number" &&
    typeof value.skip === "number" &&
    typeof value.limit === "number"
  );
}

// GET one page of products. The query decides WHICH endpoint and WHICH parameters to use.
export async function getProducts(query: ProductQuery, signal?: AbortSignal): Promise<ProductsResponse> {
  const { search, category, sort, page } = query;

  // limit = page size, skip = how many products come before this page
  const params = new URLSearchParams({ limit: String(PAGE_SIZE), skip: String((page - 1) * PAGE_SIZE) });

  const { sortBy, order } = SORT_OPTIONS[sort];
  if (sortBy && order) {
    params.set("sortBy", sortBy); // which field to sort by
    params.set("order", order); // "asc" or "desc"
  }

  let path = "/products"; // the whole collection
  if (search !== "") {
    path = "/products/search"; // search wins over category: the API cannot combine them
    params.set("q", search);
  } else if (category !== "all") {
    path = `/products/category/${encodeURIComponent(category)}`; // encode, in case of odd characters
  }

  const data = await request(`${path}?${params}`, { signal });
  if (!isProductsResponse(data)) throw new ApiError("The server sent data in an unexpected format.", 0);
  return data;
}

// GET /products/category-list returns plain text names: ["beauty", "fragrances", ...]
function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export async function getCategories(signal?: AbortSignal): Promise<string[]> {
  const data = await request("/products/category-list", { signal });
  if (!isStringArray(data)) throw new ApiError("The server sent data in an unexpected format.", 0);
  return data;
}

// GET /products/5
export async function getProduct(id: number, signal?: AbortSignal): Promise<Product> {
  const data = await request(`/products/${id}`, { signal });
  if (!isProduct(data)) throw new ApiError("The server sent data in an unexpected format.", 0);
  return data;
}


// POST /products/add: the server answers with the new product's id.
export async function createProduct(input: ProductInput): Promise<{ product: Product; serverId: number }> {
  const data = await request("/products/add", { method: "POST", body: JSON.stringify(input) });
  if (!isRecord(data) || typeof data.id !== "number") throw new ApiError("The server sent data in an unexpected format.", 0);

  // The simulated server returns the SAME id every time, which would break React keys.
  // So we give our local copy its own unique id. A negative number can never clash with a real one.
  const product: Product = {
    ...input,
    id: -Date.now(),
    discountPercentage: 0,
    rating: 0,
    images: [],
    isLocal: true, // this product exists only on our screen
  };
  return { product, serverId: data.id };
}

// PATCH /products/5 with { price: 129 }. By REST convention:
//   PATCH sends ONLY the fields that change; PUT sends the WHOLE item.
// DummyJSON treats both as a merge (see the docs), so the method is a parameter you can switch to compare.
export async function updateProduct(id: number, changes: Partial<ProductInput>, method: "PATCH" | "PUT" = "PATCH"): Promise<void> {
  const data = await request(`/products/${id}`, { method, body: JSON.stringify(changes) });
  if (!isRecord(data) || data.id !== id) throw new ApiError("The server sent data in an unexpected format.", 0);
  // We do NOT use the rest of the response: this server forgets everything, so IT is not the truth. Our screen is.
}


// DELETE /products/5. DummyJSON answers with the product plus isDeleted: true.
export async function deleteProduct(id: number): Promise<void> {
  const data = await request(`/products/${id}`, { method: "DELETE" });
  if (!isRecord(data) || data.isDeleted !== true) throw new ApiError("The server did not confirm the deletion.", 0);
}