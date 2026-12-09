import { z } from "zod";

const optionalUrl = z
    .string()
    .trim()
    .refine((val) => val === "" || /^https?:\/\/.+/.test(val), {
        message: "Debe comenzar con http:// o https://",
    });

export const updateProfileSchema = z.object({
    isPublic: z.boolean(),
    position: z.string().trim().max(100, "Máximo 100 caracteres."),
    bio: z.string().trim().max(500, "Máximo 500 caracteres."),
    publicEmail: z
        .string()
        .trim()
        .refine((val) => val === "" || z.email().safeParse(val).success, {
            message: "Ingresá un correo válido.",
        }),
    avatarUrl: optionalUrl,
    githubUrl: optionalUrl,
    linkedinUrl: optionalUrl,
    websiteUrl: optionalUrl,
});

export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
