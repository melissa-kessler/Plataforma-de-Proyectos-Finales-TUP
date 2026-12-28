"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { usePathname } from "next/navigation";
import { BellIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";
import { Button } from "@/components/ui/Button";
import {
  notifyHeaderMenuOpen,
  subscribeHeaderMenuOpen,
} from "./header-menus";

export type NotificationTone =
  | "brand"
  | "success"
  | "review"
  | "observed"
  | "rejected"
  | "neutral";

export type NotificationItem = {
  id: string;
  title: string;
  text: string;
  time: string;
  read?: boolean;
  href?: string;
  tone?: NotificationTone;
};

export type NotificationBellProps = {
  items: NotificationItem[];
  unreadCount?: number;
  loading?: boolean;
  error?: string | null;
  markingAllRead?: boolean;
  onOpenChange?: (open: boolean) => void;
  onRetry?: () => void;
  onMarkAllRead?: () => void;
  onItemClick?: (item: NotificationItem) => void;
};

const TONE_DOT: Record<NotificationTone, string> = {
  brand: "bg-brand",
  success: "bg-approved-fg",
  review: "bg-review-fg",
  observed: "bg-observed-fg",
  rejected: "bg-rejected-fg",
  neutral: "bg-line-field",
};

/** Campanita con contador y desplegable de notificaciones internas. */
export function NotificationBell({
  items,
  unreadCount,
  loading = false,
  error = null,
  markingAllRead = false,
  onOpenChange,
  onRetry,
  onMarkAllRead,
  onItemClick,
}: NotificationBellProps) {
  const pathname = usePathname();
  const menuId = useId();
  const panelId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [open, setOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [panelPos, setPanelPos] = useState({ top: 76, maxListHeight: 360 });
  const openRef = useRef(false);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (open) {
      setOpen(false);
    }
  }

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const unread = unreadCount ?? items.filter((i) => !i.read).length;
  const badgeLabel = unread > 99 ? "99+" : String(unread);
  const ariaLabel =
    unread === 1
      ? "Notificaciones, 1 sin leer"
      : `Notificaciones, ${unread} sin leer`;

  const computePanelPos = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return { top: 76, maxListHeight: 360 };
    const top = Math.max(12, Math.min(rect.bottom + 10, window.innerHeight - 160));
    const maxListHeight = Math.max(
      160,
      Math.min(420, window.innerHeight - top - 88),
    );
    return { top, maxListHeight };
  };

  const setOpenState = (next: boolean) => {
    if (openRef.current === next) return;
    openRef.current = next;
    if (next) {
      setPanelPos(computePanelPos());
      notifyHeaderMenuOpen(menuId);
    }
    setOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;

    const close = () => {
      openRef.current = false;
      setOpen(false);
      onOpenChange?.(false);
    };
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        close();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
      }
    };
    const onViewportChange = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (!rect) return;
      if (window.innerWidth < 768 && rect.bottom < 0) {
        close();
        return;
      }
      setPanelPos(computePanelPos());
    };
    const unsubscribe = subscribeHeaderMenuOpen(menuId, close);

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
  }, [menuId, open, onOpenChange]);

  const panelStyle = {
    "--bell-top": `${panelPos.top}px`,
    "--bell-max-h": `${panelPos.maxListHeight}px`,
  } as CSSProperties;

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpenState(!openRef.current)}
        className="relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-field bg-white p-0 text-brand transition-colors hover:border-brand hover:bg-brand-tint sm:size-12"
      >
        <BellIcon className="size-5 sm:size-6" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-[5px] text-xs font-bold text-white"
          >
            {badgeLabel}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Notificaciones"
          style={panelStyle}
          className="fixed inset-x-4 top-[var(--bell-top)] z-50 ml-auto max-w-[400px] overflow-hidden rounded-card border border-line bg-white shadow-pop md:absolute md:inset-x-auto md:top-[58px] md:right-0 md:w-[400px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3.5 sm:px-5 sm:py-4">
            <b className="text-lg text-ink">Notificaciones</b>
            {onMarkAllRead && unread > 0 && (
              <button
                type="button"
                disabled={markingAllRead}
                onClick={onMarkAllRead}
                className="cursor-pointer py-1.5 text-sm font-semibold text-brand hover:underline disabled:cursor-not-allowed disabled:opacity-60"
              >
                {markingAllRead ? "Marcando…" : "Marcar todas como leídas"}
              </button>
            )}
          </div>

          <div className="max-h-[min(var(--bell-max-h),calc(100dvh-160px))] overflow-y-auto md:max-h-[420px]">
            {error && items.length > 0 && (
              <div
                role="alert"
                className="border-t border-line-soft bg-observed-bg/60 px-5 py-3 text-sm text-observed-fg"
              >
                {error}
              </div>
            )}

            {loading && items.length === 0 && (
              <div
                aria-busy="true"
                aria-label="Cargando notificaciones"
                className="divide-y divide-line-soft border-t border-line-soft"
              >
                {[1, 2, 3].map((row) => (
                  <div
                    key={row}
                    className="flex animate-pulse items-start gap-3 px-4 py-4 sm:px-5"
                  >
                    <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-line" />
                    <span className="flex-1 space-y-2">
                      <span className="block h-4 w-3/4 rounded bg-line" />
                      <span className="block h-3.5 w-full rounded bg-line-soft" />
                      <span className="block h-3 w-20 rounded bg-line-soft" />
                    </span>
                  </div>
                ))}
              </div>
            )}

            {!loading && error && items.length === 0 && (
              <div
                role="alert"
                className="flex flex-col items-center gap-3 border-t border-line-soft p-6 text-center"
              >
                <p className="text-sm text-ink-muted">{error}</p>
                {onRetry && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onRetry}
                  >
                    Reintentar
                  </Button>
                )}
              </div>
            )}

            {!loading && !error && items.length === 0 && (
              <p className="border-t border-line-soft p-6 text-center text-ink-muted">
                No tenés notificaciones.
              </p>
            )}

            {items.map((n) => {
              const dotClass = n.read
                ? "bg-line-field"
                : TONE_DOT[n.tone ?? "brand"];
              const body = (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 size-2.5 shrink-0 rounded-full",
                      dotClass,
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block break-words text-[15px] leading-snug",
                        n.read
                          ? "font-medium text-ink-soft"
                          : "font-semibold text-ink",
                      )}
                    >
                      {n.title}
                    </span>
                    <span className="mt-0.5 block break-words text-sm leading-[1.45] text-ink-muted">
                      {n.text}
                    </span>
                    <span className="mt-1 block text-[13px] text-ink-faint">
                      {n.time}
                    </span>
                  </span>
                </>
              );
              const cls = cn(
                "flex w-full items-start gap-3 border-t border-line-soft px-4 py-3.5 text-left transition-colors sm:px-5 sm:py-4",
                n.read
                  ? "bg-white hover:bg-brand-wash/60"
                  : "bg-brand-wash/45 hover:bg-brand-wash",
              );
              const handleSelect = () => {
                onItemClick?.(n);
                setOpenState(false);
              };

              return n.href ? (
                <AppLink
                  key={n.id}
                  href={n.href}
                  className={cls}
                  onClick={handleSelect}
                >
                  {body}
                </AppLink>
              ) : (
                <button
                  key={n.id}
                  type="button"
                  className={cn(cls, "cursor-pointer")}
                  onClick={handleSelect}
                >
                  {body}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
