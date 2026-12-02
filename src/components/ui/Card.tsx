import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode; // DAY 2 RECAP: the children prop. Card is only a frame.
  className?: string;
}

function Card({ children, className = "" }: CardProps) {
  return <section className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</section>;
}

export default Card;