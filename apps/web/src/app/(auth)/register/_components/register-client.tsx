"use client";

import { useState } from "react";
import { Alert, Button, RegisterForm, type RegisterValues } from "@/components";
import { ROUTES } from "@/constants";
import { signUpAction } from "@/actions/auth";

export function RegisterClient() {
    const [error, setError] = useState<string | undefined>();
    const [emailError, setEmailError] = useState<string | undefined>();
    const [submitted, setSubmitted] = useState(false);

    const handleRegister = async (values: RegisterValues) => {
        setError(undefined);
        setEmailError(undefined);
        const result = await signUpAction(values);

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
    };

    if (submitted) {
        return (
            <div className="flex flex-col gap-6">
                <Alert tone="success" title="Solicitud enviada.">
                    Tu cuenta quedó pendiente de aprobación por un
                    administrador. Vas a poder ingresar una vez que esté
                    habilitada.
                </Alert>
                <Button
                    href={ROUTES.login}
                    variant="outline"
                    size="lg"
                    fullWidth
                >
                    Volver a iniciar sesión
                </Button>
            </div>
        );
    }

    return (
        <RegisterForm
            onSubmit={handleRegister}
            error={error}
            emailError={emailError}
        />
    );
}
