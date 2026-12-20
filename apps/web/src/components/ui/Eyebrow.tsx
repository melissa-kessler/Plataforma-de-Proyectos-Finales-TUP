import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type EyebrowProps = HTMLAttributes<HTMLElement> & {
  as?: "p" | "span" | "div" | "legend" | "label";
  /** "section": sobretítulo de sección. "label": rótulo de grupo de filtros/tarjetas. */
  variant?: "section" | "label";
  htmlFor?: string;
};

/** Texto corto en mayúsculas y color de marca (PROYECTOS APROBADOS, CARRERA, SOBRE MÍ…). */
export function Eyebrow({ as = "p", variant = "section", className, ...rest }: EyebrowProps) {
  const Tag: ElementType = as;
  return (
    <Tag
      className={cn(
        "text-sm font-bold text-brand uppercase",
        variant === "section" ? "tracking-[1.2px]" : "tracking-[.8px]",
        className,
      )}
      {...rest}
    />
  );
}
