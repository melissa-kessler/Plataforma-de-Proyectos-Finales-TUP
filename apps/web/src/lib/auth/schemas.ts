import { z } from "zod";

export const signInSchema = z.object({
    email: z.string().trim().email("Ingresá un correo electrónico válido."),
    password: z.string().min(1, "Ingresá tu contraseña."),
    remember: z.boolean().default(false),
});

export const signUpSchema = z.object({
    firstName: z
        .string()
        .trim()
        .min(2, "El nombre debe tener al menos 2 caracteres."),
    lastName: z
        .string()
        .trim()
        .min(2, "El apellido debe tener al menos 2 caracteres."),
    email: z.string().trim().email("Ingresá un correo electrónico válido."),
    password: z
        .string()
        .min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .email("Ingresá un correo electrónico válido."),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
    .object({
        token: z
            .string()
            .trim()
            .min(1, "El enlace de recuperación no es válido."),
        password: z
            .string()
            .min(8, "La contraseña debe tener al menos 8 caracteres."),
        confirmPassword: z.string().min(1, "Confirmá tu nueva contraseña."),
    })
    .refine((data) => data.password === data.confirmPassword, {
        path: ["confirmPassword"],
        message: "Las contraseñas no coinciden.",
    });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

export type SignUpValues = z.infer<typeof signUpSchema>;

export function getSafeRedirect(
    next?: string | null,
    fallback = "/dashboard",
): string {
    if (!next || !next.startsWith("/") || next.startsWith("//")) {
        return fallback;
    }
    return next;
}
