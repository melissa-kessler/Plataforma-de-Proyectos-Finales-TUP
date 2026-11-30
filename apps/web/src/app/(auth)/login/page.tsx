import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginClient } from "./_components/login-client";

export const metadata: Metadata = {
    title: "Iniciar sesión",
};

export default function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ next?: string }>;
}) {
    return (
        <Suspense fallback={null}>
            <LoginClient searchParams={searchParams} />
        </Suspense>
    );
}
