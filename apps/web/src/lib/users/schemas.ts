import { z } from "zod";

export const userRoleSchema = z.enum(["admin", "professor", "student"]);

export const userIdSchema = z.uuid("ID de usuario inválido.");

export const approveUserSchema = z.object({
  id: userIdSchema,
  roles: z
    .array(userRoleSchema)
    .min(1, "Seleccioná al menos un rol.")
    .refine(
      (roles) => new Set(roles).size === roles.length,
      "Los roles no pueden repetirse.",
    )
    .optional(),
});

export const updateUserRolesSchema = z.object({
  id: userIdSchema,
  roles: z
    .array(userRoleSchema)
    .min(1, "Seleccioná al menos un rol.")
    .refine(
      (roles) => new Set(roles).size === roles.length,
      "Los roles no pueden repetirse.",
    ),
});

export const createUserSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres.")
    .max(100, "El nombre no puede superar los 100 caracteres."),
  lastName: z
    .string()
    .trim()
    .min(2, "El apellido debe tener al menos 2 caracteres.")
    .max(100, "El apellido no puede superar los 100 caracteres."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "El correo no puede superar los 254 caracteres.")
    .refine(
      (val) => z.email().safeParse(val).success,
      "Ingresá un correo electrónico válido.",
    ),
  role: userRoleSchema,
});

export const MAX_USER_SEARCH_LENGTH = 100;

export const userSearchSchema = z
  .string()
  .trim()
  .max(
    MAX_USER_SEARCH_LENGTH,
    `La búsqueda no puede superar los ${MAX_USER_SEARCH_LENGTH} caracteres.`,
  );

export function normalizeUserSearch(raw?: string | string[]): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return "";
  return value.trim().slice(0, MAX_USER_SEARCH_LENGTH).trim();
}

export type ApproveUserInput = z.infer<typeof approveUserSchema>;
export type UpdateUserRolesInput = z.infer<typeof updateUserRolesSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
