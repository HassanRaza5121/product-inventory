import type { ReactNode } from "react";
import { buttonStyles } from "./buttonStyles";
import type { ButtonVariant } from "./buttonStyles";

// DAY 2 RECAP: typed props, optional props with defaults.
interface ButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  type?: "button" | "submit";
  disabled?: boolean;
  ariaLabel?: string; // a spoken name for icon-only buttons
  onClick?: () => void;
}

function Button({ children, variant = "primary", type = "button", disabled = false, ariaLabel, onClick }: ButtonProps) {
  return (
    <button type={type} disabled={disabled} aria-label={ariaLabel} onClick={onClick} className={buttonStyles(variant)}>
      {children}
    </button>
  );
}

export default Button;