# Manual de usuario

> **Proyecto:** Plataforma de Proyectos Finales TUP UTN.BA  
> **Alcance:** funcionalidades disponibles en la interfaz actual

## 1. Acceder a la plataforma

En el entorno local, iniciá los servicios siguiendo el apartado de Docker del [README raíz](../README.md) y abrí `http://localhost:3000`. Las direcciones pueden variar si se cambian los puertos.

La navegación pública permite ir a **Inicio**, **Proyectos** y **Estudiantes**. Las secciones de gestión requieren iniciar sesión y los permisos dependen del rol asignado a la cuenta.

## 2. Crear una cuenta e iniciar sesión

1. Desde **Iniciar sesión**, elegí **Crear cuenta** (ruta `/register`).
2. Completá nombre, apellido, correo y contraseña; aceptá los términos de uso y la política de publicación.
3. Enviá la solicitud. El registro público solicita una cuenta de alumno.
4. La cuenta queda **pendiente de aprobación**. No vas a poder iniciar sesión hasta que un administrador la habilite.
5. Una vez aprobada, ingresá en `/login` con tu correo y contraseña. Al salir, usá la opción **Salir** del menú de usuario.

Si olvidaste la contraseña, seleccioná **¿Olvidaste tu contraseña?** en el inicio de sesión, ingresá el correo y seguí el enlace recibido. En el entorno local, los mensajes se consultan en Mailpit (`http://localhost:8025`); no se envían a una casilla externa.

### Cuentas de demostración local

Luego de ejecutar el seed indicado en el README, se pueden usar estas cuentas:

| Rol | Usuario | Contraseña |
| --- | --- | --- |
| Administrador | `admin@utn.edu.ar` | `password1234` |
| Docente | `docente@utn.edu.ar` | `password1234` |
| Alumno | `alumno@utn.edu.ar` | `password1234` |

Son credenciales exclusivas para probar el entorno local. No usar en producción.

## 3. Funciones públicas

### Explorar proyectos

1. Abrí **Proyectos** (`/proyectos`).
2. Buscá por texto y combiná los filtros disponibles de año, categoría y tecnología.
3. Usá la paginación para recorrer los resultados.
4. Abrí una tarjeta para ver el detalle, los enlaces disponibles y las referencias multimedia.

El catálogo muestra únicamente proyectos aprobados y públicos. Un proyecto pendiente, observado, rechazado o privado no aparece en el catálogo.

### Consultar estudiantes

En **Estudiantes** (`/estudiantes`) podés buscar perfiles públicos y filtrar por habilidades. Al abrir un resultado se muestra el detalle del perfil y los proyectos públicos vinculados.

## 4. Tareas del alumno

### Editar el perfil

1. Iniciá sesión con una cuenta de alumno.
2. Abrí **Mi perfil** (`/perfil`).
3. Actualizá los campos disponibles, como biografía, posición, enlaces, habilidades y visibilidad del perfil.
4. Guardá los cambios. Si el perfil es privado, no aparece en el directorio público.

### Crear y enviar un proyecto

1. Entrá en **Mis proyectos** (`/mis-proyectos`) y elegí **Cargar proyecto**.
2. Completá título, descripción y año. Seleccioná una categoría y las tecnologías utilizadas si corresponde.
3. Agregá, opcionalmente, las URLs del repositorio y de la demo.
4. Elegí **Guardar borrador** para continuar más tarde, o aceptá la declaración de autoría y elegí **Enviar a revisión**.
5. Consultá el estado y los comentarios docentes desde **Mis proyectos**. Los estados que pueden aparecer son borrador, en revisión, observado, aprobado o rechazado.

Si el docente observa el proyecto, editá los datos indicados y volvé a enviarlo a revisión. Si modificás un proyecto aprobado, el sistema lo saca temporalmente del catálogo y lo vuelve a enviar a revisión.

> **Alcance actual:** el formulario no carga archivos multimedia ni gestiona invitaciones a integrantes. Los proyectos pueden contener vínculos multimedia y relaciones con integrantes en los datos del sistema, pero no se administran desde este flujo.

## 5. Tareas del docente

1. Iniciá sesión con una cuenta docente.
2. Abrí **Proyectos asignados** (`/docente`).
3. Entrá al proyecto de la bandeja para revisar su información.
4. Elegí **Aprobar**, **Observar** o **Rechazar**. Para observar o rechazar, escribí un comentario que explique la decisión.
5. Confirmá el dictamen. El proyecto pasa al estado correspondiente y se genera una notificación para el alumno.

Los proyectos aprobados solo serán visibles en el catálogo si además están marcados como públicos.

## 6. Tareas del administrador

### Gestionar cuentas

En **Usuarios** (`/admin/usuarios`) podés consultar solicitudes pendientes y cuentas existentes, buscar y paginar los listados. Según el estado de la cuenta, podés aprobar o rechazar solicitudes, crear cuentas, modificar roles, suspenderlas o reactivarlas.

### Consultar proyectos y auditoría

- **Proyectos** (`/admin/proyectos`): consulta el listado general, filtra por estado y visibilidad, busca por proyecto o autor y ordena por año. La pantalla actual es de consulta; no ofrece acciones para editar o eliminar proyectos.
- **Logs** (`/admin/logs`): consulta registros de auditoría. Esta sección está restringida a administradores.

## 7. Notificaciones

El ícono de campana del menú muestra notificaciones recientes y el contador de pendientes. Abrí una notificación para marcarla como leída; también podés marcar todas como leídas desde el desplegable. La lista se actualiza periódicamente mientras la página está visible.

## 8. Problemas frecuentes

| Situación | Qué hacer |
| --- | --- |
| La cuenta está pendiente | Esperá la aprobación de un administrador. |
| La cuenta está suspendida | Contactá al administrador de la plataforma. |
| No llega un correo durante la prueba local | Confirmá que Mailpit esté levantado y revisá `http://localhost:8025`. |
| No aparece un proyecto en el catálogo | Verificá que esté aprobado y marcado como público. |
| No podés abrir una sección de gestión | Confirmá que iniciaste sesión con una cuenta activa y con el rol requerido. |
| No hay docente disponible al enviar un proyecto | El administrador debe habilitar al menos una cuenta docente activa. |
