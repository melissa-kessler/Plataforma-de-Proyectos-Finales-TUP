"use client";

import { type SubmitEvent, useState, useTransition } from "react";
import { Alert, Button, TextField } from "@/components";
import { ROUTES } from "@/constants";
import { forgotPasswordAction } from "@/actions/auth";

export function ForgotPasswordClient({
    initialEmail = "",
}: {
    initialEmail?: string;
}) {
    const [email, setEmail] = useState(initialEmail);
    const [error, setError] = useState<string | undefined>();
    const [emailError, setEmailError] = useState<string | undefined>();
    const [submitted, setSubmitted] = useState(false);
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(undefined);
        setEmailError(undefined);

        startTransition(async () => {
            const result = await forgotPasswordAction({ email });

            if (result.error) {
                const fieldEmailError = result.fieldErrors?.email?.[0];
                setEmailError(fieldEmailError);
                setError(
                    result.error !== fieldEmailError ? result.error : undefined,
                );
                return;
            }

            if (result.ok) {
                setSubmitted(true);
            }
        });
    };

    const handleRetry = () => {
        setSubmitted(false);
        setError(undefined);
        setEmailError(undefined);
    };

    if (submitted) {
        return (
            <div className="flex flex-col gap-6">
                <Alert tone="success" title="Revisá tu correo.">
                    Si el correo <strong>{email}</strong> corresponde a una
                    cuenta activa, te enviamos un enlace para restablecer tu
                    contraseña.
                </Alert>

                <p className="text-sm text-ink-muted">
                    ¿No llegó o ingresaste mal la dirección? Revisá la carpeta
                    de spam o intentá nuevamente.
                </p>

                <div className="flex flex-col gap-3">
                    <Button
                        type="button"
                        size="lg"
                        fullWidth
                        onClick={handleRetry}
                    >
                        Volver a intentar
                    </Button>
                    <Button
                        href={ROUTES.login}
                        variant="outline"
                        size="lg"
                        fullWidth
                    >
                        Volver a iniciar sesión
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6"
            noValidate
        >
            <div className="flex flex-col gap-1.5">
                <h1 className="text-xl font-semibold">Recuperar contraseña</h1>
                <p className="text-sm text-ink-muted">
                    Ingresá tu correo institucional y te enviaremos un enlace
                    para crear una nueva contraseña.
                </p>
            </div>

            {error && (
                <Alert tone="error" size="sm">
                    {error}
                </Alert>
            )}

            <TextField
                id="forgot-email"
                name="email"
                type="email"
                label="Correo electrónico"
                placeholder="alumno@utn.edu.ar"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={emailError}
            />

            <div className="flex flex-col gap-3">
                <Button type="submit" size="lg" fullWidth disabled={isPending}>
                    {isPending ? "Enviando…" : "Enviar enlace"}
                </Button>
                <Button
                    href={ROUTES.login}
                    variant="outline"
                    size="lg"
                    fullWidth
                >
                    Volver a iniciar sesión
                </Button>
            </div>
        </form>
    );
}
