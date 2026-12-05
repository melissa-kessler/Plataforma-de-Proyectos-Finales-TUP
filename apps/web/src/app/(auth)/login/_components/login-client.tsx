"use client";

import { useState } from "react";
import { LoginForm, type LoginValues } from "@/components";
import { signInAction } from "@/actions/auth";
import { ROUTES } from "@/constants";

export function LoginClient() {
    const [error, setError] = useState<string | undefined>();

    const handleLogin = async (values: LoginValues) => {
        setError(undefined);
        const next =
            new URLSearchParams(window.location.search).get("next") ??
            undefined;
        const result = await signInAction(values, next);
        if (result?.error) {
            setError(result.error);
        }
    };

    return (
        <LoginForm
            onSubmit={handleLogin}
            error={error}
            forgotHref={ROUTES.forgotPassword}
        />
    );
}
