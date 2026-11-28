import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ChipVariant = "soft" | "onHero" | "solid";
export type ChipSize = "sm" | "md" | "lg";

const VARIANTS: Record<ChipVariant, string> = {
  soft: "bg-brand-tint text-brand-ink",
  onHero: "bg-white/15 text-white",
  solid: "bg-white text-brand-deep",
};

const SIZES: Record<ChipSize, string> = {
  sm: "px-3 py-1 text-[13px]",
  md: "px-3.5 py-1.5 text-sm",
  lg: "px-4 py-2 text-[15px]",
};

export type ChipProps = {
  children: ReactNode;
  variant?: ChipVariant;
  size?: ChipSize;
  /** Si se pasa, muestra el botón "×" para quitar el chip. */
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
};

/** Etiqueta redondeada: tecnologías, carrera, año, habilidades. */
export function Chip({
  children,
  variant = "soft",
  size = "sm",
  onRemove,
  removeLabel = "Quitar",
  className,
}: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-semibold",
        VARIANTS[variant],
        SIZES[size],
        onRemove && "gap-2 pr-2 pl-3.5",
        className,
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${removeLabel} ${typeof children === "string" ? children : ""}`.trim()}
          className="inline-flex size-[22px] cursor-pointer items-center justify-center rounded-full bg-white text-[13px] leading-none hover:bg-brand-wash"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </span>
  );
}
