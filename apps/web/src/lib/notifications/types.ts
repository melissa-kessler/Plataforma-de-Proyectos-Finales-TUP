export type { PaginatedResult, PaginationMeta } from "@/lib/users/types";

export type NotificationType =
  | "user_pending"
  | "account_approved"
  | "project_submitted"
  | "project_approved"
  | "project_rejected"
  | "project_observed";

export type Notification = {
  id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

export type UnreadCountResponse = {
  count: number;
};
