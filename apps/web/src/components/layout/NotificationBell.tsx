"use client";

import { useEffect, useRef, useState } from "react";
import { BellIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { AppLink } from "@/components/ui/AppLink";

export type NotificationItem = {
  id: string;
  title: string;
  text: string;
  time: string;
  read?: boolean;
  href?: string;
};

export type NotificationBellProps = {
  items: NotificationItem[];
  onMarkAllRead?: () => void;
  onItemClick?: (item: NotificationItem) => void;
};

/** Campanita con contador y desplegable de notificaciones internas (alumno y docente). */
export function NotificationBell({ items, onMarkAllRead, onItemClick }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = items.filter((i) => !i.read).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={`Notificaciones, ${unread} sin leer`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="relative flex size-12 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-field bg-white p-0 text-brand hover:border-brand hover:bg-brand-tint"
      >
        <BellIcon />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-[5px] text-xs font-bold text-white">
            {unread}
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
            <b className="text-lg">Notificaciones</b>
            {onMarkAllRead && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="cursor-pointer py-2 text-sm font-semibold text-brand hover:underline"
              >
                Marcar todas como leídas
              </button>
            )}
          </div>
          {items.length === 0 && <p className="border-t border-line-soft p-6 text-center text-ink-muted">No tenés notificaciones.</p>}
          {items.map((n) => {
            const body = (
              <>
                <span aria-hidden="true" className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", n.read ? "bg-line-field" : "bg-brand")} />
                <span>
                  <span className="block text-[15px] leading-snug font-semibold">{n.title}</span>
                  <span className="mt-0.5 block text-sm leading-[1.45] text-ink-muted">{n.text}</span>
                  <span className="mt-1 block text-[13px] text-ink-faint">{n.time}</span>
                </span>
              </>
            );
            const cls = "flex w-full items-start gap-3 border-t border-line-soft px-5 py-4 text-left hover:bg-brand-wash";
            return n.href ? (
              <AppLink key={n.id} href={n.href} className={cls} onClick={() => onItemClick?.(n)}>
                {body}
              </AppLink>
            ) : (
              <button key={n.id} type="button" className={cn(cls, "cursor-pointer")} onClick={() => onItemClick?.(n)}>
                {body}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
