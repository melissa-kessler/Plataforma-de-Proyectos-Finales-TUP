"use client";

import { useEffect, useRef, useState } from "react";
import { BellIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";
import { Button } from "@/components/ui/Button";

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
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  const unread = unreadCount ?? items.filter((i) => !i.read).length;
  const badgeLabel = unread > 99 ? "99+" : String(unread);
  const ariaLabel =
    unread === 1
      ? "Notificaciones, 1 sin leer"
      : `Notificaciones, ${unread} sin leer`;

  const setOpenState = (next: boolean) => {
    if (openRef.current === next) return;
    openRef.current = next;
    setOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        openRef.current = false;
        setOpen(false);
        onOpenChange?.(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        openRef.current = false;
        setOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpenState(!openRef.current)}
        className="relative flex size-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-field bg-white p-0 text-brand transition-colors hover:border-brand hover:bg-brand-tint"
      >
        <BellIcon />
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
          role="region"
          aria-label="Notificaciones"
          className="absolute top-[58px] right-0 z-30 w-[400px] max-w-[88vw] overflow-hidden rounded-card border border-line bg-white shadow-pop"
        >
          <div className="flex items-center justify-between gap-3 px-5 py-4">
            <b className="text-lg text-ink">Notificaciones</b>
            {onMarkAllRead && unread > 0 && (
              <button
                type="button"
                disabled={markingAllRead}
                onClick={onMarkAllRead}
                className="cursor-pointer py-2 text-sm font-semibold text-brand hover:underline disabled:cursor-not-allowed disabled:opacity-60"
              >
                {markingAllRead ? "Marcando…" : "Marcar todas como leídas"}
              </button>
            )}
          </div>

          <div className="max-h-[420px] overflow-y-auto">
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
                  <div key={row} className="flex animate-pulse items-start gap-3 px-5 py-4">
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
                        "block text-[15px] leading-snug",
                        n.read
                          ? "font-medium text-ink-soft"
                          : "font-semibold text-ink",
                      )}
                    >
                      {n.title}
                    </span>
                    <span className="mt-0.5 block text-sm leading-[1.45] text-ink-muted">
                      {n.text}
                    </span>
                    <span className="mt-1 block text-[13px] text-ink-faint">
                      {n.time}
                    </span>
                  </span>
                </>
              );
              const cls = cn(
                "flex w-full items-start gap-3 border-t border-line-soft px-5 py-4 text-left transition-colors",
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
