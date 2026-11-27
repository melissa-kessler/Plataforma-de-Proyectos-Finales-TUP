import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";
import { Container } from "./Container";
import Image from "next/image";
import { SITE } from "@/constants";

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <AppLink href={href} className="flex items-center">
      <Image
        src={SITE.logo.src}
        alt={`${SITE.name}, inicio`}
        width={SITE.logo.width}
        height={SITE.logo.height}
        priority
        className="h-14 w-auto"
      />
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
