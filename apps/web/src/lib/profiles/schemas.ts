import { z } from "zod";
import { LIMITS } from "@/constants";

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
    skills: z
        .array(
            z
                .string()
                .trim()
                .min(1, "Las habilidades no pueden estar vacías.")
                .max(
                    LIMITS.maxSkillChars,
                    `Cada habilidad puede tener como máximo ${LIMITS.maxSkillChars} caracteres.`,
                ),
        )
        .max(
            LIMITS.maxSkills,
            `Podés cargar como máximo ${LIMITS.maxSkills} habilidades.`,
        )
        .refine(
            (items) => {
                const normalized = items.map((item) => item.toLowerCase());
                return new Set(normalized).size === normalized.length;
            },
            { message: "No podés repetir habilidades." },
        ),
});

export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
