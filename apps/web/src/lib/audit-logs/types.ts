export type AuditLogEntry = {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
  error: string | null;
  createdAt: string;
};
