import type { ReactNode } from "react";
import { labelClass } from "./fieldStyles";

interface FormFieldProps {
  id: string; // must match the input's id
  label: string;
  error?: string;
  children: ReactNode; // the input goes here (DAY 2 RECAP: composition)
  className?: string;
}

function FormField({ id, label, error, children, className = "" }: FormFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>{label}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default FormField;