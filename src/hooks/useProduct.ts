import { useCallback, useEffect, useState } from "react";
import { getProduct } from "../api/products";
import { ApiError, isAbortError, toApiError } from "../api/client";
import type { FetchStatus } from "./useProducts";
import type { Product } from "../types/product";

interface Result {
  key: string;
  product: Product | null;
  error: ApiError | null;
}

interface UseProductResult {
  status: FetchStatus;
  product: Product | null;
  error: ApiError | null;
  retry: () => void;
}

// The same pattern as useProducts, for ONE product. A null id means "not a valid id".
export function useProduct(id: number | null): UseProductResult {
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);
  const key = `${id}|${attempt}`;

  useEffect(() => {
    if (id === null) return; // invalid id: never call the API
    const controller = new AbortController();
    getProduct(id, controller.signal)
      .then((product) => setResult({ key, product, error: null }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        setResult({ key, product: null, error: toApiError(error) });
      });
    return () => controller.abort();
  }, [id, key]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  // DAY 3 RECAP: Rules of Hooks. Every hook is above this early return.
  if (id === null) return { status: "error", product: null, error: new ApiError("This product id is not valid.", 404), retry };

  const current = result !== null && result.key === key ? result : null;
  const status: FetchStatus = current === null ? "loading" : current.error !== null ? "error" : "success";
  return { status, product: current?.product ?? null, error: current?.error ?? null, retry };
}