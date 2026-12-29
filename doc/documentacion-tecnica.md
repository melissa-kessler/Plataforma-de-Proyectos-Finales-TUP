# Documentación técnica

> **Proyecto:** Plataforma de Proyectos Finales TUP UTN.BA  
> **Alcance:** estado del código inspeccionado al 28-12-2026

## 1. Propósito y alcance

La plataforma publica proyectos finales de estudiantes, permite gestionar perfiles públicos y ofrece flujos autenticados para registrar proyectos, revisarlos y administrar cuentas. Este documento describe lo implementado en el repositorio; los requisitos funcionales y casos de uso siguen siendo la especificación de alcance y pueden incluir funcionalidades aún no disponibles.

## 2. Arquitectura

El repositorio contiene dos aplicaciones:

| Componente | Tecnología | Responsabilidad |
| --- | --- | --- |
| `apps/web` | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | Interfaz pública y paneles por rol. Usa App Router, Server Components, Server Actions y una capa BFF. |
| `apps/api` | NestJS 12, TypeScript, TypeORM | API REST, validación, autorización, lógica de negocio y persistencia. El prefijo global es `/api`. |
| Base de datos | PostgreSQL 18 | Usuarios, perfiles, proyectos y datos auxiliares. |
| Correo local | Mailpit | Captura correos de desarrollo sin enviarlos a destinatarios externos. |
| Administración DB | pgAdmin | Herramienta opcional de inspección de PostgreSQL en el entorno local. |

En Docker Compose, el navegador usa `http://localhost:3000`; la API se publica en `http://localhost:3001`; PostgreSQL, Mailpit y pgAdmin se publican en los puertos `5432`, `8025` y `8080`, respectivamente. Los puertos pueden cambiarse mediante las variables de Compose documentadas en el README raíz.

### Recorrido de una solicitud

1. El navegador interactúa con páginas y componentes Next.js.
2. Lecturas y mutaciones privadas pasan por el servidor Next.js (DAL y Server Actions) hacia la API.
3. La API valida DTOs con `ValidationPipe`, autentica y autoriza la solicitud, ejecuta la lógica de negocio y consulta TypeORM.
4. PostgreSQL persiste el resultado. Los correos transaccionales se entregan al transporte configurado; en desarrollo Compose apunta a Mailpit.

Los componentes cliente no deben llamar directamente a la API ni leer tokens. `apiFetch` y el proxy de Next.js hacen las llamadas internas; cookies `HttpOnly` protegen las credenciales de sesión.

## 3. Estructura relevante

```text
apps/
  api/
    src/
      auth/                 # Credenciales, sesión y restablecimiento
      users/                # Cuentas, roles y estados
      profiles/             # Perfil privado y consulta pública
      projects/             # Catálogo público y listado administrativo
      student-projects/     # Alta, edición y envío a revisión
      reviews/              # Bandeja docente e historial de dictámenes
      categories/           # Categorías del catálogo
      technologies/         # Tecnologías del catálogo
      multimedia/           # Referencias multimedia de proyectos
      notifications/        # Notificaciones por usuario
      audit-logs/           # Auditoría
      seed/                 # Datos iniciales/de prueba
  web/
    src/
      app/                  # Rutas, layouts y pantallas
      actions/              # Server Actions
      lib/                  # DAL, API client, validaciones y tipos
      components/           # Componentes reutilizables
doc/
  diagramas/DER.puml
  requerimientos.md
  casos-de-uso.md
  manual-de-usuario.md
  documentacion-tecnica.md
```

Los módulos backend se registran en `apps/api/src/app.module.ts`. El frontend mantiene rutas y etiquetas centrales en `apps/web/src/constants/index.ts`.

## 4. API y módulos

Todas las rutas de la API comienzan con `/api`. La autorización es denegada por defecto para endpoints autenticados; las rutas públicas usan `@Public()` y las privadas declaran permisos con `@Can(...)` o `@Can.Anyone()`.

| Recurso | Operaciones principales |
| --- | --- |
| `/auth` | Alta e inicio de sesión, usuario actual, renovación y revocación de sesión. |
| `/auth/password` | Solicitar y completar el restablecimiento de contraseña. |
| `/users` | Listado, alta administrativa, aprobación/rechazo, modificación de roles, suspensión y reactivación. |
| `/profiles` | Listado y detalle público; lectura y actualización del perfil propio. |
| `/projects/catalog` | Catálogo público paginado, detalle y opciones de filtro (años, categorías y tecnologías). |
| `/projects/admin` | Listado administrativo de proyectos. |
| `/my-projects` | Crear borrador, recuperar/actualizar proyecto propio y enviarlo o reenviarlo a revisión. |
| `/reviews` | Bandeja docente, proyectos propios del alumno, detalle, dictamen e historial. |
| `/categories`, `/technologies` | Consulta pública y mantenimiento con permisos. |
| `/multimedia` | Operaciones CRUD sobre referencias multimedia. |
| `/notifications` | Listar, contar no leídas y marcar notificaciones como leídas. |
| `/audit-logs` | Consulta administrativa de auditoría. |

