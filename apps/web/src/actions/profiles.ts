"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import {
    updateProfileSchema,
    type UpdateProfileValues,
} from "@/lib/profiles/schemas";
import type { MyProfile } from "@/lib/profiles/types";
import { ROUTES } from "@/constants";

export type ProfileActionResult = {
    ok?: boolean;
    data?: MyProfile;
    error?: string;
    fieldErrors?: Record<string, string[] | undefined>;
};

export async function updateMyProfileAction(
    values: UpdateProfileValues,
): Promise<ProfileActionResult> {
    const parsed = updateProfileSchema.safeParse(values);
    if (!parsed.success) {
        return {
            error:
                parsed.error.issues[0]?.message ??
                "Revisá los datos ingresados.",
            fieldErrors: parsed.error.flatten().fieldErrors,
        };
    }

    try {
        const updated = await apiFetch<MyProfile>("/api/profiles/me", {
            method: "PATCH",
            auth: true,
            body: parsed.data,
        });

        revalidatePath(ROUTES.profile);
        revalidatePath(ROUTES.students);
        revalidatePath(ROUTES.student(updated.userId));

        return { ok: true, data: updated };
    } catch (err) {
        if (err instanceof ApiError) {
            return { error: err.message };
        }
        return {
            error: "No se pudo actualizar el perfil. Intentá nuevamente.",
        };
    }
}
