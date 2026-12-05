import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import { getAccessToken } from "./session";
import type { SafeUser, UserRole } from "./types";

export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
    const token = await getAccessToken();
    if (!token) return null;

    try {
        return await apiFetch<SafeUser>("/api/auth/me");
    } catch (err) {
        if (
            err instanceof ApiError &&
            (err.status === 401 || err.status === 403)
        ) {
            return null;
        }
        return null;
    }
});

export async function requireAuth(): Promise<SafeUser> {
    const user = await getCurrentUser();
    if (!user) {
        redirect("/login");
    }
    return user;
}

export async function requireRole(
    allowed: UserRole | UserRole[],
): Promise<SafeUser> {
    const user = await requireAuth();
    const roles = Array.isArray(allowed) ? allowed : [allowed];
    const hasPermission = roles.some((role) => user.roles.includes(role));

    if (!hasPermission) {
        redirect("/");
    }

    return user;
}

export async function assertRole(
    allowed: UserRole | UserRole[],
): Promise<SafeUser> {
    const user = await getCurrentUser();
    if (!user) {
        throw new ApiError(401, "Sesión expirada. Volvé a iniciar sesión.");
    }

    const roles = Array.isArray(allowed) ? allowed : [allowed];
    if (!roles.some((role) => user.roles.includes(role))) {
        throw new ApiError(403, "No tenés permisos para realizar esta acción.");
    }

    return user;
}
