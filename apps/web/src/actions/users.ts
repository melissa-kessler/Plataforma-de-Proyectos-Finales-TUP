"use server";

import { revalidatePath } from "next/cache";
import { ROUTES } from "@/constants";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import { assertRole } from "@/lib/auth/dal";
import { createUser } from "@/lib/users/api";
import {
  approveUserSchema,
  createUserSchema,
  type CreateUserInput,
  updateUserRolesSchema,
  userIdSchema,
} from "@/lib/users/schemas";
import type { SafeUser, UserRole } from "@/lib/users/types";

export type UserActionResult = {
  ok?: boolean;
  data?: SafeUser;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

function revalidateUsersViews() {
  revalidatePath("/(panel)", "layout");
  revalidatePath(ROUTES.dashboard);
  revalidatePath(ROUTES.adminUsers);
}

export async function createUserAction(
  input: CreateUserInput,
): Promise<UserActionResult> {
  const parsed = createUserSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Revisá los datos ingresados.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await assertRole("admin");

    const data = await createUser({
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email,
      roles: [parsed.data.role],
    });

    revalidateUsersViews();
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: "No se pudo crear la cuenta. Intentá nuevamente." };
  }
}

export async function approveUserAction(
  id: string,
  roles?: UserRole[],
): Promise<UserActionResult> {
  const parsed = approveUserSchema.safeParse({ id, roles });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Datos de aprobación inválidos.",
    };
  }

  try {
    await assertRole("admin");

    const data = await apiFetch<SafeUser>(
      `/api/users/${parsed.data.id}/approve`,
      {
        method: "POST",
        auth: true,
        body: parsed.data.roles ? { roles: parsed.data.roles } : {},
      },
    );

    revalidateUsersViews();
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: "No se pudo aprobar la cuenta. Intentá nuevamente." };
  }
}

export async function rejectUserAction(id: string): Promise<UserActionResult> {
  const parsed = userIdSchema.safeParse(id);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "ID de usuario inválido.",
    };
  }

  try {
    await assertRole("admin");

    await apiFetch<void>(`/api/users/${parsed.data}/reject`, {
      method: "POST",
      auth: true,
    });

    revalidateUsersViews();
    return { ok: true };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: "No se pudo rechazar la solicitud. Intentá nuevamente." };
  }
}

export async function updateUserRolesAction(
  id: string,
  roles: UserRole[],
): Promise<UserActionResult> {
  const parsed = updateUserRolesSchema.safeParse({ id, roles });
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Datos de actualización de rol inválidos.",
    };
  }

  try {
    await assertRole("admin");

    const data = await apiFetch<SafeUser>(
      `/api/users/${parsed.data.id}/roles`,
      {
        method: "PATCH",
        auth: true,
        body: { roles: parsed.data.roles },
      },
    );

    revalidateUsersViews();
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: "No se pudo actualizar el rol. Intentá nuevamente." };
  }
}

export async function suspendUserAction(id: string): Promise<UserActionResult> {
  const parsed = userIdSchema.safeParse(id);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "ID de usuario inválido.",
    };
  }

  try {
    await assertRole("admin");

    const data = await apiFetch<SafeUser>(`/api/users/${parsed.data}/suspend`, {
      method: "POST",
      auth: true,
    });

    revalidateUsersViews();
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: "No se pudo suspender la cuenta. Intentá nuevamente." };
  }
}

export async function reactivateUserAction(
  id: string,
): Promise<UserActionResult> {
  const parsed = userIdSchema.safeParse(id);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "ID de usuario inválido.",
    };
  }

  try {
    await assertRole("admin");

    const data = await apiFetch<SafeUser>(
      `/api/users/${parsed.data}/reactivate`,
      {
        method: "POST",
        auth: true,
      },
    );

    revalidateUsersViews();
    return { ok: true, data };
  } catch (err) {
    if (err instanceof ApiError) {
      return { error: err.message };
    }
    return { error: "No se pudo habilitar la cuenta. Intentá nuevamente." };
  }
}
