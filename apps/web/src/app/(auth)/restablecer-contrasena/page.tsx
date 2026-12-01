import { Suspense } from "react";
import { ResetPasswordClient } from "./_components/reset-password-client";

export default function RestablecerContrasenaPage({
    searchParams,
}: {
    searchParams: Promise<{ token?: string | string[] }>;
}) {
    return (
        <Suspense
            fallback={
                <p className="text-sm text-ink-muted">
                    Validando enlace de recuperación…
                </p>
            }
        >
            <ResetPasswordClient searchParams={searchParams} />
        </Suspense>
    );
}
