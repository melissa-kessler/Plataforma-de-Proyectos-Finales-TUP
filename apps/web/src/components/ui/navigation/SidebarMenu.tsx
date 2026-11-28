import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";

export type SidebarItemProps = {
  label: string;
  active?: boolean;
  /** Contador (ej. proyectos pendientes). */
  badge?: number | string;
  href?: string;
  onClick?: () => void;
};

const base =
  "flex min-h-6 w-full cursor-pointer items-center justify-between gap-2.5 rounded-field px-4 py-3 text-left text-base font-medium transition-colors";

export function SidebarItem({ label, active, badge, href, onClick }: SidebarItemProps) {
  const classes = cn(base, active ? "bg-brand text-white" : "text-ink-nav hover:bg-brand-tint hover:text-brand");
  const content = (
    <>
      <span>{label}</span>
      {badge !== undefined && (
        <span className="rounded-full border border-line bg-white px-2.5 py-0.5 text-[13px] font-bold text-brand">{badge}</span>
      )}
    </>
  );
  if (href) {
    return (
      <AppLink href={href} className={classes} aria-current={active ? "page" : undefined}>
        {content}
      </AppLink>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes} aria-current={active ? "page" : undefined}>
      {content}
    </button>
  );
}

/** Menú lateral de los paneles Docente y Administrador. */
export function SidebarMenu({ children, label }: { children: ReactNode; label: string }) {
  return (
    <nav aria-label={label} className="flex flex-col gap-1.5">
      {children}
    </nav>
  );
}
