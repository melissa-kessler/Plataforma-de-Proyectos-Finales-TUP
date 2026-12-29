import type { AuditLogEntry } from "./types";

const ACTION_LABELS: Record<string, string> = {
  "http.error": "Error HTTP",
  "project.created": "Proyecto creado",
  "project.updated": "Proyecto actualizado",
  "project.submitted": "Proyecto enviado a revisión",
  "project.reviewed": "Proyecto dictaminado",
  "user.registered": "Cuenta registrada",
  "user.created": "Cuenta creada por admin",
  "user.profile_updated": "Perfil actualizado",
  "user.approved": "Cuenta aprobada",
  "user.rejected": "Solicitud rechazada",
  "user.roles_updated": "Roles actualizados",
  "user.reactivated": "Cuenta reactivada",
  "user.suspended": "Cuenta suspendida",
};

export function formatAuditAction(log: AuditLogEntry): string {
  return log.action
    ? ACTION_LABELS[log.action] ?? log.action
    : `${log.method ?? ""} ${log.path ?? ""}`.trim();
}

export function formatAuditEntity(log: AuditLogEntry): string {
  if (!log.entityType || !log.entityId) {
    return log.path
      ? `${log.method ?? ""} ${log.path}`.trim()
      : "Solicitud HTTP";
  }
  const label = log.entityType === "project" ? "Proyecto" : "Usuario";
  return `${label} #${log.entityId}`;
}
