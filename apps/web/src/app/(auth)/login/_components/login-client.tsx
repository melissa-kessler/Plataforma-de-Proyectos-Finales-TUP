"use client";

import { use, useState } from "react";
import { LoginForm, type LoginValues } from "@/components";
import { signInAction } from "@/actions/auth";

export function LoginClient({
    searchParams,
}: {
    searchParams: Promise<{ next?: string }>;
}) {
    const { next } = use(searchParams);
    const [error, setError] = useState<string | undefined>();

    const handleLogin = async (values: LoginValues) => {
        setError(undefined);
        const result = await signInAction(values, next);
        if (result?.error) {
            setError(result.error);
        }
    };

    return (
        <LoginForm
            onSubmit={handleLogin}
            error={error}
            forgotHref="/recuperar-contrasena"
        />
    );
}
