"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  NotificationBell,
  type NotificationItem,
  type NotificationTone,
} from "@/components";
import {
  getNotificationsAction,
  getUnreadNotificationsCountAction,
  markAllNotificationsAsReadAction,
  markNotificationAsReadAction,
} from "@/actions/notifications";
import { formatRelativeDate } from "@/lib/date";
import type { Notification, NotificationType } from "@/lib/notifications/types";

const POLL_INTERVAL_MS = 45_000;
const DROPDOWN_PAGE = 1;
const DROPDOWN_LIMIT = 10;

const TONE_BY_TYPE: Record<NotificationType, NotificationTone> = {
  user_pending: "review",
  account_approved: "success",
  project_submitted: "review",
  project_approved: "success",
  project_rejected: "rejected",
  project_observed: "observed",
};

function getSafeInternalLink(link: string | null): string | undefined {
  if (!link) return undefined;
  if (!link.startsWith("/") || link.startsWith("//") || link.startsWith("/\\")) {
    return undefined;
  }
  return link;
}

export function NotificationsBell({
  initialUnreadCount,
}: {
  initialUnreadCount: number;
}) {
  const pathname = usePathname();
  const [prevInitialCount, setPrevInitialCount] = useState(initialUnreadCount);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markingAllRead, setMarkingAllRead] = useState(false);
  const [nowMs, setNowMs] = useState(0);

  const lastPathnameRef = useRef(pathname);
  const pollInFlightRef = useRef(false);
  const sessionExpiredRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const loadSeqRef = useRef(0);
  const markingIdsRef = useRef<Set<string>>(new Set());

  if (initialUnreadCount !== prevInitialCount) {
    setPrevInitialCount(initialUnreadCount);
    setUnreadCount(initialUnreadCount);
  }

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const refreshUnreadCount = useCallback(async () => {
    if (
      sessionExpiredRef.current ||
      pollInFlightRef.current ||
      document.visibilityState === "hidden"
    ) {
      return;
    }

    pollInFlightRef.current = true;
    try {
      const result = await getUnreadNotificationsCountAction();
      if (result.ok) {
        setUnreadCount(Math.max(0, result.count));
      } else if (result.status === 401) {
        sessionExpiredRef.current = true;
        stopPolling();
      }
    } catch {
    } finally {
      pollInFlightRef.current = false;
    }
  }, [stopPolling]);

  const startPolling = useCallback(() => {
    stopPolling();
    if (sessionExpiredRef.current || document.visibilityState === "hidden") {
      return;
    }
    intervalRef.current = setInterval(() => {
      void refreshUnreadCount();
    }, POLL_INTERVAL_MS);
  }, [refreshUnreadCount, stopPolling]);

  useEffect(() => {
    startPolling();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refreshUnreadCount();
        startPolling();
      } else {
        stopPolling();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [refreshUnreadCount, startPolling, stopPolling]);

  useEffect(() => {
    if (lastPathnameRef.current === pathname) {
      return;
    }
    lastPathnameRef.current = pathname;
    void refreshUnreadCount();
  }, [pathname, refreshUnreadCount]);

  const loadNotifications = useCallback(async () => {
    const seq = loadSeqRef.current + 1;
    loadSeqRef.current = seq;
    setLoading(true);
    setError(null);
    setNowMs(Date.now());

    try {
      const result = await getNotificationsAction({
        page: DROPDOWN_PAGE,
        limit: DROPDOWN_LIMIT,
      });
      if (loadSeqRef.current !== seq) return;

      if (result.ok) {
        setNotifications(result.data.data);
      } else {
        if (result.status === 401) {
          sessionExpiredRef.current = true;
          stopPolling();
        }
        setError("No pudimos cargar las notificaciones.");
      }
    } catch {
      if (loadSeqRef.current !== seq) return;
      setError("No pudimos cargar las notificaciones.");
    } finally {
      if (loadSeqRef.current === seq) {
        setLoading(false);
      }
    }
  }, [stopPolling]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        void loadNotifications();
      }
    },
    [loadNotifications],
  );

  const handleItemClick = useCallback(
    (item: NotificationItem) => {
      const target = notifications.find((n) => n.id === item.id);
      if (!target || target.readAt !== null) return;
      if (markingIdsRef.current.has(target.id)) return;

      markingIdsRef.current.add(target.id);
      const optimisticReadAt = new Date().toISOString();

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === target.id ? { ...n, readAt: optimisticReadAt } : n,
        ),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      void markNotificationAsReadAction(target.id)
        .then((result) => {
          if (!result.ok) {
            if (result.status === 401) {
              sessionExpiredRef.current = true;
              stopPolling();
              return;
            }
            setNotifications((prev) =>
              prev.map((n) =>
                n.id === target.id ? { ...n, readAt: null } : n,
              ),
            );
            setUnreadCount((prev) => prev + 1);
          }
        })
        .catch(() => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === target.id ? { ...n, readAt: null } : n)),
          );
          setUnreadCount((prev) => prev + 1);
        })
        .finally(() => {
          markingIdsRef.current.delete(target.id);
        });
    },
    [notifications, stopPolling],
  );

  const handleMarkAllRead = useCallback(async () => {
    if (markingAllRead || unreadCount === 0) return;

    setMarkingAllRead(true);
    setError(null);

    try {
      const result = await markAllNotificationsAsReadAction();
      if (result.ok) {
        const readAt = new Date().toISOString();
        setNotifications((prev) =>
          prev.map((n) => (n.readAt ? n : { ...n, readAt })),
        );
        setUnreadCount(0);
      } else {
        if (result.status === 401) {
          sessionExpiredRef.current = true;
          stopPolling();
        }
        setError("No pudimos marcar las notificaciones como leídas.");
      }
    } catch {
      setError("No pudimos marcar las notificaciones como leídas.");
    } finally {
      setMarkingAllRead(false);
    }
  }, [markingAllRead, stopPolling, unreadCount]);

  const items = useMemo<NotificationItem[]>(
    () =>
      notifications.map((n) => ({
        id: n.id,
        title: n.title,
        text: n.message,
        time: nowMs > 0 ? formatRelativeDate(n.createdAt, nowMs) : "",
        read: n.readAt !== null,
        href: getSafeInternalLink(n.link),
        tone: TONE_BY_TYPE[n.type] ?? "brand",
      })),
    [notifications, nowMs],
  );

  return (
    <NotificationBell
      items={items}
      unreadCount={unreadCount}
      loading={loading}
      error={error}
      markingAllRead={markingAllRead}
      onOpenChange={handleOpenChange}
      onRetry={() => void loadNotifications()}
      onMarkAllRead={() => void handleMarkAllRead()}
      onItemClick={handleItemClick}
    />
  );
}
