import { Suspense } from "react";
import { ForgotPasswordClient } from "./_components/forgot-password-client";

type PageProps = {
  searchParams: Promise<{ email?: string | string[] }>;
};

async function RecuperarContrasenaContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawEmail = Array.isArray(params.email)
    ? params.email[0]
    : params.email;
  const initialEmail =
    typeof rawEmail === "string" ? rawEmail.trim() : "";

  return (
    <ForgotPasswordClient key={initialEmail} initialEmail={initialEmail} />
  );
}

export default function RecuperarContrasenaPage({
  searchParams,
}: PageProps) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-ink-muted">
          Cargando formulario de recuperación…
        </p>
      }
    >
      <RecuperarContrasenaContent searchParams={searchParams} />
    </Suspense>
  );
}
