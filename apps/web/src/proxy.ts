import { NextResponse, type NextRequest } from "next/server";
import {
    AUTH_COOKIES,
    AUTH_UNAVAILABLE_HEADER,
    SESSION_EXPIRED_PARAM,
    SESSION_EXPIRED_VALUE,
    accessCookieOptions,
    refreshCookieOptions,
} from "./lib/auth/cookies";
import type { RefreshResponse } from "./lib/auth/types";

const API_URL = process.env.API_INTERNAL_URL ?? "http://api:3001";
const REFRESH_TIMEOUT_MS = 5000;

const AUTH_ROUTES = ["/login", "/register"];
const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/perfil", "/docente"];

type RefreshResult =
    | { status: "ok"; tokens: RefreshResponse }
    | { status: "invalid" }
    | { status: "unavailable" };

const inflightRefreshes = new Map<string, Promise<RefreshResult>>();

function isSafeInternalPath(path: string | null): path is string {
    return Boolean(
        path &&
            path.startsWith("/") &&
            !path.startsWith("//") &&
            !path.startsWith("/\\"),
    );
}

function buildSanitizedRequestHeaders(request: NextRequest): Headers {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.delete(AUTH_UNAVAILABLE_HEADER);
    return requestHeaders;
}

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

async function refreshTokensOnce(refreshToken: string): Promise<RefreshResult> {
    const existing = inflightRefreshes.get(refreshToken);
    if (existing) return existing;

    const promise = (async (): Promise<RefreshResult> => {
        try {
            const res = await fetch(`${API_URL}/api/auth/refresh`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ refreshToken }),
                cache: "no-store",
                signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
            });

            if (res.ok) {
                return {
                    status: "ok",
                    tokens: (await res.json()) as RefreshResponse,
                };
            }

            if (res.status === 401 || res.status === 403) {
                return { status: "invalid" };
            }

            return { status: "unavailable" };
        } catch {
            return { status: "unavailable" };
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

    if (
        isAuthRoute &&
        request.nextUrl.searchParams.get(SESSION_EXPIRED_PARAM) ===
            SESSION_EXPIRED_VALUE
    ) {
        const cleanUrl = new URL(pathname, request.url);
        const nextParam = request.nextUrl.searchParams.get("next");
        if (isSafeInternalPath(nextParam)) {
            cleanUrl.searchParams.set("next", nextParam);
        }
        const res = NextResponse.redirect(cleanUrl);
        clearAuthCookiesOnResponse(res);
        return res;
    }

    const requestHeaders = buildSanitizedRequestHeaders(request);

    let hasValidSession = Boolean(
        accessToken && !isJwtExpiringSoon(accessToken),
    );
    let refreshed: RefreshResponse | null = null;
    let shouldClear = false;
    let backendUnavailable = false;

    if (!hasValidSession && refreshToken && !isPrefetch) {
        const refreshResult = await refreshTokensOnce(refreshToken);
        if (refreshResult.status === "ok") {
            refreshed = refreshResult.tokens;
            hasValidSession = true;
        } else if (refreshResult.status === "invalid") {
            shouldClear = true;
        } else {
            backendUnavailable = true;
        }
    }

    if (isProtected && !hasValidSession) {
        if (isPrefetch) {
            return NextResponse.next({ request: { headers: requestHeaders } });
        }

        if (backendUnavailable) {
            requestHeaders.set(AUTH_UNAVAILABLE_HEADER, "1");
            return NextResponse.next({ request: { headers: requestHeaders } });
        }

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

        requestHeaders.set("cookie", request.cookies.toString());

        const res = NextResponse.next({ request: { headers: requestHeaders } });
        applyRefreshedCookies(res, refreshed, remember);
        return res;
    }

    if (backendUnavailable) {
        requestHeaders.set(AUTH_UNAVAILABLE_HEADER, "1");
    }
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    if (shouldClear) clearAuthCookiesOnResponse(res);
    return res;
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
