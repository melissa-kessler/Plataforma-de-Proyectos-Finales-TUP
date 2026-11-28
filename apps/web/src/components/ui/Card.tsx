import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type CardPadding = "none" | "sm" | "md" | "lg";
export type CardTone = "default" | "tint";

const PADDING: Record<CardPadding, string> = { none: "", sm: "p-5", md: "p-7", lg: "p-9" };

/** Clases de tarjeta como función: útil para convertir un <a> entero en tarjeta clickeable. */
export function cardStyles({
  padding = "none",
  tone = "default",
  lift = false,
}: { padding?: CardPadding; tone?: CardTone; lift?: boolean } = {}): string {
  return cn(
    "rounded-card border border-line text-ink",
    tone === "tint" ? "bg-brand-wash" : "bg-white",
    PADDING[padding],
    lift && "transition duration-150 hover:-translate-y-0.5 hover:shadow-lift",
  );
}

export type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article" | "aside" | "li" | "form";
  padding?: CardPadding;
  tone?: CardTone;
  /** Eleva la tarjeta al pasar el mouse (tarjetas clickeables). */
  lift?: boolean;
};

export function Card({ as = "div", padding = "none", tone = "default", lift, className, ...rest }: CardProps) {
  const Tag: ElementType = as;
  return <Tag className={cn(cardStyles({ padding, tone, lift }), className)} {...rest} />;
}
