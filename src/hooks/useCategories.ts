import { useEffect, useState } from "react";
import { getCategories } from "../api/products";

// The category list is a NICE-TO-HAVE. If it fails, the filter just stays empty and the app still works.
export function useCategories(): string[] {
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal)
      .then(setCategories)
      .catch(() => {
        // intentionally quiet: a missing filter must not break the whole page
      });
    return () => controller.abort();
  }, []); // [] = fetch once, when the page opens

  return categories;
}