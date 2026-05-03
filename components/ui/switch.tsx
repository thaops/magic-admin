"use client";
import { cn } from "@/lib/utils";

interface SwitchProps {
  checked:   boolean;
  onChange:  (checked: boolean) => void;
  label?:    string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <label className={cn(
      "flex items-center gap-2.5 cursor-pointer select-none",
      disabled && "opacity-40 pointer-events-none"
    )}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-1",
          checked ? "bg-primary" : "bg-slate-200"
        )}
      >
        <span className={cn(
          "pointer-events-none absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-4" : "translate-x-0"
        )} />
      </button>
      {label && <span className="text-sm text-ink">{label}</span>}
    </label>
  );
}
