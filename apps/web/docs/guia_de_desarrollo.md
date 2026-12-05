# Guía de desarrollo — Frontend (Next.js 16)

Este frontend funciona bajo el patrón **BFF (_Backend for Frontend_)** conectado a nuestra API en NestJS.  
Los tokens JWT (`access_token` y `refresh_token`) junto con el indicador `auth_remember` ("Recordarme") se almacenan en cookies **`HttpOnly`**, por lo que **nunca se acceden desde el navegador** ni se envían headers `Authorization` manualmente desde componentes cliente.

Las llamadas servidor-a-servidor (`apiFetch` y `src/proxy.ts`) usan la variable `API_INTERNAL_URL` (en Docker apunta a `http://api:3001`; para correr el frontend fuera de Docker definí `API_INTERNAL_URL=http://localhost:3001` en `apps/web/.env`).

---

## Estructura por módulo

Cada recurso de la aplicación (`/projects`, `/users`, etc.) sigue el mismo molde apoyándose en la infraestructura de autenticación y UI ya implementada:

```text
src/
├── proxy.ts                         # Refresco automático de JWT y redirecciones optimistas
├── constants/
│   └── index.ts                     # ROUTES, NAV_LINKS, ROLE_HOME, LIMITS, estados, etc.
├── components/
│   └── index.ts                     # Barrel del UI kit (importar siempre desde "@/components")
├── lib/
│   ├── api/
│   │   └── server-client.ts         # apiFetch y ApiError (adjunta Bearer automáticamente)
│   ├── auth/
│   │   ├── cookies.ts               # AUTH_COOKIES y opciones de cookies HttpOnly
│   │   ├── session.ts               # createSession, deleteSession, getAccessToken, getRefreshToken (server-only)
│   │   ├── types.ts                 # UserRole, UserStatus, SafeUser, AuthResponse, RefreshResponse
│   │   ├── schemas.ts               # signInSchema, signUpSchema, getSafeRedirect
│   │   └── dal.ts                   # getCurrentUser, requireAuth, requireRole, assertRole (server-only)
│   └── <modulo>/
│       ├── types.ts                 # Tipos del módulo (opcional)
│       ├── schemas.ts               # Validaciones Zod y tipos inferidos
│       └── dal.ts                   # Lecturas (GET) con cache() y server-only
├── actions/
│   ├── auth.ts                      # signInAction, signUpAction, signOutAction
│   └── <modulo>.ts                  # Mutaciones (POST, PATCH, DELETE) como Server Actions
└── app/
    ├── _components/
    │   ├── site-header.tsx          # Header SSR con <Suspense> (público o autenticado según sesión)
    │   └── authenticated-header.tsx # Navbar por rol + UserMenu con cierre de sesión
    ├── (auth)/                      # Grupo de rutas de ingreso y registro
    │   ├── layout.tsx               # SplitAuthLayout + AuthTabs
    │   ├── _components/auth-tabs.tsx
    │   ├── login/
    │   └── register/
    ├── (public)/                    # Páginas públicas con SiteLayout + SiteHeader + PublicFooter
    │   ├── layout.tsx
    │   └── page.tsx
    └── <modulo>/
        ├── layout.tsx               # Opcional si tiene layout propio (ej. DashboardLayout)
        ├── page.tsx                 # Server Component con <Suspense>
        └── _components/             # Componentes cliente específicos de la ruta
```

---

## Autenticación y autorización ya disponibles

Antes de crear un módulo nuevo, revisá las piezas que ya podés reutilizar directamente:

### 1. Helpers del DAL (`src/lib/auth/dal.ts`)

| Helper | Qué hace si falla | Dónde usarlo |
| --- | --- | --- |
| `getCurrentUser()` | Devuelve `null` | Componentes opcionales de sesión (ej. `SiteHeader`) |
| `requireAuth()` | Redirige a `/login` | Páginas (`page.tsx`) y lecturas del `dal.ts` privadas |
| `requireRole(allowed)` | Redirige a `/login` (sin sesión) o `/` (sin rol) | Páginas y lecturas del `dal.ts` restringidas por rol |
| `assertRole(allowed)` | Lanza `ApiError` (`401` o `403`) | Server Actions (`src/actions/*.ts`) |

