"use client";

import { useState, type FormEvent } from "react";
import { Checkbox } from "@/components/ui/forms/Choice";
import { TextField } from "@/components/ui/forms/TextField";
import { Alert } from "@/components/ui/Alert";
import { AppLink } from "@/components/ui/AppLink";
import { Button } from "@/components/ui/Button";

export type LoginValues = { email: string; password: string; remember: boolean };

export type LoginFormProps = {
  onSubmit: (values: LoginValues) => void | Promise<void>;
  /** Mensaje de error (RF-002: credenciales incorrectas o cuenta no habilitada → 401). */
  error?: string;
  loading?: boolean;
  forgotHref?: string;
};

export function LoginForm({ onSubmit, error, loading, forgotHref = "#" }: LoginFormProps) {
  const [pending, setPending] = useState(false);
  const busy = loading ?? pending;

  const handle = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    try {
      await onSubmit({
        email: String(fd.get("email") ?? ""),
        password: String(fd.get("password") ?? ""),
        remember: fd.get("remember") === "on",
      });
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handle} className="flex flex-col gap-5" noValidate={false}>
      <h2 className="text-[28px] font-bold tracking-[-0.4px]">Bienvenido de nuevo</h2>
      {error && <Alert tone="error" size="sm">{error}</Alert>}
      <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" placeholder="nombre@correo.com" required />
      <TextField label="Contraseña" name="password" type="password" autoComplete="current-password" placeholder="Tu contraseña" required />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Checkbox name="remember" label="Recordarme" wrapperClassName="items-center text-[15px]" />
        <AppLink href={forgotHref} className="text-[15px] font-semibold text-brand hover:underline">
          Olvidé mi contraseña
        </AppLink>
      </div>
      <Button type="submit" size="lg" fullWidth disabled={busy}>
        {busy ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
