# Guía de Desarrollo — Backend (API)

Guía rápida de convenciones y patrones usados en `apps/api` (NestJS + TypeORM + PostgreSQL) para sumar módulos nuevos sin romper la autenticación, los permisos ni el envío de correos.

---

## 1. Crear un recurso nuevo

Cada recurso vive en su propia carpeta dentro de `src/` (por ejemplo, `src/projects/`).

### Estructura recomendada

```text
src/projects/
├── dto/
│   ├── create-project.dto.ts
│   └── update-project.dto.ts
├── entities/
│   └── project.entity.ts
├── projects.controller.ts
├── projects.service.ts
└── projects.module.ts
```

### Pasos para agregarlo

1. **Entidad (`entities/`):** definí la tabla con TypeORM especificando los tipos de columna explícitamente (`type: 'varchar'`, `type: 'timestamptz'`, etc.).
2. **DTOs (`dto/`):** validá siempre los inputs con `class-validator`. El `ValidationPipe` global limpia propiedades extra que no estén declaradas en el DTO.
3. **Servicio (`*.service.ts`):** concentrá acá la lógica de negocio y el acceso al repositorio (`@InjectRepository(Project)`). No accedas a repositorios de otros módulos directamente; importá el módulo y usá su servicio.
4. **Controlador (`*.controller.ts`):** definí las rutas y declará siempre los permisos (ver sección 2).
5. **Módulo (`*.module.ts`):** registrá `TypeOrmModule.forFeature([Project])` y sumá el módulo en `src/app.module.ts`.

> **Nota sobre contraseñas y datos sensibles:** Si una entidad tiene campos que nunca deben devolverse en las respuestas (como `password` en `User`), marcalos con `@Column({ select: false })`. Cuando necesites leerlos en un caso puntual, pedilos explícitamente con `.addSelect(...)` en un `QueryBuilder`.

---

## 2. Autenticación y Permisos (Roles)

La API tiene registrados **dos guards globales**:

1. **Autenticación (`@nestjs/authentication`):** todas las rutas requieren un JWT válido en `Authorization: Bearer <token>`, salvo que tengan `@Public()`.
2. **Autorización (`@nestjs/authorization`):** todas las rutas autenticadas **se deniegan por defecto** si no declaran una regla de permiso con `@Can`.

### Decoradores principales

| Decorador        | Dónde usarlo         | Qué hace                                                                                                 |
| ---------------- | -------------------- | -------------------------------------------------------------------------------------------------------- |
| `@Public()`      | Ruta o controlador   | Permite acceso sin token (ej. `sign-in`, `sign-up`, catálogos públicos). No necesita `@Can`.             |
| `@Can.Anyone()`  | Ruta o controlador   | Permite acceso a cualquier usuario autenticado y activo, sin importar el rol (ej. `GET /api/auth/me`).   |
| `@Can(...)`      | Ruta o controlador   | Restringe el acceso según la política/rol definido en el módulo de autorización.                         |
| `@CurrentUser()` | Parámetro del método | Inyecta el usuario autenticado (`SafeUser`). También acepta una propiedad puntual: `@CurrentUser('id')`. |

### Ejemplo en un controlador

```ts
import { Controller, Get, Post, Body } from '@nestjs/common';
import { CurrentUser, Public } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import type { SafeUser } from '../users/entities/user.entity';

@Controller('projects')
export class ProjectsController {
  @Public()
  @Get()
  findAllPublic() {
    // Ruta abierta, no requiere token
  }

  @Get('mine')
  @Can.Anyone()
  findMine(@CurrentUser() user: SafeUser) {
    // Cualquier usuario logueado y activo
  }

  @Post()
  @Can(/* tu regla de permiso */)
  create(@CurrentUser('id') userId: string, @Body() dto: CreateProjectDto) {
    // Solo roles autorizados
  }
}
```

