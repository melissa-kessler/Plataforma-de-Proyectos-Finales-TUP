import type { PublicProjectCard } from "@/lib/api/projects";
import type { UserRole } from "@/lib/auth/types"; // ajustá si UserRole viene de constants

export type PublicProfile = {
    userId: string;
    firstName: string;
    lastName: string;
    roles: UserRole[];
    position: string | null;
    avatarUrl: string | null;
    publicEmail: string | null;
    bio: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    websiteUrl: string | null;
    skills: string[];
    updatedAt: string;
};

export type PublicProfileDetail = PublicProfile & {
    projects: PublicProjectCard[];
};

export type MyProfile = PublicProfileDetail & {
    isPublic: boolean;
};

export type PaginatedProfiles = {
    data: PublicProfile[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
};

export type PublicSkill = {
    name: string;
    count: number;
};