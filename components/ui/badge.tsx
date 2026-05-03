import { cn } from "@/lib/utils";

type Variant = "default" | "success" | "warning" | "danger" | "info" | "outline";

const variantCls: Record<Variant, string> = {
  default: "bg-slate-100  text-slate-600  border-slate-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50   text-amber-700   border-amber-200",
  danger:  "bg-red-50     text-red-600     border-red-200",
  info:    "bg-blue-50    text-blue-700    border-blue-200",
  outline: "bg-transparent text-muted       border-border",
};

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight",
      variantCls[variant],
      className
    )}>
      {children}
    </span>
  );
}
