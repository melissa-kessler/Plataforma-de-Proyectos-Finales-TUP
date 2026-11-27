import { cn } from "@/lib/cn";
import { AppLink } from "./AppLink";

export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbProps = {
  items: BreadcrumbItem[];
  /** "onHero": sobre el degradé rosa. "light": sobre fondo blanco. */
  tone?: "onHero" | "light";
  className?: string;
};

export function Breadcrumb({ items, tone = "onHero", className }: BreadcrumbProps) {
  const hero = tone === "onHero";
  return (
    <nav aria-label="Ruta de navegación" className={cn("text-base", hero ? "text-white/85" : "text-ink-muted", className)}>
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden="true">›</span>}
              {item.href && !last ? (
                <AppLink href={item.href} className={cn("hover:underline", !hero && "font-semibold text-brand")}>
                  {item.label}
                </AppLink>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn(last && hero && "font-semibold text-white")}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
