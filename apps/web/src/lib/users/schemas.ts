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

export type ApproveUserInput = z.infer<typeof approveUserSchema>;
export type UpdateUserRolesInput = z.infer<typeof updateUserRolesSchema>;
