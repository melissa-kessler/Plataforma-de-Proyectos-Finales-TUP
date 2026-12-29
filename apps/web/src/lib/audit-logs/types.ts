export type AuditLogEntry = {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string | null;
  entityType: string | null;
  entityId: string | null;
  changes: Record<string, unknown> | null;
  method: string | null;
  path: string | null;
  statusCode: number | null;
  durationMs: number | null;
  error: string | null;
  createdAt: string;
};
