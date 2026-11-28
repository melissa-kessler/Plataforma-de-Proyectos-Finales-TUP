import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ContainerProps = HTMLAttributes<HTMLElement> & { as?: "div" | "section" | "main" | "header" | "footer" };

/** Contenedor centrado de 1264px con 24px de margen lateral. */
export function Container({ as = "div", className, ...rest }: ContainerProps) {
  const Tag: ElementType = as;
  return <Tag className={cn("mx-auto w-full max-w-wrap px-6", className)} {...rest} />;
}
