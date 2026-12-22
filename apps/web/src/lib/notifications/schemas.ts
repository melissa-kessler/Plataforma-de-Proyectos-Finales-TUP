import { z } from "zod";

export const notificationIdSchema = z.uuid("ID de notificación inválido.");

export const notificationsPaginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(50).default(10),
});

export type NotificationsPaginationInput = z.infer<
  typeof notificationsPaginationSchema
>;
