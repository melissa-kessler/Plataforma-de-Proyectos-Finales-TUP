import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/Breadcrumb";
import { Container } from "./Container";

export type HeroSize = "sm" | "md" | "lg";

const SIZES: Record<HeroSize, { pad: string; title: string; desc: string }> = {
  sm: { pad: "pt-8 pb-11", title: "text-5xl leading-[1.1] tracking-[-1px]", desc: "text-xl" },
  md: { pad: "pt-9 pb-14", title: "text-[56px] leading-[1.08] tracking-[-1.2px]", desc: "text-[22px]" },
  lg: { pad: "pt-12 pb-20", title: "text-[64px] leading-[1.05] tracking-[-1.5px]", desc: "text-2xl" },
};

export type HeroProps = {
  title: ReactNode;
  description?: ReactNode;
  breadcrumb?: BreadcrumbItem[];
  /** Elemento opcional a la izquierda del título y descripción (ej. avatar). */
  leading?: ReactNode;
  /** Chips o insignias sobre el título (carrera, promoción, estado). */
  badges?: ReactNode;
  /** Botones bajo la descripción. */
  actions?: ReactNode;
  /** Contenido extra bajo la descripción (ej. buscador). */
  children?: ReactNode;
  /** Columna derecha opcional (ilustración, avatar, acciones). */
  aside?: ReactNode;
  size?: HeroSize;
};

/** Cabecera de página con degradé de marca. */
export function Hero({ title, description, breadcrumb, leading, badges, actions, children, aside, size = "md" }: HeroProps) {
  const s = SIZES[size];
  const content = (
    <>
      {badges && <div className={cn(leading ? "mb-3" : "mt-7", "flex flex-wrap gap-2.5")}>{badges}</div>}
      <h1 className={cn(!leading && "mt-5", "font-bold", s.title)}>{title}</h1>
      {description && (
        <p className={cn(leading ? "mt-3" : "mt-4", "max-w-[760px] leading-normal text-white/90", s.desc)}>
          {description}
        </p>
      )}
      {children && <div className="mt-8">{children}</div>}
      {actions && <div className="mt-10 flex flex-wrap gap-4">{actions}</div>}
    </>
  );

  return (
    <section className="bg-hero text-white">
      <Container className={cn("flex flex-wrap items-center gap-12", leading && "justify-between", s.pad)}>
        <div className="min-w-0 flex-[1_1_560px]">
          {breadcrumb && <Breadcrumb items={breadcrumb} />}
          {leading ? (
            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="shrink-0">{leading}</div>
              <div className="min-w-0">{content}</div>
            </div>
          ) : (
            content
          )}
        </div>
        {aside && <div className="min-w-0 flex-[0_1_440px]">{aside}</div>}
      </Container>
    </section>
  );
}
