"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { AppLink } from "@/components/ui/AppLink";
import {
  notifyHeaderMenuOpen,
  subscribeHeaderMenuOpen,
} from "./header-menus";

export type UserMenuProps = {
  name: string;
  logoutHref?: string;
  onLogout?: () => void;
};

/** Avatar + nombre + "Salir" en la barra de navegación autenticada. */
export function UserMenu({ name, logoutHref, onLogout }: UserMenuProps) {
  const pathname = usePathname();
  const menuId = useId();
  const popoverId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [popoverTop, setPopoverTop] = useState(80);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (open) {
      setOpen(false);
    }
  }

  const actionCls = "font-medium text-brand hover:underline";

  const computePopoverTop = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return 80;
    return Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - 120));
  };

  useEffect(() => {
    if (!open) return;

    const onDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onViewportChange = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 0 || window.innerWidth >= 640) {
        setOpen(false);
        return;
      }
      setPopoverTop(
        Math.max(12, Math.min(rect.bottom + 8, window.innerHeight - 120)),
      );
    };
    const unsubscribe = subscribeHeaderMenuOpen(menuId, () => {
      setOpen(false);
    });

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, { passive: true });
    return () => {
      unsubscribe();
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange);
    };
  }, [menuId, open]);

  const handleToggle = () => {
    const next = !open;
    if (next) {
      setPopoverTop(computePopoverTop());
      notifyHeaderMenuOpen(menuId);
    }
    setOpen(next);
  };

  const popoverStyle = {
    "--user-menu-top": `${popoverTop}px`,
  } as CSSProperties;

  return (
    <div ref={containerRef} className="relative">
      {/* Desktop y tablet (sm+) */}
      <div className="hidden items-center gap-3 border-l border-line-field pl-3 sm:flex">
        <Avatar name={name} tone="brand" className="size-10 shrink-0 lg:size-11" />
        <span className="min-w-0 text-[15px] leading-tight font-semibold">
          <span
            className="block max-w-[140px] truncate lg:max-w-[180px]"
            title={name}
          >
            {name}
          </span>
          {logoutHref ? (
            <AppLink href={logoutHref} className={actionCls}>
              Salir
            </AppLink>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className={`${actionCls} cursor-pointer`}
            >
              Salir
            </button>
          )}
        </span>
      </div>

      {/* Mobile (< sm) */}
      <div className="flex sm:hidden">
        <button
          ref={buttonRef}
          type="button"
          aria-label="Menú de usuario"
          aria-expanded={open}
          aria-controls={popoverId}
          onClick={handleToggle}
          className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-90"
        >
          <Avatar name={name} tone="brand" className="size-10" />
        </button>

        {open && (
          <div
            id={popoverId}
            role="region"
            aria-label="Menú de usuario"
            style={popoverStyle}
            className="fixed inset-x-4 top-[var(--user-menu-top)] z-50 ml-auto max-w-[260px] rounded-card border border-line bg-white p-4 shadow-pop sm:hidden"
          >
            <p className="break-words text-[15px] leading-snug font-semibold text-ink">
              {name}
            </p>
            <div className="mt-3 border-t border-line-soft pt-3">
              {logoutHref ? (
                <AppLink
                  href={logoutHref}
                  onClick={() => setOpen(false)}
                  className="flex min-h-10 w-full items-center justify-center rounded-field border border-line-field px-3 py-2 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-brand-tint"
                >
                  Salir
                </AppLink>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onLogout?.();
                  }}
                  className="flex min-h-10 w-full cursor-pointer items-center justify-center rounded-field border border-line-field px-3 py-2 text-sm font-semibold text-brand transition-colors hover:border-brand hover:bg-brand-tint"
                >
                  Salir
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
