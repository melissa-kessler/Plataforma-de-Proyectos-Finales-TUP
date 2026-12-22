"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SITE } from "@/constants";
import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Container } from "./Container";
import {
  notifyHeaderMenuOpen,
  subscribeHeaderMenuOpen,
} from "./header-menus";

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <AppLink href={href} className="flex items-center">
      <Image
        src={SITE.logo.src}
        alt={`${SITE.name}, inicio`}
        width={SITE.logo.width}
        height={SITE.logo.height}
        priority
        className="h-7 w-auto object-contain object-left sm:h-11 lg:h-14"
      />
    </AppLink>
  );
}

export type NavItem = { label: string; href: string; active?: boolean };

export function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: ReactNode;
}) {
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
  const pathname = usePathname();
  const menuId = useId();
  const mobileNavId = useId();
  const headerRef = useRef<HTMLElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (menuOpen) {
      setMenuOpen(false);
    }
  }

  const hasLinks = links.length > 0;

  useEffect(() => {
    if (!menuOpen) return;

    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    const unsubscribe = subscribeHeaderMenuOpen(menuId, () => {
      setMenuOpen(false);
    });

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      unsubscribe();
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuId, menuOpen]);

  const toggleMenu = () => {
    const next = !menuOpen;
    setMenuOpen(next);
    if (next) {
      notifyHeaderMenuOpen(menuId);
    }
  };

  return (
    <header ref={headerRef} className="relative bg-brand-wash">
      <Container className="flex min-h-[72px] items-center justify-between gap-3 px-4 py-3 sm:min-h-[84px] sm:gap-6 sm:px-6 lg:min-h-[100px] lg:gap-8 lg:py-0">
        <div className="shrink-0">{logo ?? <BrandLogo />}</div>

        <div className="flex min-w-0 items-center gap-2 sm:gap-4 lg:gap-8">
          {hasLinks && (
            <nav
              aria-label="Principal"
              className="hidden items-center gap-7 lg:flex xl:gap-8"
            >
              {links.map((l) => (
                <NavLink key={l.href + l.label} href={l.href} active={l.active}>
                  {l.label}
                </NavLink>
              ))}
            </nav>
          )}

          {children && (
            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              {children}
            </div>
          )}

          {hasLinks && (
            <button
              type="button"
              aria-label={
                menuOpen
                  ? "Cerrar menú de navegación"
                  : "Abrir menú de navegación"
              }
              aria-expanded={menuOpen}
              aria-controls={mobileNavId}
              onClick={toggleMenu}
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-field bg-white text-ink-nav transition-colors hover:border-brand hover:bg-brand-tint hover:text-brand sm:size-11 lg:hidden"
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          )}
        </div>
      </Container>

      {hasLinks && menuOpen && (
        <nav
          id={mobileNavId}
          aria-label="Navegación móvil"
          className="border-t border-line bg-white shadow-pop lg:hidden"
        >
          <Container className="flex flex-col gap-1 px-4 py-3 sm:px-6">
            {links.map((l) => (
              <AppLink
                key={l.href + l.label}
                href={l.href}
                aria-current={l.active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex min-h-11 items-center rounded-field px-3 py-2 text-base font-medium transition-colors",
                  l.active
                    ? "bg-brand-tint font-semibold text-brand"
                    : "text-ink-nav hover:bg-brand-wash hover:text-brand",
                )}
              >
                {l.label}
              </AppLink>
            ))}
          </Container>
        </nav>
      )}
    </header>
  );
}