> **Nota sobre usuarios suspendidos o pendientes:** `JwtAuthProvider` valida contra la base de datos que el usuario siga en estado `active` en cada request. Si un administrador suspende una cuenta, sus tokens dejan de funcionar al instante y se revocan todos sus `refresh_tokens`.

---

## 3. Envío de correos (`@nestjs/mail`)

El módulo de correo (`AppMailModule`) ya está configurado de forma global. En desarrollo, todos los envíos salen por SMTP hacia **Mailpit** (`http://localhost:8025`) y no llegan a casillas reales.

### Cómo crear y enviar un correo nuevo

1. **Creá una clase `Mailable`** dentro de tu módulo (por ejemplo, `src/users/mails/account-approved.mail.ts`):

```ts
import { Injectable } from '@nestjs/common';
import type { Mailable } from '@nestjs/mail';

export interface AccountApprovedData {
  name: string;
  loginUrl: string;
}

@Injectable()
export class AccountApprovedMail implements Mailable<AccountApprovedData> {
  render({ name, loginUrl }: AccountApprovedData) {
    return {
      subject: 'Tu cuenta fue aprobada',
      text: `Hola ${name}, tu cuenta ya está activa. Ingresá desde: ${loginUrl}`,
      html: `<p>Hola ${name},</p><p>Tu cuenta ya está activa. <a href="${loginUrl}">Iniciar sesión</a></p>`,
    };
  }
}
```

2. **Registrala** en el array `providers` de tu módulo.
3. **Inyectá `Mailer`** en el servicio que dispara el envío y llamá a `mailer.send(...)`:

```ts
await this.mailer.send(AccountApprovedMail, {
  to: user.email,
  data: { name: user.firstName, loginUrl: `${frontendUrl}/login` },
});
```

> **Nota sobre transportes:** El transporte se define con `MAIL_TRANSPORT` en `apps/api/.env` (`smtp` para Mailpit en Docker, `file` para guardar archivos `.eml` en `var/mail`, o `resend` para producción). No hace falta tocar código al cambiar de entorno.

---

## 4. Base de datos y persistencia de tokens

Además de las entidades de negocio, PostgreSQL guarda el estado de autenticación a través de `TypeOrmAuthenticationStore`:

| Tabla            | Qué guarda                                                                 |
| ---------------- | -------------------------------------------------------------------------- |
| `refresh_tokens` | Hashes SHA-256 de los refresh tokens, familias y estado de revocación.     |
| `email_tokens`   | Hashes SHA-256 de enlaces temporales (ej. restablecimiento de contraseña). |
| `sessions`       | Registro de sesiones requerido por `@nestjs/authentication`.               |

> **Nota sobre seguridad:** Nunca se guardan tokens en texto plano en la base de datos. Si necesitás probar un enlace de recuperación en desarrollo, copialo directamente desde Mailpit (`http://localhost:8025`).

---

## 5. Comandos útiles de la API

Todos los comandos se ejecutan desde la raíz del repositorio contra el contenedor `api`:

```bash
# Ver logs de la API en tiempo real
docker compose logs -f api

# Cargar usuarios de prueba (idempotente)
docker compose exec api npm run seed

# Correr tests
docker compose exec api npm run test
```

## 6. Logs de auditoría

El middleware registra los errores HTTP, incluidos los rechazos de
autenticación; los servicios registran eventos relevantes como cambios de
proyectos y cuentas. Los GET exitosos no se guardan. Los eventos incluyen los
campos modificados, pero no cuerpos, contraseñas, tokens, comentarios ni valores
de campos de texto libre. La API `GET /api/audit-logs` y la sección
`/admin/logs` están reservadas a administradores.

En desarrollo, TypeORM crea y actualiza la tabla mediante `synchronize`. Antes
de desplegar en producción (donde `synchronize` está desactivado), ejecutar en
orden `apps/api/migrations/20261228-create-audit-logs.sql` y
`apps/api/migrations/20261228-add-audit-domain-events.sql` contra la base de
datos.
