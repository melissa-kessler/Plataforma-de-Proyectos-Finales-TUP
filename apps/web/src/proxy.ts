import { NextResponse, type NextRequest } from "next/server";
import {
    AUTH_COOKIES,
    accessCookieOptions,
    refreshCookieOptions,
} from "./lib/auth/cookies";
import type { RefreshResponse } from "./lib/auth/types";

const API_URL = process.env.API_INTERNAL_URL ?? "http://api:3001";

const AUTH_ROUTES = ["/login", "/register"];
const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/perfil", "/docente"];

const inflightRefreshes = new Map<string, Promise<RefreshResponse | null>>();

function isJwtExpiringSoon(token: string, marginSeconds = 30): boolean {
    try {
        const [, payloadB64] = token.split(".");
        if (!payloadB64) return true;
        const payload = JSON.parse(
            Buffer.from(payloadB64, "base64url").toString("utf8"),
        ) as { exp?: number };
        if (!payload.exp) return true;
        return payload.exp * 1000 <= Date.now() + marginSeconds * 1000;
    } catch {
        return true;
    }
}

async function refreshTokensOnce(
    refreshToken: string,
): Promise<RefreshResponse | null> {
    const existing = inflightRefreshes.get(refreshToken);
    if (existing) return existing;

    const promise = (async () => {
        try {
            const res = await fetch(`${API_URL}/api/auth/refresh`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refreshToken }),
                cache: "no-store",
            });

            if (!res.ok) return null;
            return (await res.json()) as RefreshResponse;
        } catch {
            return null;
        }
    })().finally(() => {
        inflightRefreshes.delete(refreshToken);
    });

    inflightRefreshes.set(refreshToken, promise);
    return promise;
}

function applyRefreshedCookies(
    res: NextResponse,
    tokens: RefreshResponse,
    remember: boolean,
) {
    res.cookies.set(
        AUTH_COOKIES.access,
        tokens.accessToken,
        accessCookieOptions(tokens.expiresIn),
    );
    res.cookies.set(
        AUTH_COOKIES.refresh,
        tokens.refreshToken,
        refreshCookieOptions(remember),
    );
}

function clearAuthCookiesOnResponse(res: NextResponse) {
    res.cookies.delete(AUTH_COOKIES.access);
    res.cookies.delete(AUTH_COOKIES.refresh);
    res.cookies.delete(AUTH_COOKIES.remember);
}

export async function proxy(request: NextRequest) {
    const { pathname, search } = request.nextUrl;

    const isPrefetch =
        request.headers.get("next-router-prefetch") === "1" ||
        request.headers.get("purpose") === "prefetch";

    const accessToken = request.cookies.get(AUTH_COOKIES.access)?.value;
    const refreshToken = request.cookies.get(AUTH_COOKIES.refresh)?.value;
    const remember = request.cookies.get(AUTH_COOKIES.remember)?.value === "1";

    const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));
    const isProtected = PROTECTED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );

    let hasValidSession = Boolean(
        accessToken && !isJwtExpiringSoon(accessToken),
    );
    let refreshed: RefreshResponse | null = null;
    let shouldClear = false;

    if (!hasValidSession && refreshToken && !isPrefetch) {
        refreshed = await refreshTokensOnce(refreshToken);
        if (refreshed) {
            hasValidSession = true;
        } else {
            shouldClear = true;
        }
    }

    if (isProtected && !hasValidSession) {
        if (isPrefetch) return NextResponse.next();

        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("next", `${pathname}${search}`);
        const res = NextResponse.redirect(loginUrl);
        if (shouldClear) clearAuthCookiesOnResponse(res);
        return res;
    }

    if (isAuthRoute && hasValidSession) {
        const res = NextResponse.redirect(new URL("/dashboard", request.url));
        if (refreshed) applyRefreshedCookies(res, refreshed, remember);
        return res;
    }

    if (refreshed) {
        request.cookies.set(AUTH_COOKIES.access, refreshed.accessToken);
        request.cookies.set(AUTH_COOKIES.refresh, refreshed.refreshToken);

        const requestHeaders = new Headers(request.headers);
        requestHeaders.set("cookie", request.cookies.toString());

        const res = NextResponse.next({ request: { headers: requestHeaders } });
        applyRefreshedCookies(res, refreshed, remember);
        return res;
    }

    const res = NextResponse.next();
    if (shouldClear) clearAuthCookiesOnResponse(res);
    return res;
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
