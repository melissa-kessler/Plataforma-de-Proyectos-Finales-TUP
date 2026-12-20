import "server-only";
import { cookies } from "next/headers";
import {
    AUTH_COOKIES,
    accessCookieOptions,
    refreshCookieOptions,
    rememberCookieOptions,
} from "./cookies";

export async function createSession(params: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    remember: boolean;
}) {
    const cookieStore = await cookies();

    cookieStore.set(
        AUTH_COOKIES.access,
        params.accessToken,
        accessCookieOptions(params.expiresIn),
    );

    cookieStore.set(
        AUTH_COOKIES.refresh,
        params.refreshToken,
        refreshCookieOptions(params.remember),
    );

    if (params.remember) {
        cookieStore.set(AUTH_COOKIES.remember, "1", rememberCookieOptions());
    } else {
        cookieStore.delete(AUTH_COOKIES.remember);
    }
}

export async function deleteSession() {
    const cookieStore = await cookies();
    cookieStore.delete(AUTH_COOKIES.access);
    cookieStore.delete(AUTH_COOKIES.refresh);
    cookieStore.delete(AUTH_COOKIES.remember);
}

export async function getAccessToken(): Promise<string | null> {
    const cookieStore = await cookies();
    return cookieStore.get(AUTH_COOKIES.access)?.value ?? null;
}

export async function getRefreshToken(): Promise<string | null> {
    const cookieStore = await cookies();
    return cookieStore.get(AUTH_COOKIES.refresh)?.value ?? null;
}
