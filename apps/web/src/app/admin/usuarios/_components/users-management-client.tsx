"use client";

import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  approveUserAction,
  reactivateUserAction,
  rejectUserAction,
  suspendUserAction,
  updateUserRolesAction,
} from "@/actions/users";
import {
  Alert,
  Avatar,
  Button,
  ConfirmBar,
  DataTable,
  FilterChips,
  Pagination,
  Pill,
  SearchInput,
  Select,
  type DataTableColumn,
  type FilterChipOption,
  type PillTone,
} from "@/components";
import { ROLE_LABELS, USER_STATUS } from "@/constants";
import type {
  PaginatedResult,
  SafeUser,
  UserRole,
  UserStatus,
} from "@/lib/users/types";
import { CreateUserForm } from "./create-user-form";

type RoleFilter = "all" | UserRole;

const ROLE_DISPLAY: Record<
  UserRole,
  { label: string; tone: PillTone; className?: string }
> = {
  admin: {
    label: ROLE_LABELS.admin,
    tone: "neutral",
    className: "bg-footer text-white",
  },
  professor: {
    label: ROLE_LABELS.docente,
    tone: "brand",
  },
  student: {
    label: ROLE_LABELS.alumno,
    tone: "neutral",
  },
};

const STATUS_DISPLAY: Record<
  UserStatus,
  { label: string; tone: PillTone }
> = {
  active: USER_STATUS.activo,
  pending: USER_STATUS.pendiente,
  suspended: USER_STATUS.suspendido,
};

function getFullName(user: SafeUser): string {
  return `${user.firstName} ${user.lastName}`.trim() || user.email;
}

function formatRelativeDate(isoDate: string, nowMs: number): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "Fecha desconocida";

  const diffSeconds = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSeconds < 60) return "Hace instantes";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return diffMinutes === 1 ? "Hace 1 minuto" : `Hace ${diffMinutes} minutos`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return diffHours === 1 ? "Hace 1 hora" : `Hace ${diffHours} horas`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) {
    return diffDays === 1 ? "Hace 1 día" : `Hace ${diffDays} días`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return diffMonths === 1 ? "Hace 1 mes" : `Hace ${diffMonths} meses`;
  }

  const diffYears = Math.floor(diffMonths / 12);
  return diffYears === 1 ? "Hace 1 año" : `Hace ${diffYears} años`;
}

