import type { ReactNode } from "react";

export type IconName = "search" | "plus" | "pencil" | "trash" | "refresh" | "alert" | "inbox" | "chevronLeft" | "chevronRight" | "arrowLeft" | "package";

// DAY 6 RECAP: a lookup table from icon name to the SVG shapes that draw it.
const shapes: Record<IconName, ReactNode> = {
  search: (<><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
  pencil: (<><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></>),
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3" />,
  refresh: <path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />,
  alert: (<><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></>),
  inbox: <path d="M4 13l2-8h12l2 8M4 13v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5M4 13h4l1 2h6l1-2h4" />,
  chevronLeft: <path d="M15 6l-6 6 6 6" />,
  chevronRight: <path d="M9 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M12 5l-7 7 7 7" />,
  package: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM4 7.5l8 4.5 8-4.5M12 12v9" />,
};

interface IconProps {
  name: IconName;
  className?: string; // size and color classes
}

function Icon({ name, className = "size-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {shapes[name]}
    </svg>
  );
}

export default Icon;