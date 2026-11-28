import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "@/components/ui/Eyebrow";

/** Encabezado de sección: sobretítulo opcional + título + acción a la derecha. */
export function SectionHeading({
  eyebrow,
  title,
  action,
  size = "lg",
  className,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", className)}>
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className={cn("font-bold", eyebrow && "mt-2", size === "lg" ? "text-[40px] tracking-[-0.8px]" : "text-[32px] tracking-[-0.6px]")}>
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
