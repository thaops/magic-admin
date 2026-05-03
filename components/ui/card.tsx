import { cn } from "@/lib/utils";
import { type ReactNode } from "react";

interface BoxProps { className?: string; children: ReactNode }

export function Card({ className, children }: BoxProps) {
  return (
    <div className={cn(
      "bg-white rounded-xl border border-slate-200/80 shadow-sm shadow-slate-200/60",
      className
    )}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children }: BoxProps) {
  return (
    <div className={cn("px-6 py-4 border-b border-slate-100", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children }: BoxProps) {
  return (
    <h2 className={cn("text-[15px] font-semibold text-ink tracking-tight", className)}>
      {children}
    </h2>
  );
}

export function CardDescription({ className, children }: BoxProps) {
  return (
    <p className={cn("text-sm text-muted mt-0.5 leading-relaxed", className)}>
      {children}
    </p>
  );
}

export function CardContent({ className, children }: BoxProps) {
  return (
    <div className={cn("px-6 py-5", className)}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children }: BoxProps) {
  return (
    <div className={cn("px-6 py-4 border-t border-slate-100 flex items-center gap-3 bg-slate-50/50 rounded-b-xl", className)}>
      {children}
    </div>
  );
}
