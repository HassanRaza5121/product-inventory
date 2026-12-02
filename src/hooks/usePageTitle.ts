import { useEffect } from "react";

// DAY 5 RECAP: an effect that syncs React with the browser tab title.
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `Hassan | Inventory`;
  }, [title]);
}