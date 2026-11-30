"use server";

import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import {
    createSession,
    deleteSession,
    getRefreshToken,
} from "@/lib/auth/session";
import {
    getSafeRedirect,
    signInSchema,
    signUpSchema,
    type SignUpValues,
} from "@/lib/auth/schemas";
import type { AuthResponse, SafeUser } from "@/lib/auth/types";
import type { LoginValues } from "@/components/features/auth/LoginForm";

export type ActionResult = {
    ok?: boolean;
    error?: string;
    fieldErrors?: Record<string, string[] | undefined>;
};

export async function signInAction(
    values: LoginValues,
    next?: string,
): Promise<ActionResult | void> {
    const parsed = signInSchema.safeParse(values);
    if (!parsed.success) {
        return {
            error:
                parsed.error.issues[0]?.message ??
                "Revisá los datos ingresados.",
        };
    }

    let data: AuthResponse;
    try {
        data = await apiFetch<AuthResponse>("/api/auth/sign-in", {
            method: "POST",
            auth: false,
            body: {
                email: parsed.data.email,
                password: parsed.data.password,
            },
        });
    } catch (err) {
        if (err instanceof ApiError) {
            if (err.status === 401 || err.status === 403) {
                return { error: err.message };
            }
            if (err.status === 503) {
                return { error: err.message };
            }
        }
        return { error: "No se pudo iniciar sesión. Intentá nuevamente." };
    }

    await createSession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn,
        remember: parsed.data.remember,
    });

    redirect(getSafeRedirect(next));
}

export async function signUpAction(
    values: SignUpValues,
): Promise<ActionResult> {
    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) {
        return {
            error:
                parsed.error.issues[0]?.message ??
                "Revisá los datos ingresados.",
            fieldErrors: parsed.error.flatten().fieldErrors,
        };
    }

    try {
        await apiFetch<SafeUser>("/api/auth/sign-up", {
            method: "POST",
            auth: false,
            body: parsed.data,
        });

        return { ok: true };
    } catch (err) {
        if (err instanceof ApiError) {
            if (err.status === 409) {
                return {
                    error: "Ya existe una cuenta registrada con ese correo.",
                };
            }
            return { error: err.message };
        }
        return {
            error: "No se pudo completar el registro. Intentá nuevamente.",
        };
    }
}

export async function signOutAction() {
    const refreshToken = await getRefreshToken();

    if (refreshToken) {
        await apiFetch("/api/auth/revoke", {
            method: "POST",
            auth: false,
            body: { refreshToken },
        }).catch(() => {});
    }

    await deleteSession();
    redirect("/login");
}
