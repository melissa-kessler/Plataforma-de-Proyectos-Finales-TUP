"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type SubmitEvent,
} from "react";
import { createUserAction } from "@/actions/users";
import {
  Alert,
  Button,
  Card,
  SelectField,
  TextField,
} from "@/components";
import { ROLE_LABELS } from "@/constants";
import { createUserSchema } from "@/lib/users/schemas";
import type { SafeUser, UserRole } from "@/lib/users/types";

type FieldErrors = {
  firstName?: string[];
  lastName?: string[];
  email?: string[];
  role?: string[];
};

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: "student", label: ROLE_LABELS.alumno },
  { value: "professor", label: ROLE_LABELS.docente },
  { value: "admin", label: ROLE_LABELS.admin },
];

export function CreateUserForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (user: SafeUser) => void;
}) {
  const headingId = useId();
  const firstNameRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    firstNameRef.current?.focus();
  }, []);

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setRole("student");
    setFieldErrors({});
    setServerError(null);
  };

  const handleCancel = () => {
    if (isPending) return;
    resetForm();
    onCancel();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const parsed = createUserSchema.safeParse({
      firstName,
      lastName,
      email,
      role,
    });

    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    setFieldErrors({});

    startTransition(async () => {
      const result = await createUserAction(parsed.data);
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      if (result.error) {
        setServerError(result.error);
        return;
      }
      if (!result.data) {
        setServerError("No se pudo crear la cuenta. Intentá nuevamente.");
        return;
      }

      const createdUser = result.data;
      resetForm();
      onCreated(createdUser);
    });
  };

  return (
    <Card
      as="section"
      padding="md"
      aria-labelledby={headingId}
      className="space-y-6 md:p-8"
    >
      <div className="space-y-1 border-b border-line pb-4">
        <h2
          id={headingId}
          className="text-2xl font-bold tracking-[-0.4px] text-ink"
        >
          Crear cuenta institucional
        </h2>
        <p className="text-sm text-ink-muted">
          La cuenta se creará activa automáticamente y enviaremos un correo de
          bienvenida al usuario con un enlace para configurar su contraseña.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {serverError && (
          <Alert tone="error" size="sm" role="alert">
            {serverError}
          </Alert>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            ref={firstNameRef}
            label="Nombre"
            name="firstName"
            required
            autoComplete="given-name"
            placeholder="Ej. Ana"
            value={firstName}
            disabled={isPending}
            error={fieldErrors.firstName?.[0]}
            onChange={(e) => {
              setFirstName(e.target.value);
              if (fieldErrors.firstName) {
                setFieldErrors((prev) => ({ ...prev, firstName: undefined }));
              }
            }}
          />

          <TextField
            label="Apellido"
            name="lastName"
            required
            autoComplete="family-name"
            placeholder="Ej. Pérez"
            value={lastName}
            disabled={isPending}
            error={fieldErrors.lastName?.[0]}
            onChange={(e) => {
              setLastName(e.target.value);
              if (fieldErrors.lastName) {
                setFieldErrors((prev) => ({ ...prev, lastName: undefined }));
              }
            }}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Correo electrónico"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="nombre@utn.edu.ar"
            value={email}
            disabled={isPending}
            error={fieldErrors.email?.[0]}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
          />

          <SelectField
            label="Rol"
            name="role"
            required
            value={role}
            options={ROLE_OPTIONS}
            disabled={isPending}
            error={fieldErrors.role?.[0]}
            onChange={(e) => {
              setRole(e.target.value as UserRole);
              if (fieldErrors.role) {
                setFieldErrors((prev) => ({ ...prev, role: undefined }));
              }
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleCancel}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Creando…" : "Crear cuenta"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
