// DAY 2 RECAP: a pure util. Input in, text out, no JSX, no state.
// 25 -> "$25.00". The currency is set in ONE place.
export function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}