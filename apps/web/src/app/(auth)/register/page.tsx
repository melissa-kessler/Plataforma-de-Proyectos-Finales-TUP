import type { Metadata } from "next";
import { RegisterClient } from "./_components/register-client";

export const metadata: Metadata = {
    title: "Crear cuenta",
};

export default function RegisterPage() {
    return <RegisterClient />;
}
