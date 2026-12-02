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