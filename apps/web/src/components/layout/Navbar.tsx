import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";
import { Container } from "./Container";

export function BrandLogo({
  href = "/",
  lines = ["Proyectos Finales", "TUP"],
}: {
  href?: string;
  lines?: [string, string] | string[];
}) {
  return (
    <AppLink href={href} aria-label={`${lines.join(" ")}, inicio`} className="flex items-center gap-3.5">
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <circle cx="22" cy="22" r="20" stroke="#1F1F24" strokeWidth="3" />
        <path d="M22 10v24M11.6 16l20.8 12M11.6 28l20.8-12" stroke="#1F1F24" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="text-[30px] font-bold tracking-[-0.5px] text-ink">UTN.BA</span>
      <span aria-hidden="true" className="h-8 w-px bg-[#c9b5bc]" />
      <span className="text-[13px] leading-tight font-semibold text-[#3a2f35]">
        {lines.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </span>
    </AppLink>
  );
}

export type NavItem = { label: string; href: string; active?: boolean };

export function NavLink({ href, active, children }: { href: string; active?: boolean; children: ReactNode }) {
  return (
    <AppLink
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "border-b-2 px-0.5 py-2 text-base font-medium transition-colors hover:text-brand",
        active ? "border-brand text-brand" : "border-transparent text-ink-nav",
      )}
    >
      {children}
    </AppLink>
  );
}

export type NavbarProps = {
  links: NavItem[];
  logo?: ReactNode;
  /** Zona derecha tras los enlaces: <Button>Ingresar</Button>, <NotificationBell/> + <UserMenu/>. */
  children?: ReactNode;
};

/** Barra de navegación principal. Los enlaces cambian según el rol (público / alumno / docente / admin). */
export function Navbar({ links, logo, children }: NavbarProps) {
  return (
    <header className="bg-brand-wash">
      <Container className="flex min-h-[100px] flex-wrap items-center justify-between gap-x-8 gap-y-4">
        {logo ?? <BrandLogo />}
        <nav aria-label="Principal" className="flex flex-wrap items-center gap-8">
          {links.map((l) => (
            <NavLink key={l.href + l.label} href={l.href} active={l.active}>
              {l.label}
            </NavLink>
          ))}
          {children}
        </nav>
      </Container>
    </header>
  );
}
