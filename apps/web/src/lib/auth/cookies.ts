export const AUTH_COOKIES = {
    access: "access_token",
    refresh: "refresh_token",
    remember: "auth_remember",
} as const;

export const AUTH_UNAVAILABLE_HEADER = "x-auth-unavailable";
export const SESSION_EXPIRED_PARAM = "session";
export const SESSION_EXPIRED_VALUE = "expired";

export const DEFAULT_ACCESS_MAX_AGE = 60 * 15;
export const REFRESH_MAX_AGE = 60 * 60 * 24 * 7;

const isProd = process.env.NODE_ENV === "production";

export function accessCookieOptions(expiresIn?: number) {
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax" as const,
        path: "/",
        maxAge: expiresIn && expiresIn > 0 ? expiresIn : DEFAULT_ACCESS_MAX_AGE,
    };
}

export function refreshCookieOptions(remember: boolean) {
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax" as const,
        path: "/",
        ...(remember ? { maxAge: REFRESH_MAX_AGE } : {}),
    };
}

export function rememberCookieOptions() {
    return {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax" as const,
        path: "/",
        maxAge: REFRESH_MAX_AGE,
    };
}
