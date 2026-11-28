import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Grilla de tarjetas. "auto": se adapta (mín. 260px). 3: 1/2/3 columnas por breakpoint. */
export function ProjectGrid({
  children,
  columns = "auto",
  className,
}: {
  children: ReactNode;
  columns?: "auto" | 3;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-6",
        columns === "auto" ? "grid-cols-[repeat(auto-fill,minmax(260px,1fr))]" : "grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {children}
    </div>
  );
}
