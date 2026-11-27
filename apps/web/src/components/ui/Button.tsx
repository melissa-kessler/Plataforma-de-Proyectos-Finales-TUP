import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AppLink } from "./AppLink";

export type ButtonVariant = "primary" | "outline" | "white" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const BASE =
  "inline-flex cursor-pointer select-none items-center justify-center gap-2.5 rounded-field border-[1.5px] border-transparent font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50";

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 text-[15px]",
  md: "min-h-12 px-6 py-3.5 text-base",
  lg: "min-h-13 px-8 py-3.5 text-base",
  icon: "size-11 p-0 text-base",
};

const VARIANTS: Record<ButtonVariant, string> = {
  /** Acción principal (rosa sólido). */
  primary: "bg-brand text-white hover:bg-brand-dark",
  /** Acción secundaria (borde rosa). */
  outline: "border-brand bg-white text-brand hover:bg-brand-tint",
  /** Sobre fondos oscuros / hero. */
  white: "bg-white text-ink hover:bg-brand-tint",
  /** Transparente con borde blanco, sobre hero. */
  ghost: "border-white/75 bg-transparent text-white hover:bg-white/10",
  /** Acción terciaria / destructiva suave (ej. "Rechazar"). */
  link: "min-h-0 border-0 bg-transparent px-0 py-0 text-brand-deep underline hover:text-brand",
};

type Shared = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

type AsLink = Shared & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;
type AsButton = Shared & { href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>;
export type ButtonProps = AsLink | AsButton;

/**
 * Botón. Si recibe `href` se renderiza como enlace (interno o externo),
 * si no, como <button type="button"> (usá type="submit" en formularios).
 */
export function Button({
  variant = "primary",
  size = "md",
  fullWidth,
  leftIcon,
  rightIcon,
  className,
  children,
  href,
  ...rest
}: ButtonProps) {
  const classes = cn(BASE, SIZES[size], VARIANTS[variant], fullWidth && "w-full", className);
  const content = (
    <>
      {leftIcon}
      {children}
      {rightIcon}
    </>
  );

  if (href !== undefined) {
    return (
      <AppLink href={href} className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {content}
      </AppLink>
    );
  }
  return (
    <button type="button" className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {content}
    </button>
  );
}
