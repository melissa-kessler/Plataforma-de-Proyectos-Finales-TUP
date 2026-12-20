import "server-only";
import { getAccessToken } from "@/lib/auth/session";

export const API_INTERNAL_URL =
    process.env.API_INTERNAL_URL ?? "http://api:3001";
export const API_FETCH_TIMEOUT_MS = 8000;

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
        public readonly details?: unknown,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
    body?: unknown;
    auth?: boolean;
};

export async function apiFetch<T>(
    path: string,
    options: ApiFetchOptions = {},
): Promise<T> {
    const { auth = true, body, headers: customHeaders, ...init } = options;
    const headers = new Headers(customHeaders);

    if (body !== undefined && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    if (auth && !headers.has("Authorization")) {
        const token = await getAccessToken();
        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }
    }

    const externalSignal = init.signal;

    let res: Response;
    try {
        res = await fetch(`${API_INTERNAL_URL}${path}`, {
            ...init,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            cache: init.cache ?? "no-store",
            signal: externalSignal ?? AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
        });
    } catch (err) {
        if (externalSignal?.aborted) {
            throw err;
        }
        throw new ApiError(503, "No se pudo conectar con el servidor.");
    }

    if (res.status === 204) {
        return undefined as T;
    }

    const contentType = res.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await res.json().catch(() => null) : null;

    if (!res.ok) {
        const rawMsg = payload?.message;
        const message = Array.isArray(rawMsg)
            ? rawMsg[0]
            : typeof rawMsg === "string"
              ? rawMsg
              : "Error inesperado en el servidor.";

        throw new ApiError(res.status, message, payload);
    }

    return payload as T;
}
