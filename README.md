# Plataforma-de-Proyectos-Finales-TUP

Aplicación web de proyectos finales de alumnos de la Tecnicatura Universitaria en Programación.

## Documentación

- [Manual de usuario](doc/manual-de-usuario.md)
- [Documentación técnica](doc/documentacion-tecnica.md)
- [Requerimientos](doc/requerimientos.md)
- [Casos de uso](doc/casos-de-uso.md)
- [Diagrama entidad-relación](doc/diagramas/DER.puml)

## Entorno de Desarrollo con Docker

### Requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado y corriendo.

### 1. Configurar variables de entorno

Antes de ejecutar el proyecto por primera vez, hay que copiar los archivos de ejemplo y completar los valores (si es necesario cambiar los valores por defecto).

Desde la raíz del repositorio:

```bash
cp ./apps/api/.env.example ./apps/api/.env
cp ./apps/web/.env.example ./apps/web/.env
```

### 2. Levantar el proyecto

Desde la raíz del repositorio:

```bash
docker compose up
```

_Se puede usar `docker compose up -d` para ejecutar en segundo plano._

#### Servicios

| Servicio          | URL                     | Notas                                               |
| ----------------- | ----------------------- | --------------------------------------------------- |
| **Web (Next.js)** | `http://localhost:3000` | Hot-reload activo                                   |
| **API (NestJS)**  | `http://localhost:3001` | Watch mode activo                                   |
| **Mailpit**       | `http://localhost:8025` | Bandeja de correos local (SMTP en `localhost:1025`) |
| **pgAdmin**       | `http://localhost:8080` | Credenciales en `apps/api/.env`                     |
| **PostgreSQL**    | `localhost:5432`        | Base de datos del proyecto                          |

> **Nota sobre los puertos:** No hay que modificar los puertos internos en `apps/api/.env` ni `apps/web/.env`. Si necesitás cambiar algún puerto por lo que sea, lo podés hacer al levantar Docker (por ejemplo: `API_PORT=4000 docker compose up`).
>
> **Nota sobre correos (Mailpit):** En desarrollo, todos los correos que envía la API (como los enlaces de restablecimiento de contraseña) se capturan localmente en Mailpit y no salen a internet. Abrí `http://localhost:8025` para ver la bandeja de entrada y probar los enlaces.
>
> **Nota sobre pgAdmin:** La primera vez que entres, iniciá sesión con el email y contraseña configurados en `./apps/api/.env`. Una vez iniciada la sesión, registrá el servidor de PostgreSQL:
>
> 1. Seleccioná **Servers** en el panel izquierdo y andá a **Object > Register > Server...** en la barra superior.
> 2. En la pestaña **General**, escribí en **Name** el nombre que quieras.
> 3. En la pestaña **Connection**, poné `db` en **Host name/address**, y completá **Username** y **Password** con las credenciales de PostgreSQL definidas en `./apps/api/.env`.

---

### 3. Cargar datos de prueba (Seed)

Podés cargar los usuarios iniciales en PostgreSQL para probar la API y el frontend sin tener que registrar cuentas manualmente.

Desde la raíz del repositorio:

```bash
docker compose exec api npm run seed
```

_El script es idempotente: si lo corrés más de una vez, no duplica registros ni pisa los datos existentes._

#### Usuarios de prueba

| Rol / Estado         | Email                | Contraseña     |
| -------------------- | -------------------- | -------------- |
| **Admin (activo)**   | `admin@utn.edu.ar`   | `password1234` |
| **Docente (activo)** | `docente@utn.edu.ar` | `password1234` |
| **Alumno (activo)**  | `alumno@utn.edu.ar`  | `password1234` |

> **Nota sobre el seed:** Está pensado únicamente para entorno local y pruebas. Si en algún momento reseteás la base de datos con `docker compose down -v`, volvé a ejecutar este comando después de levantar los contenedores.

### 4. Comandos útiles

#### Actualizar dependencias (cuando se instalan paquetes nuevos)

Al instalar una librería nueva con `npm install` o al hacer `git pull` y alguien del equipo modificó algún `package.json`:

```bash
docker compose up --build -V
```

_Esto vuelve a construir las dependencias de los contenedores sin borrar los datos de PostgreSQL ni la configuración de pgAdmin._

#### Detener los contenedores

```bash
docker compose down
```

#### Resetear la base de datos desde cero

Si necesitás borrar todos los datos de PostgreSQL y volver a crear la base limpia:

```bash
docker compose down -v
docker compose up
```
