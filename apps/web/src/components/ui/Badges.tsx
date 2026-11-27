import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const NUMBER_SIZES = { sm: "size-7 text-[13px]", md: "size-10 text-base", lg: "size-12 text-xl" } as const;

/** Círculo numerado rosa (pasos de formulario, "Cómo funciona"). */
export function NumberBadge({
  n,
  size = "md",
  className,
}: {
  n: number | string;
  size?: keyof typeof NUMBER_SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white",
        NUMBER_SIZES[size],
        className,
      )}
    >
      {n}
    </span>
  );
}

/** Cuadrado redondeado con ícono (características destacadas). */
export function IconBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("flex size-14 shrink-0 items-center justify-center rounded-[14px] bg-brand-tint text-brand", className)}
    >
      {children}
    </span>
  );
}
