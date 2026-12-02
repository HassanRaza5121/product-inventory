import { useCallback, useEffect, useState } from "react";
import { getProducts } from "../api/products";
import type { ApiError } from "../api/client";
import type { ProductQuery } from "../utils/productQuery";
import type { ProductsResponse } from "../types/product";
import { isAbortError, toApiError } from "../api/client";
// What we remember: the result, and WHICH request it belongs to (the key).
interface Result {
  key: string;
  data: ProductsResponse | null;
  error: ApiError | null;
}

export type FetchStatus = "loading" | "error" | "success";

// NEW IN DAY 7: a custom hook that owns ONE kind of fetching: the list of products.
// "enabled = false" means "don't fetch yet" (used by the debounced search in Step 4).
export function useProducts(query: ProductQuery, enabled = true) {
  const [result, setResult] = useState<Result | null>(null); // the latest response or error
  const [attempt, setAttempt] = useState(0); // Retry adds 1, which changes the key
  const { search, category, sort, page } = query;
  const key = `${search}|${category}|${sort}|${page}|${attempt}`; // identifies THIS exact request

    useEffect(() => {
    if (!enabled) return;
    // NEW IN DAY 7: an AbortController can CANCEL a request while it is in flight.
    const controller = new AbortController();

    // We give fetch the controller's "signal". Calling controller.abort() makes that fetch reject.
    getProducts({ search, category, sort, page }, controller.signal)
      .then((data) => setResult({ key, data, error: null }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return; // we cancelled it on purpose: not an error, say nothing
        setResult({ key, data: null, error: toApiError(error) });
      });

    // DAY 5 RECAP: cleanup. It runs before the next request starts, and on unmount.
    return () => controller.abort(); // cancel the request that is no longer needed
  }, [enabled, key, search, category, sort, page]);

  // DERIVED, never stored (DAY 3 RECAP). The result counts only if it belongs to THIS request.
  const current = result !== null && result.key === key ? result : null;
  const status: FetchStatus = current === null ? "loading" : current.error !== null ? "error" : "success";
  const data = result?.data ?? null; // the last good data, even while the next page loads
  const error = current?.error ?? null;
  const isStale = status === "loading" && data !== null; // we are showing OLD data while loading new

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  // Lets the page change the loaded data after a create, edit or delete (Steps 6 to 8).
  const updateData = useCallback((updater: (current: ProductsResponse) => ProductsResponse) => {
    setResult((previous) => (previous !== null && previous.data !== null ? { ...previous, data: updater(previous.data) } : previous));
  }, []);

  return { status, data, error, isStale, retry, updateData };
}