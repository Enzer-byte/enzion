import { InputHTMLAttributes } from "react";
import { Check } from "lucide-react";
import { clsx } from "clsx";

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  const checkboxId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <label htmlFor={checkboxId} className="flex items-center gap-2 cursor-pointer select-none">
      <span className="relative inline-flex h-5 w-5 shrink-0">
        <input
          type="checkbox"
          id={checkboxId}
          className="peer sr-only"
          {...props}
        />
        <span
          className={clsx(
            "h-5 w-5 rounded-[6px] border-2 border-outline-variant bg-white transition-colors",
            "peer-checked:bg-primary-container peer-checked:border-primary-container",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-primary-container/40",
            className
          )}
        />
        <Check className="absolute left-0.5 top-0.5 h-4 w-4 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" strokeWidth={3} />
      </span>
      {label && <span className="text-body-md text-body-text">{label}</span>}
    </label>
  );
}

export function Radio({ label, className, id, ...props }: CheckboxProps) {
  const radioId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <label htmlFor={radioId} className="flex items-center gap-2 cursor-pointer select-none">
      <span className="relative inline-flex h-5 w-5 shrink-0">
        <input type="radio" id={radioId} className="peer sr-only" {...props} />
        <span
          className={clsx(
            "h-5 w-5 rounded-full border-2 border-outline-variant bg-white transition-colors",
            "peer-checked:border-primary-container peer-checked:border-[6px]",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-primary-container/40",
            className
          )}
        />
      </span>
      {label && <span className="text-body-md text-body-text">{label}</span>}
    </label>
  );
}
