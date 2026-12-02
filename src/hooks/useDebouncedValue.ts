import { useEffect, useState } from "react";

// DAY 5 RECAP: returns the value only after it stops changing for "delay" ms.
export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay); // start waiting
    return () => clearTimeout(timer); // a new change cancels the old timer: THIS is the debounce
  }, [value, delay]);
  return debounced;
}