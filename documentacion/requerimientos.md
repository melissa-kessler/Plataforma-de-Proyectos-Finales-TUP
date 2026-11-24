# Especificación de Requerimientos de Software

> **Proyecto:** Plataforma de Proyectos Finales&nbsp;  
> **Versión del documento:** 0.2  
> **Fecha:** 2026-11-22&nbsp;  
> **Autor(es):** Melissa Kessler, Mathias Latronico, Gastón Balzarini&nbsp;  
> **Estado:** `Pendiente`

## Índice

1. [Control de Versiones del Documento](#1-control-de-versiones-del-documento)  
2. [Requerimientos Funcionales](#2-requerimientos-funcionales)  
3. [Requerimientos No Funcionales](#3-requerimientos-no-funcionales)  
4. [Matriz de Trazabilidad](#4-matriz-de-trazabilidad)

## 1\. Control de Versiones del Documento

| Versión | Fecha | Autor | Descripción del Cambio |
| :---- | :---- | :---- | :---- |
| 0.1 | 2026-11-10 | \- | Borrador inicial |
| 0.2 | 2026-11-22 | \- | Registro, Rol Docente, Invitación de Integrantes, Gestión de Usuarios y Consulta de Perfiles |

&nbsp;

## 2\. Requerimientos Funcionales

> Los requerimientos funcionales describen **qué debe hacer** el sistema: comportamientos, funciones y servicios que el sistema debe proveer.

### RF-001 — Registro de Usuarios&nbsp;

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-001 |
| **Nombre** | Registro de Usuarios |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir a un usuario visitante solicitar el alta de una cuenta de estudiante, docente o administrador ingresando sus datos, quedando el acceso sujeto a la aprobación previa de un administrador.

#### Criterios de Aceptación

- [ ] El formulario de registro solicita nombre, apellido, correo electrónico, carrera y contraseña.  
- [ ] El sistema valida que el correo electrónico no se encuentre previamente registrado.  
- [ ] El sistema delega el alta de las credenciales al servicio de autenticación y crea la cuenta en estado pendiente de aprobación.  
- [ ] El sistema informa al usuario que su solicitud quedó registrada y debe esperar habilitación institucional para iniciar sesión.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RNF-003 | Infraestructura | Servidor de base de datos PostgreSQL disponible. |
| RNF-006 | Infraestructura | Servidor de autenticación externo disponible |

&nbsp;

### RF-002 — Autenticación de Usuarios

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-002 |
| **Nombre** | Autenticación de Usuarios |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir a los usuarios con rol `Alumno`,  `Docente` o `Administrador`  ingresar a la plataforma autenticándose con su correo electrónico y contraseña.

#### Criterios de Aceptación

- [ ] El sistema valida las credenciales a través del servicio de autenticación y verifica que la cuenta se encuentre aprobada.  
- [ ] El sistema permite el acceso y redirige al panel correspondiente según el rol del usuario.  
- [ ] El servidor retorna el código HTTP `401 Unauthorized` y el sistema muestra un mensaje de error si las credenciales son incorrectas la cuenta no está habilitada.  
- [ ] Las contraseñas nunca se transmiten ni almacenan en texto plano.

#### Supuestos

- **SA-001:** El usuario ya se encuentra registrado y aprobado previamente en el sistema.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-001 | Requerimiento | El usuario debe contar con una cuenta registrada. |
| RNF-003 | Infraestructura | Servidor de base de datos PostgreSQL disponible. |
| RNF-006 | Infraestructura | Servidor de autenticación externo disponible. |

&nbsp;

### RF-003 — Gestión de Perfil de Alumno

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-003 |
| **Nombre** | Gestión de Perfil de Alumno |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir al usuario con rol `Alumno` acceder a una sección de perfil para visualizar y editar su información personal y académica, configurar su visibilidad pública o privada y responder a invitaciones de participación en proyectos.

#### Criterios de Aceptación

- [ ] Al ingresar a la vista, el alumno debe visualizar sus datos personales (Nombre, Apellido, Email, Carrera, Biografía, Enlaces a LinkedIn y Github, Fecha de Creación y Proyectos Registrados).  
- [ ] El sistema debe permitir editar la información del perfil y actualizarla aplicando las validaciones de formato correspondientes.  
- [ ] El alumno puede visualizar las invitaciones pendientes a proyectos y aceptarlas o rechazarlas de forma autónoma.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-002 | Requerimiento | Requiere que el alumno se autentique correctamente. |

&nbsp;

### RF-004 — Registrar Proyecto

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-004 |
| **Nombre** | Registrar Proyecto de Alumno |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir al usuario con rol `Alumno` registrar un proyecto especificando título, descripción, año, categoría, tecnologías, integrantes, enlaces externos, visibilidad y declaraciones de autorización de código y autoría.

#### Criterios de Aceptación

- [ ] El formulario de creación valida todos los campos obligatorios y el formato de los enlaces ingresados.  
- [ ] El alumno puede definir si el proyecto será público o privado y declarar explícitamente si cuenta con autorización para mostrar el código y la autoría.  
- [ ] El sistema guarda el proyecto en estado pendiente de revisión y lo asocia al alumno creador, sin exhibirlo en el catálogo público hasta contar con aprobación docente.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-002 | Requerimiento | El alumno debe estar autenticado en el sistema. |

&nbsp;

### RF-005 — Adjuntar Multimedia

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-005 |
| **Nombre** | Adjuntar Multimedia |
| **Tipo** | Funcional |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir al usuario con rol `Alumno` adjuntar archivos multimedia de forma opcional al registrar un proyecto, definiendo su orden de aparición y cuál actúa como portada.

#### Criterios de Aceptación

- [ ] El sistema valida el formato de los archivos y el tamaño máximo permitido de los archivos antes de su carga.  
- [ ] El sistema transfiere los archivos al servicio de almacenamiento externo y vincula al proyecto las referencias resultantes junto con su orden de visualización e indicador de portada.  
- [ ] Ante una indisponibilidad del servicio de almacenamiento, el sistema notifica el error y permite completar el registro del proyecto sin adjuntos multimedia.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-004 | Requerimiento | Se ejecuta como extensión durante el registro de un proyecto. |
| RNF-004 | Infraestructura | Servicio de almacenamiento externo disponible. |

&nbsp;

### RF-006 — Invitar Integrantes

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-006 |
| **Nombre** | Invitar Integrantes |
| **Tipo** | Funcional |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir al usuario con rol `Alumno` invitar de forma opcional a otros estudiantes registrados durante el registro de un proyecto para vincular sus perfiles como integrantes del trabajo.

#### Criterios de Aceptación

- [ ] El alumno puede buscar estudiantes con cuenta activa por nombre o correo electrónico para enviarles la invitación.  
- [ ] El sistema impide enviar invitaciones duplicadas a un mismo estudiante para el mismo proyecto.  
- [ ] Las invitaciones se registran en estado pendiente hasta que cada estudiante invitado las acepte o rechace desde su perfil.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-004 | Requerimiento | Se ejecuta como extensión durante el registro de un proyecto. |

&nbsp;

&nbsp;

### RF-007 — Dashboard del Alumno

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-007 |
| **Nombre** | Dashboard del Alumno |
| **Tipo** | Funcional |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe proveer al usuario con rol `Alumno` un panel centralizado donde pueda visualizar sus proyectos registrados, el estado de revisión y la retroalimentación docente recibida.

#### Criterios de Aceptación

- [ ] El dashboard lista los proyectos registrados por el alumno junto con su estado actual de publicación.  
- [ ] El alumno puede abrir el detalle del proyecto para consultar las observaciones o motivos cargados por el docente tras la revisión.

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-002 | Requerimiento | El alumno debe estar autenticado en el sistema. |
| RF-004 | Requerimiento | Depende de que exista al menos un proyecto registrado por el alumno. |

&nbsp;

&nbsp;

### RF-008 — Revisar proyecto

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-008 |
| **Nombre** | Revisar Proyecto |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir a los usuarios con rol `Docente` (y `Administrador` por herencia)  que evaluar los proyectos postulados para aprobar su publicación, realizar observaciones o rechazarlos, registrando los comentarios de la revisión.

#### Criterios de Aceptación

- [ ] El docente visualiza una bandeja con los proyectos pendientes de revisión y puede inspeccionar su contenido, multimedia, enlaces y declaraciones de autorización.  
- [ ] El sistema permite dictaminar el proyecto como aprobado, observado o rechazado, exigiendo comentarios justificativos en caso de observación o rechazo.  
- [ ] Al confirmar el dictamen, el sistema actualiza el estado del proyecto y dispara la notificación correspondiente al alumno autor.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-002 | Requerimiento | Requiere que el administrador se autentique correctamente. |
| RF-004 | Requerimiento | Deben existir proyectos registrados pendientes de revisión. |

&nbsp;

### RF-009 — Gestionar Usuarios

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-009 |
| **Nombre** | Gestionar Usurios |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir al usuario con rol `Administrador` aprobar o rechazar solicitudes de registro pendientes, dar de alta cuentas institucionales, asignar o modificar roles y habilitar o suspender usuarios.

#### Criterios de Aceptación

- [ ] El administrador visualiza el listado de usuarios y las solicitudes de registro pendientes con opciones de filtrado y paginación.  
- [ ] El sistema permite aprobar o rechazar registro de estudiantes, crear nuevas cuentas asignando el rol correspondiente (`Alumno` , `Docente` o `Administrador`) y deshabilitar cuentas activas.  
- [ ] El administrador puede optar por notificar por correo electrónico al usuario afectado tras aprobar o asignar una cuenta.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-001 | Requerimiento | Se requieren solicitudes registradas para el flujo de aprobación o rechazo de cuentas. |
| RF-002 | Requerimiento | El administrador debe estar autenticado en el sistema. |

&nbsp;

&nbsp;

### RF-010 — Gestionar Proyectos

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-010 |
| **Nombre** | Gestionar Proyectos |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir al usuario con rol `Administrador` administrar y moderar el catálogo general de proyectos, pudiendo ocultar publicaciones pasando su visibilidad a privada o dar de baja registros.

#### Criterios de Aceptación

- [ ] El administrador puede consultar el listado completo de proyectos con filtros por estado, año y visibilidad.  
- [ ] El sistema solicita confirmación explícita antes de cambiar la visibilidad de un proyecto a privada o proceder con su baja.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-002 | Requerimiento | El docente debe estar autenticado en el sistema. |
| RF-004 | Requerimiento | Deben existir proyectos registrados por los alumnos para gestionar. |

&nbsp;

### RF-011 — Dashboard del Administrador

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-011 |
| **Nombre** | Dashboard del Administrador |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe proveer un panel de control exclusivo para usuarios con el rol `Administrador` que unifique las métricas generales de la plataforma y accesos directos a la gestión de usuarios y proyectos.

#### Criterios de Aceptación

- [ ] El panel debe restringirse únicamente al rol `Administrador`.  
- [ ] Mostrar contadores globales de usuarios registrados, solicitudes pendientes de aprobación y proyectos publicados.  
- [ ] Provee acceso directo a los módulos de gestión de usuarios y gestión de proyectos.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-002 | Requerimiento | Requiere que el administrador se autentique correctamente. |
| RF-009 | Requerimiento | Integra el acceso a la administración de cuentas |
| RF-010 | Requerimiento | Integra el acceso a la moderación del catálogo. |

&nbsp;

### 

### RF-012 — Notificar Usuario

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-012 |
| **Nombre** | Notificar Usuario |
| **Tipo** | Funcional |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe enviar notificaciones por correo electrónico al usuario cuando un docente dictamine la revisión de su proyecto o cuando un administrador notifique novedades sobre el estado de su cuenta.

#### Criterios de Aceptación

- [ ] El sistema despacha el correo a través del servicio de mensajería externo incluyendo el estado actualizado y, en caso de revisión de proyecto, los comentarios del docente.  
- [ ] Si ocurre un error en el servicio de correo externo, el sistema registra la falla sin revertir la operación principal de revisión o gestión de cuenta.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-008 | Requerimiento | Se dispara obligatoriamente al finalizar la revisión docente de proyectos. |
| RF-009 | Requerimiento | Se dispara opcionalmente al aprobar o asignar cuentas de usuario. |

&nbsp;

### RF-013 — Consultar Proyectos

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-013 |
| **Nombre** | Consultar Proyectos |
| **Tipo** | Funcional |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir a cualquier usuario visualizar un catálogo público con los proyectos aprobados y configurados como visibles, así como inspeccionar su ficha detallada.

#### Criterios de Aceptación

- [ ] El catálogo muestra únicamente proyectos en estado aprobado y con visibilidad pública, con distinción visual por categoría.  
- [ ] Cada tarjeta del listado exhibe al menos portada, título, resumen, categoría y tecnologías utilizadas.  
- [ ] En la vista de detalle, el enlace al repositorio de código solo se muestra si el alumno declaró tener autorización para publicarlo.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-008 | Requerimiento | Solo se exhiben en el catálogo los proyectos previamente aprobados. |

### 

### RF-014 — Buscar Proyecto

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-014 |
| **Nombre** | Buscar Proyecto |
| **Tipo** | Funcional |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir a los usuarios buscar y filtrar proyectos públicos según palabras clave, categoría, tecnologías o año.

#### Criterios de Aceptación

- [ ] El sistema procesa uno o más criterios de búsqueda combinados y retorna únicamente los proyectos públicos aprobados que coincidan.  
- [ ] El sistema muestra un mensaje indicando que no hay coincidencias y permite limpiar los filtros cuando la búsqueda no arroja resultados.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-013 | Requerimiento | Opera sobre el catálogo de proyectos públicos disponibles. |

&nbsp;

### RF-015 — Consultar Perfiles

| Campo | Detalle |
| :---- | :---- |
| **ID** | RF-015 |
| **Nombre** | Consultar Perfiles |
| **Tipo** | Funcional |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe permitir a cualquier usuario explorar los portafolios públicos de los estudiantes de la tecnicatura y consultar los proyectos aprobados en los que participaron.

#### Criterios de Aceptación

- [ ] El portal exhibe únicamente perfiles configurados como públicos pertenecientes a cuentas aprobadas.  
- [ ] Cada perfil público muestra nombre, carrera, biografía, enlaces personales (GitHub y LinkedIn) y el proyecto aprobado en los que figura como autor o integrante vinculado con invitación aceptada.

#### Dependencias

| ID Dependencia | Tipo | Descripción |
| :---- | :---- | :---- |
| RF-003 | Requerimiento | Requiere que los alumnos hayan configurado su perfil como público. |
| RF-013 | Requerimiento | Enlaza los proyectos aprobados y públicos en los que participó el estudiante. |

&nbsp;

&nbsp;

## 3\. Requerimientos No Funcionales

> Los requerimientos no funcionales describen **cómo debe comportarse** el sistema y sus restricciones técnicas.

### 

### RNF-001 — Framework Frontend

| Campo | Detalle |
| :---- | :---- |
| **ID** | RNF-001 |
| **Nombre** | Framework y Tecnologías Frontend |
| **Tipo** | No Funcional |
| **Categoría** | `Arquitectura` |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> La interfaz de usuario del sistema debe ser desarrollada como una aplicación web utilizando Next.js, implementando tipado estricto con TypeScript y estilizado mediante Tailwind CSS.

### 

### RNF-002 — Arquitectura Backend y Documentación

| Campo | Detalle |
| :---- | :---- |
| **ID** | RNF-002 |
| **Nombre** | Arquitectura Backend y Documentación |
| **Tipo** | No Funcional |
| **Categoría** | `Arquitectura` / `Mantenibilidad` |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Los servicios del servidor (API REST) deben construirse utilizando el framework NestJS con TypeScript. Todos los endpoints públicos de la API deben estar obligatoriamente documentados utilizando Swagger (OpenAPI).

### 

### RNF-003 — Motor de Base de Datos

| Campo | Detalle |
| :---- | :---- |
| **ID** | RNF-003 |
| **Nombre** | Motor de Base de Datos Relacional |
| **Tipo** | No Funcional |
| **Categoría** | `Almacenamiento` |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El sistema debe persistir toda la información transaccional (usuarios, perfiles de alumnos, proyectos, categorías, tecnologías, imágenes y revisiones) en una base de datos relacional PostgreSQL.

### 

### RNF-004 — Servicio de Almacenamiento Multimedia

| Campo | Detalle |
| :---- | :---- |
| **ID** | RNF-004 |
| **Nombre** | Servicio de Almacenamiento Multimedia |
| **Tipo** | No Funcional |
| **Categoría** | `Infraestructura` / `Almacenamiento` |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> Los archivos multimedia adjuntos a los proyectos deben alojarse en un servicio de almacenamiento externo en la nube, almacenando en la base de datos relacional únicamente las referencias (URLs) y metadatos de orden y portada.

&nbsp;

### RNF-005 — Servicio de Correo Electrónico

| Campo | Detalle |
| :---- | :---- |
| **ID** | RNF-004 |
| **Nombre** | Servicio de Correo Electrónico |
| **Tipo** | No Funcional |
| **Categoría** | `Infraestructura` / `Almacenamiento` |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> El envío de notificaciones por correo electrónico debe delegarse a un servicio externo de mensajería transaccional, desacoplado de las operaciones críticas para no bloquear flujos de revisión o administración ante eventuales fallas.

&nbsp;

### RNF-006 — Servicio de Autenticación

| Campo | Detalle |
| :---- | :---- |
| **ID** | RNF-006 |
| **Nombre** | Servicio de Autenticación |
| **Tipo** | No Funcional |
| **Categoría** | `Infraestructura` / `Almacenamiento` |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> El alta de credenciales, el resguardo seguro de contraseñas y la emisión de sesiones autenticadas deben gestionarse mediante un servicio de autenticación dedicado que garantice el control de acceso basado en roles.

&nbsp;

## 4\. Matriz de Trazabilidad

| ID Requerimiento | Nombre | Tipo | Depende de | Relacionado con | Prioridad | Estado |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| RF-001 | Registro de Usuarios | Funcional | RNF-003, RNF-006 | RF-002, RF-009 | Alta | Pendiente |
| RF-002 | Autenticación de Usuarios | Funcional | RNF-001, RNF-003, RNF-006 | RF-003 a RF-011 | Alta | Pendiente |
| RF-003 | Gestión de Perfil de Alumno | Funcional | RF-002 | RF-006, RF-007, RF-015 | Alta | Pendiente |
| RF-004 | Registrar Proyecto de Alumno | Funcional | RF-002 | RF-006, RF-007, RF-015 | Alta | Pendiente |
| RF-005 | Adjuntar Multimedia | Funcional | RF-004, RNF-004 | RF-013 | Media | Pendiente |
| RF-006 | Invitar Integrantes | Funcional | RF-004 | RF-003, RF-013, RF-015 | Media | Pendiente |
| RF-007 | Dashboard del Alumno | Funcional | RF-002, RF-004 | RF-003, RF-008, RF-012 | Media | Pendiente |
| RF-008 | Revisar Proyecto | Funcional | RF-002, RF-004 | RF-007, RF-010, RF-012, RF-013 | Alta | Pendiente |
| RF-009 | Gestionar Usuarios | Funcional | RF-001, RF-002 | RF-011, RF-012 | Alta | Pendiente |
| RF-010 | Gestionar Proyectos | Funcional | RF-002, RF-004 | RF-008, RF-011, RF-13 | Alta | Pendiente |
| RF-11 | Dashboard del Administrador | Funcional | RF-002, RF-009, RF-010 | RF-008 | Alta | Pendiente |
| RF-012 | Notificar Usuario | Funcional | RF-008, RF-009, RNF-00 | RF-007 | Media | Pendiente |
| RF-013 | Consultar Proyectos | Funcional | RF-008 | RF-005, RF-06, RF-014, RF-015 | Alta | Pendiente |
| RF-014 | Buscar Proyecto | Funcional | RF-013 | — | Media | Pendiente |
| RF-015 | Consultar Perfiles | Funcional | RF-003, RF-013 | RF-006 | Media | Pendiente |
| RNF-001 | Framework y Tecnologías Frontend | No Funcional | — | Todos los RF | Alta | Pendiente |
| RNF-002 | Arquitectura Backend y Documentación | No Funcional | — | Todos los RF | Alta | Pendiente |
| RNF-003 | Motor de Base de Datos Relacional | No Funcional | — | RF-001 a RF-015 | Alta | Pendiente |
| RNF-004 | Servicio de Almacenamiento Multimedia | No Funcional | — | RF-005, RF-013 | Media | Pendiente |
| RNF-005 | Servicio de Correo Electrónico | No Funcional | — | RF-012 | Media | Pendiente |
| RNF-006 | Servicio de Autenticación | No Funcional | — | RF-001, RF-002 | Alta | Pendiente |

&nbsp;