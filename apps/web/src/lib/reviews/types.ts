import type { ProjectStatus } from "@/constants";


export interface ReviewQueueItem {
    id: string;
    title: string;
    students: string[];
    career: string;
    year: number;
    submittedAt: string;
    daysWaiting: number;
    status: ProjectStatus;
}

export interface ReviewHistoryItem {
    id: number;
    decision: ProjectStatus;
    comment: string | null;
    reviewer: string;
    createdAt: string;
}

export interface ReviewDetail {
    id: number;
    title: string;
    description: string;
    year: number;
    repositoryUrl: string | null;
    demoUrl: string | null;
    submittedAt: string | null;
    status: ProjectStatus;
    students: string[];
    category: string | null;
    technologies: string[];
    history: ReviewHistoryItem[];
}

/* Proyecto en el dashboard del alumno. */
export interface StudentProjectItem {
    id: number;
    title: string;
    year: number;
    submittedAt: string | null;
    status: ProjectStatus;
    reviewedAt: string | null;
    lastComment: string | null;
}