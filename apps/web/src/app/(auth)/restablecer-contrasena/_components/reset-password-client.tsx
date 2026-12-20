"use client";

import { type FormEvent, use, useState, useTransition } from "react";
import { Alert, Button, TextField } from "@/components";
import { ROUTES } from "@/constants";
import { resetPasswordAction } from "@/actions/auth";

export function ResetPasswordClient({
    searchParams,
}: {
    searchParams: Promise<{ token?: string | string[] }>;
}) {
    const params = use(searchParams);
    const token = typeof params.token === "string" ? params.token : "";

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState<string | undefined>();
    const [passwordError, setPasswordError] = useState<string | undefined>();
    const [confirmError, setConfirmError] = useState<string | undefined>();
    const [submitted, setSubmitted] = useState(false);
    const [isPending, startTransition] = useTransition();

    if (!token) {
        return (
            <div className="flex flex-col gap-6">
                <Alert tone="error" title="Enlace inválido.">
                    El enlace de recuperación está incompleto o no es válido.
                </Alert>
                <Button
                    href={ROUTES.forgotPassword}
                    variant="outline"
                    size="lg"
                    fullWidth
                >
                    Solicitar un nuevo enlace
                </Button>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="flex flex-col gap-6">
                <Alert tone="success" title="Contraseña actualizada.">
                    Ya podés ingresar a la plataforma con tu nueva contraseña.
                </Alert>
                <Button href={ROUTES.login} size="lg" fullWidth>
                    Ir a iniciar sesión
                </Button>
            </div>
        );
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(undefined);
        setPasswordError(undefined);
        setConfirmError(undefined);

        startTransition(async () => {
            const result = await resetPasswordAction({
                token,
                password,
                confirmPassword,
            });

            if (result.error) {
                const fieldPassError = result.fieldErrors?.password?.[0];
                const fieldConfirmError =
                    result.fieldErrors?.confirmPassword?.[0];

                setPasswordError(fieldPassError);
                setConfirmError(fieldConfirmError);

                const isFieldError =
                    result.error === fieldPassError ||
                    result.error === fieldConfirmError;
                setError(!isFieldError ? result.error : undefined);
                return;
            }

            if (result.ok) {
                setSubmitted(true);
            }
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
            noValidate
        >
            <div className="flex flex-col gap-1.5">
                <h1 className="text-xl font-semibold">
                    Restablecer contraseña
                </h1>
                <p className="text-sm text-ink-muted">
                    Elegí una nueva contraseña para tu cuenta.
                </p>
            </div>

            {error && (
                <div className="flex flex-col gap-3">
                    <Alert tone="error" size="sm">
                        {error}
                    </Alert>
                    <Button
                        href={ROUTES.forgotPassword}
                        variant="outline"
                        size="sm"
                        fullWidth
                    >
                        Solicitar un nuevo enlace
                    </Button>
                </div>
            )}

            <div className="flex flex-col gap-4">
                <TextField
                    id="reset-password"
                    name="password"
                    type="password"
                    label="Nueva contraseña"
                    hint="Mínimo 8 caracteres."
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={passwordError}
                />

                <TextField
                    id="reset-confirm-password"
                    name="confirmPassword"
                    type="password"
                    label="Confirmar contraseña"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    error={confirmError}
                />
            </div>

            <Button type="submit" size="lg" fullWidth disabled={isPending}>
                {isPending ? "Guardando…" : "Guardar nueva contraseña"}
            </Button>
        </form>
    );
}
