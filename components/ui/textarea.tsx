import { cn } from "@/lib/utils";
import { forwardRef, type TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?:  string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-[13px] font-semibold text-slate-700 select-none">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-ink leading-relaxed",
            "border-slate-200 placeholder:text-slate-400",
            "transition-colors duration-150 resize-none",
            "focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/10",
            "disabled:opacity-50 disabled:bg-slate-50",
            error && "border-danger focus:ring-danger/10 focus:border-danger",
            className
          )}
          {...props}
        />
        {hint && !error && <p className="text-xs text-muted leading-relaxed">{hint}</p>}
        {error          && <p className="text-xs text-danger font-medium">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