Los DTOs se validan con `class-validator`; el pipe global transforma los valores, descarta propiedades extra declaradas como no permitidas y rechaza entradas fuera del DTO (`whitelist`, `forbidNonWhitelisted`, `transform`).

## 5. Autenticación y autorización

- Los roles persistidos son `admin`, `professor` y `student`, en la columna PostgreSQL `user_role_enum[]`; un usuario puede tener más de un rol.
- Los estados de cuenta son `active`, `pending` y `suspended`. Un registro público crea una cuenta pendiente; solo una cuenta activa puede iniciar sesión.
- El backend emite un access token JWT de 15 minutos y gestiona refresh tokens mediante `@nestjs/authentication`.
- El frontend guarda tokens e indicador de sesión en cookies `HttpOnly`; renueva el access token desde el proxy y adjunta el Bearer desde el cliente servidor `apiFetch`.
- El restablecimiento de contraseña usa enlaces temporales y correo. En desarrollo, revisar el mensaje en Mailpit (`http://localhost:8025`).
- La columna `password` almacena el hash generado por `PasswordHasher`; no se debe registrar ni devolver. La propiedad se excluye por defecto en consultas TypeORM.

## 6. Modelo de datos

El DER actualizado está en [diagramas/DER.puml](diagramas/DER.puml). Las entidades del modelo de negocio son:

- `users` y `profiles`: identidad, roles/estado y perfil profesional 1:1.
- `projects`: autor, revisor asignado, estado de publicación, categoría opcional, datos descriptivos y enlaces.
- `categories`, `technologies` y `publication_statuses`: catálogos referenciados.
- `project_technologies` y `project_members`: tablas puente N:M.
- `multimedia`: URL y orden de referencia multimedia por proyecto.
- `reviews`: historial de dictámenes asociado a proyecto y docente.
- `notifications`: avisos asociados al destinatario.
- `audit_logs`: eventos de dominio y solicitudes HTTP auditables.
- `sessions`, `refresh_tokens` y `email_tokens`: persistencia de la librería de autenticación.

La lista actual de estados de publicación es `draft`, `pending`, `observed`, `approved` y `rejected`. El catálogo público solo devuelve proyectos aprobados y marcados como públicos.

**Diferencias importantes respecto de modelos conceptuales anteriores:**

- No hay tablas `ROL` ni `ESTADO` separadas; roles y estado de cuenta viven en `users`.
- Los datos actuales del perfil son avatar, posición, email público, biografía, enlaces y habilidades; no hay campo de carrera.
- `project_members` solo almacena pertenencia; no hay entidad ni ciclo de invitación/aceptación.
- Multimedia persiste una URL y un orden. El formulario actual no carga archivos ni se integra con almacenamiento externo.
- `audit_logs.actor_id` y `entity_id` son referencias informativas, no claves foráneas. Las entidades de autenticación tampoco declaran FK desde sus campos `user_id` a `users`.

## 7. Ejecución y configuración local

La guía reproducible de Docker, variables de entorno, seed, usuarios de prueba y comandos de operación está en el [README raíz](../README.md). En resumen:

1. Crear `apps/api/.env` y `apps/web/.env` desde sus archivos `.env.example`.
2. Ejecutar `docker compose up` desde la raíz.
3. Si se necesitan datos de demostración, ejecutar `docker compose exec api npm run seed`.

El seed es idempotente y está destinado a desarrollo. Las credenciales de prueba del README no deben reutilizarse en ambientes publicados. Las variables principales incluyen conexión a PostgreSQL, `JWT_SECRET`, `FRONTEND_URL`, `API_INTERNAL_URL` y configuración del transporte de correo; completar los archivos de ejemplo sin compartir secretos.

## 8. Persistencia y despliegue

TypeORM usa `synchronize` fuera de producción y lo desactiva cuando `NODE_ENV=production`. No habilitar sincronización de esquema en producción.

En Docker, el volumen `pgdata` conserva PostgreSQL y `pgadmindata` conserva pgAdmin. `docker compose down` detiene los servicios sin borrar datos; `docker compose down -v` elimina también los volúmenes y sus datos.

## 9. Calidad y comandos de desarrollo

Desde la raíz, los comandos Compose disponibles incluyen:

```bash
docker compose exec api npm run test
docker compose exec api npm run test:e2e
docker compose exec api npm run lint
docker compose exec web npm test -- --runInBand
docker compose exec web npm run lint
```

Para compilar cada aplicación desde su directorio se usan `npm run build`. Consultar las guías de desarrollo de [API](../apps/api/docs/guia_de_desarrollo.md) y [web](../apps/web/docs/guia_de_desarrollo.md) para convenciones de módulos, seguridad y patrones de frontend.

## 10. Alcance pendiente visible en la implementación

Los requisitos documentan invitaciones de integrantes, carga de archivos multimedia y declaraciones de autorización de código/autoría más amplias que el formulario actual. Hoy el proyecto permite asociar integrantes en los datos, pero el formulario no gestiona invitaciones; los adjuntos se representan con URLs y no se cargan desde la interfaz; el envío registra aceptación de autoría, no una autorización de código independiente. El dashboard del alumno/docente también tiene distinto nivel de detalle: los flujos concretos disponibles están en `Mis proyectos` y en la bandeja `/docente`.