- `getCurrentUser()` ya está envuelto con `cache()` de React, por lo que llamarlo varias veces en un mismo request solo hace una petición a `/api/auth/me`.

### 2. Server Actions de sesión (`src/actions/auth.ts`)

- `signInAction(values, next?)`: valida con `signInSchema`, autentica contra `/api/auth/sign-in`, guarda cookies `HttpOnly` con `createSession` y redirige a `getSafeRedirect(next)`.
- `signUpAction(values)`: valida con `signUpSchema`, registra en `/api/auth/sign-up` y devuelve `{ ok, error, fieldErrors }`.
- `signOutAction()`: revoca el `refreshToken` en `/api/auth/revoke` (`{ auth: false }`), borra las cookies con `deleteSession()` y redirige a `/login`.

### 3. Roles de backend vs. constantes de UI

- En **`src/lib/auth/types.ts`** y la API NestJS, `UserRole` usa `"admin" | "professor" | "student"`. Usá estos valores en `requireRole(...)` y `assertRole(...)`.
- En **`src/constants/index.ts`**, la navegación y etiquetas de UI (`NAV_LINKS`, `ROLE_LABELS`, `ROLE_HOME`) usan `"admin" | "docente" | "alumno"`. `AuthenticatedHeader` ya se encarga de mapear `UserRole[]` al rol de navegación correspondiente.

### 4. Barra de navegación con sesión y cierre de sesión (`SiteHeader`)

Si una nueva sección necesita la barra superior institucional con soporte automático de sesión y botón **Salir** (`UserMenu`), reutilizá `SiteLayout` con `header={<SiteHeader />}` desde `@/app/_components/site-header` (sin modificar nada en `src/components/`). `SiteHeader` ya encapsula `<Suspense>` y decide entre `PublicHeader` y `AuthenticatedHeader`.

---

## Cómo agregar un nuevo módulo (ej. `/projects`)

### 1. Definir validaciones en `src/lib/projects/schemas.ts`

Acá van los esquemas de Zod para validar formularios y parámetros antes de pegarle a NestJS.

```ts
import { z } from "zod";

export const createProjectSchema = z.object({
    title: z
        .string()
        .trim()
        .min(3, "El título debe tener al menos 3 caracteres."),
    description: z
        .string()
        .trim()
        .min(10, "La descripción es demasiado corta."),
    repositoryUrl: z
        .string()
        .url("Ingresá una URL válida.")
        .optional()
        .or(z.literal("")),
});

export type CreateProjectValues = z.infer<typeof createProjectSchema>;
```

### 2. Crear lecturas (`GET`) en `src/lib/projects/dal.ts`

Toda consulta a la API desde páginas o layouts vive en el DAL.

- Usar `import "server-only"` arriba del archivo.
- Envolver las funciones con `cache()` de React para evitar requests duplicados en el mismo render.
- Validar sesión/rol con `requireAuth()` o `requireRole(...)` antes de llamar a `apiFetch`.

```ts
import "server-only";
import { cache } from "react";
import { apiFetch } from "@/lib/api/server-client";
import { requireAuth, requireRole } from "@/lib/auth/dal";

export interface Project {
    id: string;
    title: string;
    description: string;
}

export const getProjects = cache(async (): Promise<Project[]> => {
    await requireAuth(); // Omitir si el listado es público
    return apiFetch<Project[]>("/api/projects");
});

export const getProjectsForReview = cache(async (): Promise<Project[]> => {
    await requireRole(["professor", "admin"]);
    return apiFetch<Project[]>("/api/projects/review");
});

export const getProjectById = cache(async (id: string): Promise<Project> => {
    return apiFetch<Project>(`/api/projects/${id}`, { auth: false }); // auth: false en endpoints públicos
});
```