export function UsersManagementClient({
  pendingResult,
  usersResult,
  currentUserId,
  nowMs,
}: {
  pendingResult: PaginatedResult<SafeUser>;
  usersResult: PaginatedResult<SafeUser>;
  currentUserId: string;
  nowMs: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const [selectedRoles, setSelectedRoles] = useState<Record<string, UserRole>>(
    {},
  );
  const [editingRole, setEditingRole] = useState<{
    userId: string;
    role: UserRole;
  } | null>(null);
  const [rejectTarget, setRejectTarget] = useState<SafeUser | null>(null);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const navigateWithParam = (key: "page" | "pendingPage", nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextPage <= 1) {
      params.delete(key);
    } else {
      params.set(key, String(nextPage));
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const runUserMutation = (
    userId: string,
    action: () => Promise<{ ok?: boolean; error?: string }>,
    successMessage: string,
    onSuccess?: () => void,
  ) => {
    setFeedback(null);
    setBusyUserId(userId);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) {
          setFeedback({ tone: "error", message: result.error });
          return;
        }
        onSuccess?.();
        setFeedback({ tone: "success", message: successMessage });
        router.refresh();
      } finally {
        setBusyUserId(null);
      }
    });
  };

  const handleApprove = (user: SafeUser) => {
    const role = selectedRoles[user.id] ?? "student";
    setRejectTarget(null);
    runUserMutation(
      user.id,
      () => approveUserAction(user.id, [role]),
      `Se aprobó la cuenta de ${getFullName(user)}.`,
    );
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const user = rejectTarget;
    runUserMutation(
      user.id,
      () => rejectUserAction(user.id),
      `Se rechazó y eliminó la solicitud de ${getFullName(user)}.`,
      () => setRejectTarget(null),
    );
  };

  const handleSaveRole = (user: SafeUser) => {
    if (!editingRole || editingRole.userId !== user.id) return;
    const nextRole = editingRole.role;
    runUserMutation(
      user.id,
      () => updateUserRolesAction(user.id, [nextRole]),
      `Se actualizó el rol de ${getFullName(user)}.`,
      () => setEditingRole(null),
    );
  };

  const handleSuspend = (user: SafeUser) => {
    runUserMutation(
      user.id,
      () => suspendUserAction(user.id),
      `Se suspendió la cuenta de ${getFullName(user)}.`,
    );
  };

  const handleReactivate = (user: SafeUser) => {
    runUserMutation(
      user.id,
      () => reactivateUserAction(user.id),
      `Se habilitó la cuenta de ${getFullName(user)}.`,
    );
  };

  const accounts = usersResult.data;

  const roleChipOptions: Array<FilterChipOption<RoleFilter>> = useMemo(() => {
    let adminCount = 0;
    let professorCount = 0;
    let studentCount = 0;

    for (const user of accounts) {
      if (user.roles.includes("admin")) adminCount += 1;
      if (user.roles.includes("professor")) professorCount += 1;
      if (user.roles.includes("student")) studentCount += 1;
    }

    return [
      { value: "all", label: "Todos", count: accounts.length },
      { value: "admin", label: ROLE_LABELS.admin, count: adminCount },
      { value: "professor", label: ROLE_LABELS.docente, count: professorCount },
      { value: "student", label: ROLE_LABELS.alumno, count: studentCount },
    ];
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return accounts.filter((user) => {
      const matchesRole =
        roleFilter === "all" || user.roles.includes(roleFilter);
      if (!matchesRole) return false;

      if (!term) return true;
      const fullName = getFullName(user).toLowerCase();
      return (
        fullName.includes(term) || user.email.toLowerCase().includes(term)
      );
    });
  }, [accounts, roleFilter, searchQuery]);

  const isClientFilterActive =
    roleFilter !== "all" || searchQuery.trim().length > 0;

  const pendingColumns: Array<DataTableColumn<SafeUser>> = [
    {
      key: "applicant",
      header: "SOLICITANTE",
      width: "minmax(0, 1.5fr)",
      cell: (user) => {
        const fullName = getFullName(user);
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={fullName} size="sm" />
            <span className="min-w-0 truncate font-semibold text-ink" title={fullName}>
              {fullName}
            </span>
          </div>
        );
      },
    },
    {
      key: "email",
      header: "CORREO",
      width: "minmax(0, 1.6fr)",
      cell: (user) => (
        <span
          className="block truncate text-[15px] text-ink-muted"
          title={user.email}
        >
          {user.email}
        </span>
      ),
    },
    {
      key: "requestedAt",
      header: "SOLICITUD",
      width: "110px",
      cell: (user) => (
        <span className="whitespace-nowrap text-[15px] text-ink-muted">
          {formatRelativeDate(user.createdAt, nowMs)}
        </span>
      ),
    },
    {
      key: "role",
      header: "ROL",
      width: "145px",
      cell: (user) => {
        const currentRole = selectedRoles[user.id] ?? "student";
        return (
          <Select
            aria-label={`Rol asignado para ${getFullName(user)}`}
            value={currentRole}
            disabled={isPending && busyUserId === user.id}
            onChange={(e) => {
              const nextRole = e.target.value as UserRole;
              setSelectedRoles((prev) => ({ ...prev, [user.id]: nextRole }));
            }}
            className="min-h-10 px-2.5 py-1.5 text-sm"
          >
            <option value="student">{ROLE_LABELS.alumno}</option>
            <option value="professor">{ROLE_LABELS.docente}</option>
            <option value="admin">{ROLE_LABELS.admin}</option>
          </Select>
        );
      },
    },
    {
      key: "actions",
      header: "ACCIÓN",
      width: "136px",
      cell: (user) => {
        const rowBusy = isPending && busyUserId === user.id;
        return (
          <div className="flex w-full flex-col gap-1.5">
            <Button
              size="sm"
              fullWidth
              disabled={rowBusy}
              onClick={() => handleApprove(user)}
            >
              Aprobar
            </Button>
            <Button
              size="sm"
              variant="outline"
              fullWidth
              disabled={rowBusy}
              onClick={() => setRejectTarget(user)}
            >
              Rechazar
            </Button>
          </div>
        );
      },
    },
  ];

  const accountColumns: Array<DataTableColumn<SafeUser>> = [
    {
      key: "user",
      header: "USUARIO",
      width: "minmax(0, 1.5fr)",
      cell: (user) => {
        const fullName = getFullName(user);
        const isSelf = user.id === currentUserId;
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={fullName} size="sm" />
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate font-semibold text-ink" title={fullName}>
                {fullName}
              </span>
              {isSelf && (
                <span className="shrink-0 text-xs font-semibold text-brand-ink">
                  (Vos)
                </span>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: "email",
      header: "CORREO",
      width: "minmax(0, 1.6fr)",
      cell: (user) => (
        <span
          className="block truncate text-[15px] text-ink-muted"
          title={user.email}
        >
          {user.email}
        </span>
      ),
    },
    {
      key: "roles",
      header: "ROL",
      width: "140px",
      cell: (user) => (
        <div className="flex flex-wrap gap-1.5">
          {user.roles.map((role) => {
            const meta = ROLE_DISPLAY[role];
            return (
              <Pill key={role} tone={meta.tone} className={meta.className}>
                {meta.label}
              </Pill>
            );
          })}
        </div>
      ),
    },
    {
      key: "status",
      header: "ESTADO",
      width: "115px",
      cell: (user) => {
        const meta = STATUS_DISPLAY[user.status];
        return <Pill tone={meta.tone}>{meta.label}</Pill>;
      },
    },
    {
      key: "actions",
      header: "ACCIONES",
      width: "160px",
      cell: (user) => {
        const rowBusy = isPending && busyUserId === user.id;
        const isSelf = user.id === currentUserId;
        const isEditingThisRow = editingRole?.userId === user.id;

        if (isEditingThisRow) {
          return (
            <div className="flex w-full flex-col gap-1.5">
              <Select
                aria-label={`Nuevo rol para ${getFullName(user)}`}
                value={editingRole.role}
                disabled={rowBusy}
                onChange={(e) =>
                  setEditingRole({
                    userId: user.id,
                    role: e.target.value as UserRole,
                  })
                }
                className="min-h-10 w-full px-2.5 py-1.5 text-sm"
              >
                <option value="student">{ROLE_LABELS.alumno}</option>
                <option value="professor">{ROLE_LABELS.docente}</option>
                <option value="admin">{ROLE_LABELS.admin}</option>
              </Select>
              <Button
                size="sm"
                fullWidth
                disabled={rowBusy}
                onClick={() => handleSaveRole(user)}
              >
                Guardar
              </Button>
              <Button
                size="sm"
                variant="outline"
                fullWidth
                disabled={rowBusy}
                onClick={() => setEditingRole(null)}
              >
                Cancelar
              </Button>
            </div>
          );
        }

        return (
          <div className="flex w-full flex-col gap-1.5">
            <Button
              size="sm"
              variant="outline"
              fullWidth
              disabled={rowBusy || isSelf}
              title={isSelf ? "No podés cambiar tu propio rol" : undefined}
              onClick={() =>
                setEditingRole({
                  userId: user.id,
                  role: user.roles[0] ?? "student",
                })
              }
            >
              Cambiar rol
            </Button>

            {user.status === "active" ? (
              <Button
                size="sm"
                variant="outline"
                fullWidth
                disabled={rowBusy || isSelf}
                title={isSelf ? "No podés suspender tu propia cuenta" : undefined}
                onClick={() => handleSuspend(user)}
              >
                Suspender
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                fullWidth
                disabled={rowBusy}
                onClick={() => handleReactivate(user)}
              >
                Habilitar
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <h1 className="text-[40px] leading-tight font-bold tracking-[-0.8px] text-ink">
          Gestión de usuarios
        </h1>
        <p className="text-lg text-ink-muted">
          Aprobá o rechazá solicitudes de registro, creá cuentas
          institucionales, asigná roles y habilitá o suspendé usuarios.
        </p>
        <div className="pt-2">
          <Button
            type="button"
            disabled={isCreatingUser}
            onClick={() => {
              setFeedback(null);
              setIsCreatingUser(true);
            }}
          >
            + Crear cuenta
          </Button>
        </div>
      </header>

      {feedback && (
        <Alert
          tone={feedback.tone}
          size="sm"
          role={feedback.tone === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </Alert>
      )}

      {isCreatingUser && (
        <CreateUserForm
          onCancel={() => setIsCreatingUser(false)}
          onCreated={(createdUser) => {
            setIsCreatingUser(false);
            setFeedback({
              tone: "success",
              message: `Se creó la cuenta de ${getFullName(createdUser)} y se envió el correo de bienvenida para configurar su contraseña.`,
            });
            router.refresh();
          }}
        />
      )}

      {/* Solicitudes pendientes */}
      <section aria-labelledby="pending-requests-heading" className="space-y-4">
        <h2
          id="pending-requests-heading"
          className="text-2xl font-bold tracking-[-0.3px] text-ink"
        >
          Solicitudes de registro{" "}
          <span className="text-brand">· {pendingResult.meta.total}</span>
        </h2>

        {rejectTarget && (
          <ConfirmBar
            title={`¿Rechazar la solicitud de ${getFullName(rejectTarget)}?`}
            confirmLabel={
              isPending && busyUserId === rejectTarget.id
                ? "Rechazando…"
                : "Confirmar rechazo"
            }
            onConfirm={handleConfirmReject}
            onCancel={() => setRejectTarget(null)}
          >
            Se eliminará la solicitud pendiente ({rejectTarget.email}) para que
            el correo quede libre si necesita registrarse nuevamente.
          </ConfirmBar>
        )}

        <DataTable
          label="Solicitudes de registro pendientes"
          columns={pendingColumns}
          rows={pendingResult.data}
          getRowKey={(user) => user.id}
          minWidth={680}
          emptyMessage="No hay solicitudes de registro pendientes."
        />

        <Pagination
          page={pendingResult.meta.page}
          pageCount={pendingResult.meta.totalPages}
          onPageChange={(nextPage) => navigateWithParam("pendingPage", nextPage)}
        />
      </section>

      {/* Cuentas registradas */}
      <section aria-labelledby="accounts-heading" className="space-y-4">
        <h2
          id="accounts-heading"
          className="text-2xl font-bold tracking-[-0.3px] text-ink"
        >
          Cuentas
        </h2>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <FilterChips
            label="Filtrar cuentas por rol"
            options={roleChipOptions}
            value={roleFilter}
            onChange={setRoleFilter}
            className="shrink-0"
          />

          <div className="w-full min-w-0 lg:max-w-[340px] lg:flex-1">
            <SearchInput
              aria-label="Buscar cuentas por nombre o correo"
              placeholder="Buscar por nombre o correo"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-11 py-2 text-[15px]"
            />
          </div>
        </div>

        {isClientFilterActive && usersResult.meta.totalPages > 1 && (
          <Alert tone="note" size="sm">
            El filtro por rol y el buscador se aplican sobre las{" "}
            {accounts.length} cuentas cargadas en esta página (total:{" "}
            {usersResult.meta.total}).
          </Alert>
        )}

        <DataTable
          label="Cuentas de usuarios"
          columns={accountColumns}
          rows={filteredAccounts}
          getRowKey={(user) => user.id}
          minWidth={680}
          emptyMessage={
            isClientFilterActive
              ? "No encontramos cuentas que coincidan con los filtros en esta página."
              : "No hay cuentas registradas."
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
          <span>
            Mostrando {filteredAccounts.length} de {usersResult.meta.total}{" "}
            cuentas
          </span>
          <span>
            Página {usersResult.meta.page} de{" "}
            {Math.max(1, usersResult.meta.totalPages)}
          </span>
        </div>

        <Pagination
          page={usersResult.meta.page}
          pageCount={usersResult.meta.totalPages}
          onPageChange={(nextPage) => navigateWithParam("page", nextPage)}
        />
      </section>
    </div>
  );
}
