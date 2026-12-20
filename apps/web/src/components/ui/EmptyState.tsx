import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type EmptyStateProps = {
  title?: string;
  children: ReactNode;
  /** Ej.: <Button variant="outline">Limpiar filtros</Button> (RF-014). */
  action?: ReactNode;
  /** "inline": dentro de tablas. "block": ocupa su propio espacio. */
  variant?: "inline" | "block";
  className?: string;
};

export function EmptyState({ title, children, action, variant = "block", className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 p-10 text-center text-base text-ink-muted",
        variant === "inline" ? "border-t border-line-soft" : "rounded-card border border-dashed border-line-dashed bg-brand-wash",
        className,
      )}
    >
      {title && <p className="text-xl font-bold text-ink">{title}</p>}
      <p>{children}</p>
      {action}
    </div>
  );
}