### 3. Crear mutaciones (`POST` / `PATCH` / `DELETE`) en `src/actions/projects.ts`

Cualquier acción disparada por un formulario o botón va como **Server Action**.

- Validar entrada con Zod (`safeParse`).
- Validar permisos con `assertRole(...)` (o `getCurrentUser()`).
- Llamar a `revalidatePath(...)` al terminar para actualizar la UI sin recargar la página.

```ts
"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import { assertRole } from "@/lib/auth/dal";
import {
    createProjectSchema,
    type CreateProjectValues,
} from "@/lib/projects/schemas";

export type ProjectActionResult = {
    ok?: boolean;
    error?: string;
    fieldErrors?: Record<string, string[] | undefined>;
};

export async function createProjectAction(
    values: CreateProjectValues,
): Promise<ProjectActionResult> {
    const parsed = createProjectSchema.safeParse(values);
    if (!parsed.success) {
        return {
            error: parsed.error.issues[0]?.message ?? "Revisá los datos.",
            fieldErrors: parsed.error.flatten().fieldErrors,
        };
    }

    try {
        await assertRole(["student", "professor", "admin"]);

        await apiFetch("/api/projects", {
            method: "POST",
            body: parsed.data,
        });

        revalidatePath("/projects");
        return { ok: true };
    } catch (err) {
        if (err instanceof ApiError) return { error: err.message };
        return { error: "No se pudo crear el proyecto." };
    }
}
```

### 4. Crear la página y componentes cliente en `src/app/projects/`

Como el proyecto tiene `cacheComponents: true` en `next.config.ts`, **todo componente que lea cookies, `searchParams` o llame al DAL debe estar envuelto en `<Suspense>`**.

Usá los componentes del UI kit desde `@/components`. Si la página vive dentro de `SiteLayout` (por ejemplo dentro de `(public)/` o con un `layout.tsx` propio), **no agregues otro `<main>`** porque `SiteLayout` ya lo provee.

```tsx
import { Suspense } from "react";
import { Card, Container, SectionHeading } from "@/components";
import { getProjects } from "@/lib/projects/dal";

async function ProjectsList() {
    const projects = await getProjects();

    return (
        <ul className="grid gap-4">
            {projects.map((project) => (
                <Card as="li" key={project.id} padding="md">
                    <h2 className="text-lg font-semibold">{project.title}</h2>
                    <p className="mt-1 text-sm text-ink-muted">
                        {project.description}
                    </p>
                </Card>
            ))}
        </ul>
    );
}

export default function ProjectsPage() {
    return (
        <Container className="space-y-6 py-10">
            <SectionHeading eyebrow="GESTIÓN" title="Proyectos" />
            <Suspense
                fallback={
                    <p className="text-sm text-ink-muted">
                        Cargando proyectos…
                    </p>
                }
            >
                <ProjectsList />
            </Suspense>
        </Container>
    );
}
```

Si la ruta necesita interactividad (formularios, filtros, botones), creá un componente `"use client"` dentro de `src/app/<modulo>/_components/` que invoque la Server Action y maneje `error` / `isPending` (podés tomar de referencia `src/app/(auth)/login/_components/login-client.tsx` o `src/app/(auth)/register/_components/register-client.tsx`):

```tsx
"use client";

import { useState, useTransition } from "react";
import { Alert, Button } from "@/components";
import { createProjectAction } from "@/actions/projects";

export function CreateProjectForm() {
    const [error, setError] = useState<string | undefined>();
    const [isPending, startTransition] = useTransition();

    const handleSubmit = () => {
        setError(undefined);
        startTransition(async () => {
            const result = await createProjectAction({
                title: "Nuevo proyecto",
                description: "Descripción inicial del trabajo final.",
            });
            if (result.error) setError(result.error);
        });
    };

    return (
        <div className="space-y-4">
            {error && (
                <Alert tone="error" size="sm">
                    {error}
                </Alert>
            )}
            <Button onClick={handleSubmit} disabled={isPending}>
                {isPending ? "Guardando…" : "Crear proyecto"}
            </Button>
        </div>
    );
}
```

