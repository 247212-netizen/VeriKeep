import { cn } from "@/lib/utils";

export default function Field({ label, name, error, hint, children, className, required }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={name} className="label">
          {label} {required && <span className="text-accent-600">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${name}-error`} className={cn("field-error")}>
          {Array.isArray(error) ? error[0] : error}
        </p>
      )}
    </div>
  );
}
