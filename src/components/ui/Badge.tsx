import type { ReactNode } from "react";

export type BadgeTone = "brand" | "sky" | "emerald" | "amber" | "red" | "slate";

const tones: Record<BadgeTone, string> = {
  brand: "bg-brand-50 text-brand-700 ring-brand-600/20",
  sky: "bg-sky-50 text-sky-700 ring-sky-600/20",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  slate: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
}

// Badge knows nothing about products. The CALLER picks the tone.
function Badge({ children, tone = "slate" }: BadgeProps) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]}`}>
      {children}
    </span>
  );
}

export default Badge;