Para el layout del módulo:
- **Rutas públicas** (que pueden variar la barra superior si el usuario está logueado): ubicá la carpeta dentro de `src/app/(public)/` para heredar `SiteLayout` + `SiteHeader` + `PublicFooter`.
- **Rutas privadas o paneles** (ej. `/dashboard`, `/admin`, `/docente`): agregá un `layout.tsx` en el segmento usando `SiteLayout` con `header={<SiteHeader />}` (y `DashboardLayout` cuando lleve barra lateral), sin `await` de sesión en el nivel superior del layout.

### 5. Proteger la ruta en `src/proxy.ts` y registrar rutas en `src/constants/index.ts`

Si la nueva ruta es privada, agregá el prefijo en `PROTECTED_PREFIXES` dentro de `src/proxy.ts` para redirigir rápido a `/login?next=<ruta>`:

```ts
const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/perfil", "/projects"];
```

Además, `src/proxy.ts` renueva automáticamente el `access_token` contra `/api/auth/refresh` cuando está por vencer (margen de 30s, deduplicando llamadas concurrentes con `inflightRefreshes`) y redirige a `/dashboard` si un usuario autenticado entra a `/login` o `/register`.

_(Nota: `proxy.ts` es solo una redirección optimista. La seguridad real siempre se valida en el DAL con `requireAuth`/`requireRole` y en NestJS)._

Si agregás nuevas rutas o ítems de menú, definilos centralizados en `ROUTES` (y `NAV_LINKS` si corresponde) dentro de `src/constants/index.ts`.

---

## Reglas clave del equipo

- **Nunca hagas `fetch` directo a NestJS desde un `"use client"`.** Usá Server Components + DAL para leer datos y Server Actions para modificarlos.
- **No manejes tokens a mano.** `apiFetch` ya lee la cookie `HttpOnly` y adjunta el header `Authorization: Bearer ...` automáticamente. Si un endpoint es público (como `/api/auth/sign-in`, `/api/auth/sign-up` o `/api/auth/revoke`), pasá `{ auth: false }`.
- **Diferencia entre `require*` y `assert*`:**
    - En **páginas (`page.tsx` / `dal.ts`)**: usá `requireAuth()` o `requireRole(...)` (redirigen a `/login` o `/`).
    - En **Server Actions (`actions/`)**: usá `assertRole(...)` (lanza `ApiError` para mostrar el mensaje en pantalla).
- **Reglas de `cacheComponents: true`:**
    - Nunca llames a `getCurrentUser()`, `requireAuth()` o `requireRole()` en el nivel superior de un `layout.tsx` ni fuera de un `<Suspense>`, porque bloquean el render estático y fallan en el build.
    - El `fallback` de `<Suspense>` debe ser estático (evitá usar `usePathname()` u otros hooks dependientes de la request dentro del fallback, tal como hace `HeaderFallback` en `src/app/_components/site-header.tsx`).
- **No importar archivos de `dal.ts`, `session.ts` o `server-client.ts` en `"use client"`.** Tienen `import "server-only"` y van a frenar el build a propósito.
- **No modifiques los componentes base en `src/components/`.** Importalos desde `@/components`; si necesitás conectar hooks, acciones o rutas específicas, creá un wrapper dentro de `src/app/.../_components/`.
- **Cuándo usar un Route Handler (`src/app/api/<recurso>/route.ts`):** solo si un componente cliente necesita hacer `fetch` en tiempo real desde el navegador (por ejemplo, un buscador _typeahead_ o scroll infinito). Ese Route Handler llama internamente a `apiFetch(...)` para mantener los tokens ocultos en el servidor.
