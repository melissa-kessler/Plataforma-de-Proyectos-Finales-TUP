import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { ROUTES } from "@/constants";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import {
    AUTH_UNAVAILABLE_HEADER,
    SESSION_EXPIRED_PARAM,
    SESSION_EXPIRED_VALUE,
} from "./cookies";
import { getAccessToken } from "./session";
import type { SafeUser, UserRole } from "./types";

export type SessionResult =
    | { status: "authenticated"; user: SafeUser }
    | { status: "unauthenticated" }
    | { status: "unavailable" };

export function buildExpiredSessionLoginUrl(nextPath?: string): string {
    const params = new URLSearchParams();
    if (
        nextPath &&
        nextPath.startsWith("/") &&
        !nextPath.startsWith("//") &&
        !nextPath.startsWith("/\\")
    ) {
        params.set("next", nextPath);
    }
    params.set(SESSION_EXPIRED_PARAM, SESSION_EXPIRED_VALUE);
    return `${ROUTES.login}?${params.toString()}`;
}

export const getSession = cache(async (): Promise<SessionResult> => {
    const reqHeaders = await headers();
    if (reqHeaders.get(AUTH_UNAVAILABLE_HEADER) === "1") {
        return { status: "unavailable" };
    }

    const token = await getAccessToken();
    if (!token) {
        return { status: "unauthenticated" };
    }

    try {
        const user = await apiFetch<SafeUser>("/api/auth/me");
        return { status: "authenticated", user };
    } catch (err) {
        unstable_rethrow(err);
        if (
            err instanceof ApiError &&
            (err.status === 401 || err.status === 403)
        ) {
            return { status: "unauthenticated" };
        }
        return { status: "unavailable" };
    }
});

export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
    const session = await getSession();
    return session.status === "authenticated" ? session.user : null;
});

export async function requireAuth(nextPath?: string): Promise<SafeUser> {
    const session = await getSession();
    if (session.status === "unavailable") {
        throw new ApiError(503, "No se pudo conectar con el servidor.");
    }
    if (session.status === "unauthenticated") {
        redirect(buildExpiredSessionLoginUrl(nextPath));
    }
    return session.user;
}

export async function requireRole(
    allowed: UserRole | UserRole[],
    nextPath?: string,
): Promise<SafeUser> {
    const user = await requireAuth(nextPath);
    const roles = Array.isArray(allowed) ? allowed : [allowed];
    const hasPermission = roles.some((role) => user.roles.includes(role));

    if (!hasPermission) {
        redirect(ROUTES.home);
    }

    return user;
}

export async function assertRole(
    allowed: UserRole | UserRole[],
): Promise<SafeUser> {
    const session = await getSession();
    if (session.status === "unavailable") {
        throw new ApiError(503, "No se pudo conectar con el servidor.");
    }
    if (session.status === "unauthenticated") {
        throw new ApiError(401, "Sesión expirada. Volvé a iniciar sesión.");
    }

    const roles = Array.isArray(allowed) ? allowed : [allowed];
    if (!roles.some((role) => session.user.roles.includes(role))) {
        throw new ApiError(403, "No tenés permisos para realizar esta acción.");
    }

    return session.user;
}
