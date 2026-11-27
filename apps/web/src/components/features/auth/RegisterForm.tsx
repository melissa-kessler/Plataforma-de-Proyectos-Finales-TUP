"use client";

import { useState, type FormEvent } from "react";
import { LIMITS } from "@/constants";
import { Checkbox } from "@/components/ui/forms/Choice";
import { TextField } from "@/components/ui/forms/TextField";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";

export type RegisterValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export type RegisterFormProps = {
  onSubmit: (values: RegisterValues) => void | Promise<void>;
  /** Ej.: "Ese correo ya está registrado." (RF-001). */
  error?: string;
  /** Mensaje de campo para el correo (validación de duplicado). */
  emailError?: string;
  loading?: boolean;
};

export function RegisterForm({ onSubmit, error, emailError, loading }: RegisterFormProps) {
  const [pending, setPending] = useState(false);
  const busy = loading ?? pending;

  const handle = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    try {
      await onSubmit({
        firstName: String(fd.get("firstName") ?? ""),
        lastName: String(fd.get("lastName") ?? ""),
        email: String(fd.get("email") ?? ""),
        password: String(fd.get("password") ?? ""),
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handle} className="flex flex-col gap-[18px]">
      <h2 className="text-[28px] font-bold tracking-[-0.4px]">Crear cuenta de estudiante</h2>
      {error && <Alert tone="error" size="sm">{error}</Alert>}
      <div className="grid grid-cols-2 gap-4">
        <TextField label="Nombre" name="firstName" autoComplete="given-name" required />
        <TextField label="Apellido" name="lastName" autoComplete="family-name" required />
      </div>
      <div className="grid grid-cols-1 gap-4">
        <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" error={emailError} required />
      </div>
      <TextField label="Contraseña" name="password" type="password" autoComplete="new-password" minLength={LIMITS.passwordMinChars} placeholder={`Mínimo ${LIMITS.passwordMinChars} caracteres`} required />
      <Checkbox required label="Acepto los términos de uso y la política de publicación de proyectos." wrapperClassName="text-[15px]" />
      <Button type="submit" size="lg" fullWidth disabled={busy}>
        {busy ? "Enviando…" : "Crear cuenta"}
      </Button>
      <Alert tone="note" size="sm" className="rounded-field py-3.5">
        Un administrador habilitará tu cuenta tras validar tu solicitud. Hasta entonces no vas a poder iniciar sesión; te avisamos por correo.
      </Alert>
    </form>
  );
}
