import "server-only";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import type { MyProfile, PaginatedProfiles, PublicProfile, PublicProfileDetail, PublicSkill } from "./types";
import { UserRole } from "@/lib/auth/types";
import { ROUTES } from "@/constants";
import { StudentSummary } from "@/components/features/students/types";

export async function getPublicProfiles(params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: UserRole;
    skills?: string[];
}): Promise<PaginatedProfiles> {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.limit) query.set("limit", String(params.limit));
    if (params?.search?.trim()) query.set("search", params.search.trim());
    if (params?.role) query.set("role", params.role);
    if (params?.skills?.length) query.set("skills", params.skills.join(","));

    const qs = query.toString();
    return apiFetch<PaginatedProfiles>(`/api/profiles${qs ? `?${qs}` : ""}`, {
        auth: false,
    });
}

export function getPublicStudentProfiles(params?: {
    page?: number;
    limit?: number;
    search?: string;
    skills?: string[];
}): Promise<PaginatedProfiles> {
    return getPublicProfiles({ ...params, role: "student" });
}

// export function getPublicTeacherProfiles(params?: { page?: number; limit?: number; search?: string }) {
//     return getPublicProfiles({ ...params, role: "professor" });
// }

export function toStudentSummary(profile: PublicProfile): StudentSummary {
    return {
        id: profile.userId,
        name: `${profile.firstName} ${profile.lastName}`.trim(),
        firstName: profile.firstName,
        lastName: profile.lastName,
        position: profile.position,
        href: ROUTES.student(profile.userId),
    };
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

/** Tecnologías y habilidades cargadas por perfiles públicos, con cuántos las tienen. */
export async function getPublicProfileSkills(role?: UserRole): Promise<PublicSkill[]> {
    const qs = role ? `?role=${role}` : "";
    return apiFetch<PublicSkill[]>(`/api/profiles/skills${qs}`, { auth: false });
}

export function getPublicStudentSkills(): Promise<PublicSkill[]> {
    return getPublicProfileSkills("student");
}
