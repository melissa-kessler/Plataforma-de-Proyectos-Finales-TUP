import { ROLE_LABELS } from "@/constants";
import type { UserRole } from "@/lib/auth/types";

const ROLE_PRIORITY: UserRole[] = ["admin", "professor", "student"];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  admin: ROLE_LABELS.admin,
  professor: ROLE_LABELS.docente,
  student: ROLE_LABELS.alumno,
};

export function resolvePrimaryUserRole(roles: UserRole[]): UserRole {
  for (const role of ROLE_PRIORITY) {
    if (roles.includes(role)) return role;
  }
  return "student";
}

export function formatAssignedRoles(roles: UserRole[]): string {
  const ordered = ROLE_PRIORITY.filter((role) => roles.includes(role));
  if (ordered.length === 0) return USER_ROLE_LABELS.student;
  return ordered.map((role) => USER_ROLE_LABELS[role]).join(" · ");
}
