import "server-only";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import type {
    MyProfile,
    PaginatedProfiles,
    PublicProfileDetail,
} from "./types";

export async function getPublicProfiles(params?: {
    page?: number;
    limit?: number;
    search?: string;
}): Promise<PaginatedProfiles> {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.search?.trim()) query.set("search", params.search.trim());

    const qs = query.toString();
    return apiFetch<PaginatedProfiles>(`/api/profiles${qs ? `?${qs}` : ""}`, {
        auth: false,
    });
}

export async function getPublicProfileById(
    userId: string,
): Promise<PublicProfileDetail | null> {
    try {
        return await apiFetch<PublicProfileDetail>(`/api/profiles/${userId}`, {
            auth: false,
        });
    } catch (err) {
        if (
            err instanceof ApiError &&
            (err.status === 404 || err.status === 400)
        ) {
            return null;
        }
        throw err;
    }
}

export async function getMyProfile(): Promise<MyProfile> {
    return apiFetch<MyProfile>("/api/profiles/me", { auth: true });
}
