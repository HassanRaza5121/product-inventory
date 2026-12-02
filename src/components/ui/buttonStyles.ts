export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "dangerSolid";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-50";

// DAY 4 RECAP: WHOLE class strings in a lookup table, never built from pieces.
const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand-600 text-white shadow-sm hover:bg-brand-700",
  secondary: "border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50",
  ghost: "text-slate-600 hover:bg-slate-100",
  danger: "text-red-600 hover:bg-red-50",
  dangerSolid: "bg-red-600 text-white shadow-sm hover:bg-red-700",
};

// A plain function, so a <Link> can wear button styles too.
export function buttonStyles(variant: ButtonVariant = "primary"): string {
  return `${base} ${variants[variant]}`;
}