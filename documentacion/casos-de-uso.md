# Especificación de Casos de Uso

> **Proyecto:** Plataforma de Proyectos Finales&nbsp;  
> **Versión del documento:** 0.1&nbsp;  
> **Fecha:** 2026-11-23&nbsp;  
> **Autor(es):** Melissa Kessler, Mathias Latronico, Gastón Balzarini&nbsp;  
> **Estado:** `Pendiente`

## Índice

1. [Control de Versiones del Documento](#1-control-de-versiones-del-documento)  
2. [Actores del Sistema](#2-actores-del-sistema)  
3. [Especificación de Casos de Uso](#3-especificación-de-casos-de-uso)  
4. [Matriz de Trazabilidad](#4-matriz-de-trazabilidad)

## 1\. Control de Versiones del Documento

| Versión | Fecha | Autor | Descripción del Cambio |
| :---- | :---- | :---- | :---- |
| 0.1 | 2026-11-23 | \- | Borrador inicial |

## 2\. Actores del Sistema

> Los actores representan los roles humanos y sistemas externos que interactúan con la plataforma según el diagrama de casos de uso.

| Actor | Tipo | Descripción |
| :---- | :---- | :---- |
| **Usuario** | `Primario` (Base) | Visitante que navega por el portal público, busca proyectos, consulta perfiles y puede solicitar registro. |
| **Alumno** | `Primario` (Hereda) | Estudiante con cuenta aprobada que gestiona su perfil profesional, responde invitaciones y registra proyectos. |
| **Docente** | `Primario` (Hereda) | Profesor encargado de revisar los proyectos finales publicados y decidir la aprobación, observación o rechazo. |
| **Administrador** | `Primario` (Hereda) | Responsable de gestionar cuentas y roles de usuarios, y moderar el catálogo de proyectos. |
| **Servicio de Autenticación** | `Secundario` | Proveedor externo encargado del alta de credenciales, resguardo de contraseñas y validación de sesiones. |
| **Servicio de Almacenamiento** | `Secundario` | Infraestructura externa en la nube destinada al alojamiento de imágenes y recursos multimedia de los proyectos. |
| **Servicio de Correo Electrónico** | `Secundario` | Servicio externo de mensajería transaccional encargado del envío automático de notificaciones a los usuarios. |

## 3\. Especificación de Casos de Uso

> Cada caso de uso describe una funcionalidad completa del sistema desde el punto de vista del actor, incluyendo su flujo normal y sus escenarios alternativos.

### CU-XXX — \[Verbo en infinitivo \+ Sustantivo\] *(Ficha Guía — Borrar al entregar)*

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-XXX |
| **Nombre** | \[Ej.: Registrar Proyecto / Revisar Proyecto\] |
| **Actor Principal** | \[Quién inicia la acción. Ej.: Alumno, Docente, Usuario\] |
| **Actor Secundario** | \[Sistema externo involucrado, o `—` si no interviene\] |
| **Prioridad** | `Alta` / `Media` / `Baja` |
| **Estado** | `Pendiente` |

#### Descripción

> \[Una o dos oraciones explicando el objetivo de negocio que logra el actor al completar este caso de uso.\]

#### Precondiciones

- \[Condición que debe ser verdadera ANTES de empezar. Ej.: El actor debe haber iniciado sesión.\]  
- \[No incluyas acá pasos que ocurren durante el flujo.\]

#### Flujo Principal

1. \[Paso del Actor: qué selecciona o qué datos ingresa.\]  
2. \[Respuesta del Sistema: qué muestra, qué solicita o qué valida.\]  
3. \[Paso del Actor: confirmación o acción siguiente.\]  
4. \[Respuesta del Sistema: qué procesa, en qué estado queda el dato y qué confirma en pantalla.\]

#### Flujos Alternativos y Extensiones

- **\[N° de paso\]a. \[Nombre del desvío o error\]:** \[Qué ocurre si algo falla o si el actor toma otro camino válido, y en qué paso retoma o si finaliza.\]  
- **\[N° de paso\]b. \[Extensión opcional (si aplica)\]:** \[Indicar qué caso de uso se dispara mediante `<<extend>>` y cómo retorna al flujo principal.\]

#### Postcondiciones

- \[Estado final comprobable en el que queda el sistema cuando el flujo principal termina con éxito.\]

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-XXX | `<<include>>` / `<<extend>>` | \[Motivo de la relación con otro caso de uso. Usar `—` si no tiene.\] |

---

### CU-001 — Registrarse

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-001 |
| **Nombre** | Registrarse |
| **Actor Principal** | Usuario |
| **Actor Secundario** | Servicio de Autenticación |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite a un usuario visitante solicitar el alta de una cuenta de estudiante o docente en la plataforma, quedando su acceso sujeto a la aprobación previa de un administrador.

#### Precondiciones

- El usuario no debe haber iniciado sesión en la plataforma.  
- El correo electrónico ingresado no debe estar asociado a una cuenta existente.

#### Flujo Principal

1. El usuario accede a la opción de registrar una cuenta.  
2. El sistema solicita los datos personales básicos (nombre, apellido, correo electrónico, carrera y contraseña).  
3. El usuario completa el formulario y confirma el envío.  
4. El sistema valida el formato de los datos y delega el alta de credenciales al **Servicio de Autenticación**  
5. El sistema registra la solicitud en estado **pendiente de aprobación** e informa al usuario que su cuenta será habilitada tras la validación institucional por parte de un **Administrador**.

#### Flujos Alternativos

- **4a. Correo electrónico ya registrado:** El sistema informa que ya existe una cuenta vinculada a ese correo y sugiere iniciar sesión o recuperar el acceso.  
- **4b. Datos inválidos:** El sistema indica los campos que no cumplen con los requisitos mínimos y solicita su corrección.

#### Postcondiciones

- Se crea una nueva solicitud de cuenta de estudiante en estado pendiente, sin permiso de acceso hasta ser aprobada por un administrador.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| — | — | — |

### CU-002 — Autenticarse

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-002 |
| **Nombre** | Autenticarse |
| **Actor Principal** | `Alumno`, `Docente`, `Administrador` |
| **Actor Secundario** | `Servicio de Autenticación` |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite a los usuarios registrados ingresar a la plataforma mediante sus credenciales para acceder a las funcionalidades habilitadas según su rol asignado.

#### Precondiciones

- El usuario debe tener una cuenta registrada y aprobada en el sistema.

#### Flujo Principal

1. El usuario ingresa su correo electrónico y contraseña en el formulario de acceso.  
2. El sistema envía las credenciales al **Servicio de Autenticación** para su validación.  
3. El **Servicio de Autenticación** confirma las credenciales del usuario y devuelve la sesión autenticada.  
4. El sistema identifica el rol del usuario y lo redirige a su panel correspondiente.

#### Flujos Alternativos

- **3a. Credenciales incorrectas:** El sistema informa que el correo electrónico o la contraseña son inválidos y permite reintentar el ingreso.  
- **4b. Cuenta pendiente:** El sistema rechaza el acceso e informa que la cuenta todavía no se encuentra habilitada.

#### Postcondiciones

- El usuario inicia una sesión con los permisos asociados a su rol correspondiente.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-03 a CU-09 | `<<include>>` | Es incluido como requisito previo en todos los casos de uso privados. |

### CU-003 — Gestionar Perfil

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-003 |
| **Nombre** | Gestionar Perfil |
| **Actor Principal** | `Alumno` |
| **Actor Secundario** | — |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite a los alumnos visualizar y actualizar su perfil, configurar su visibilidad y responder a una invitación de participación en un proyecto.

#### Precondiciones

- El alumno debe haber iniciado sesión en la plataforma (`CU-002`).

#### Flujo Principal

1. El alumno accede a la sección de perfil.  
2. El sistema muestra sus datos personales, información académica (carrera, biografía, enlaces a LinkedIn y GitHub), configuración de visibilidad e invitación a un proyecto recibido.  
3. El alumno actualiza los campos deseados y define si su perfil será público o privado.  
4. El sistema valida los formatos de los datos, guarda los cambios y confirma la actualización.

#### Flujos Alternativos

- **3a. Responder invitación a un proyecto:** El alumno selecciona la invitación pendiente y elige aceptarla o rechazarla. Si la acepta, su perfil queda vinculado públicamente como integrante del proyecto.  
- **4a. Formato de datos inválidos:** El sistema advierte sobre los datos inválidos y solicita corregirlos antes de guardar.

#### Postcondiciones

- La información del perfil, su preferencia de visibilidad y el estado de la invitación quedan actualizados en el sistema.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-02 | `<<include>>` | Requiere que el alumno se encuentre autenticado. |

### CU-004 — Registrar Proyecto

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-004 |
| **Nombre** | Registrar Proyecto |
| **Actor Principal** | `Alumno` |
| **Actor Secundario** | — |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite al alumno cargar un proyecto completando su información, tecnologías, enlaces externos, nivel de visibilidad y declaraciones legales de autorización.

#### Precondiciones

- El alumno debe haber iniciado sesión en la plataforma (`CU-002`).

#### Flujo Principal

1. El alumno selecciona registrar un proyecto.  
2. El sistema muestra el formulario de carga con los campos requeridos (título, descripción, año, categoría, tecnología, integrantes, enlaces externos, visibilidad pública o privada y declaraciones de autorización de código y autoría).  
3. El alumno completa la información obligatoria y confirma el envío del proyecto a revisión.  
4. El sistema valida los datos ingresados y registra el proyecto en estado **en revisión**.  
5. El sistema muestra un mensaje de confirmación indicando que el proyecto quedó pendiente de evaluación docente.

#### Flujos Alternativos

- **3a. Adjuntar material multimedia:** El alumno decide incorporar capturas o contenido multimedia mediante extensión (`CU-005`).  
- **3b. Invitar compañeros registrados:** El alumno decide vincular los perfiles de otros integrantes registrados mediante la extensión (`CU-006`)  
- **3c. Cancelar el registro:** El alumno decide decide cancelar la carga antes de confirmar. El sistema descarta los datos ingresados sin guardar ningún proyecto y regresa al panel del alumno.  
- **4a. Campos obligatorios incompletos o enlaces inválidos:** El sistema señala los errores detectados y solicita completarlos antes de confirmar el envío.

#### Postcondiciones

- El proyecto queda registrado en estado **en revisión** y no es visible en el catálogo público hasta contar con aprobación docente.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-02 | `<<include>>` | Requiere que el alumno se encuentre autenticado. |
| CU-05 | `<<extend>>` | Puede extenderse opcionalmente para adjuntar multimedia. |
| CU-06 | `<<extend>>` | Puede extenderse opcionalmente para invitar integrantes. |

### CU-005 — Adjuntar Multimedia

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-005 |
| **Nombre** | Adjuntar Multimedia |
| **Actor Principal** | `Alumno` |
| **Actor Secundario** | — |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite al alumno subir imágenes o videos complementarios durante el registro de un proyecto, definiendo su orden de presentación y cuál actúa como portada.

#### Precondiciones

- El alumno debe haber iniciado sesión en la plataforma (`CU-002`).  
- El alumno debe encontrarse ejecutando el flujo de registro de un proyecto (`CU-004`).

#### Flujo Principal

1. El alumno selecciona la opción para adjuntar archivos multimedia dentro del formulario del proyecto.  
2. El sistema solicita seleccionar los archivos locales e indica los formatos y tamaños permitidos.  
3. El alumno carga imágenes, establece su orden de visualización y marca cuál será la imagen de portada..  
4. El sistema valida los archivos y los transfiere al **Servicio de Almacenamiento**.  
5. El **Servicio de Almacenamiento** confirma la carga y devuelve las referencias de acceso, las cuales quedan asociadas al proyecto.

#### Flujos Alternativos

- **4a. Formato no soportado o tamaño excedido:** El sistema rechaza el archivo inválido, informa el motivo y permite seleccionar otro archivo compatible.  
- **4b. Indisponibilidad del servicio externo:** El sistema notifica que no fue posible subir los archivos en ese momento y permite continuar con el registro del proyecto sin adjuntar multimedia.

#### Postcondiciones

- Los recursos multimedia quedan alojados en el almacenamiento externo y vinculados al proyecto con su orden y portada definidos.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-04 | `<<extend>>` | Extiende de forma opcional el flujo de registro de un proyecto. |

### CU-006 — Invitar Integrantes

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-006 |
| **Nombre** | Invitar Integrantes |
| **Actor Principal** | `Alumno` |
| **Actor Secundario** | — |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite al alumno autor de un proyecto enviar invitaciones a otros estudiantes registrados en la plataforma para vincular sus perfiles públicos como integrantes del trabajo.

#### Precondiciones

- El alumno debe haber iniciado sesión en la plataforma (`CU-002`).  
- El alumno debe encontrarse registrando un proyecto (`CU-004`).  
- Los estudiantes a invitar tienen una cuenta aprobada en la plataforma.

#### Flujo Principal

1. El alumno selecciona la opción para vincular integrantes con cuenta en la plataforma.  
2. El sistema permite buscar estudiantes registrados por nombre o correo electrónico.  
3. El alumno selecciona a uno o más compañeros y confirma el envío de la invitación.  
4. El sistema registra las invitaciones en estado **pendiente** para que cada invitado las acepte o rechace desde su perfil (`CU-003`).

#### Flujos Alternativos

- **2a. Estudiante no encontrado:** El sistema informa que no existen cuentas activas con ese criterio y recuerda que los integrantes sin cuenta pueden incluirse en detalle del proyecto.  
- **3a. Invitación duplicada:** El sistema evita enviar más de una invitación al mismo estudiante para un mismo proyecto.

#### Postcondiciones

- Las invitaciones quedan pendientes de confirmación por parte de los estudiantes seleccionados.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-04 | `<<extend>>` | Extiende de forma opcional el flujo de registro de un proyecto. |

### CU-007 — Revisar Proyecto

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-007 |
| **Nombre** | Revisar Proyecto |
| **Actor Principal** | `Docente` |
| **Actor Secundario** | — |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite al docente evaluar un proyecto presentado y decidir si se aprueba para su publicación, si requiere observaciones o si es rechazado, notificando el resultado al alumno.

#### Precondiciones

- El docente debe haber iniciado sesión en la plataforma (`CU-002`).  
- Debe existir al menos un proyecto en estado pendiente de revisión (`CU-004`).

#### Flujo Principal

1. El docente accede a la pestaña de proyectos pendientes de revisión.  
2. El sistema lista los proyectos presentados con sus datos principales.  
3. El docente selecciona un proyecto para inspeccionar su descripción, multimedia, enlaces y declaraciones de autorización.  
4. El docente selecciona la opción **Aprobar**, ingresando comentarios opcionales y confirmando la corrección.  
5. El sistema actualiza el estado del proyecto a **aprobado**, registra la revisión y dispara la notificación al autor (`CU-10`).

#### Flujos Alternativos

- **4a. Observar o rechazar proyecto:** El docente elige **Observar** (dejando un comentario) o **Rechazar**, ingresando obligatoriamente los motivos o correcciones sugeridas y confirma. El sistema actualiza el estado correspondiente y notifica al autor (`CU-10`).

#### Postcondiciones

- El proyecto queda con su nuevo estado de revisión registrado. Si fue aprobado y su visibilidad es pública pasa a mostrarse en el catálogo.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-02 | `<<include>>` | Requiere que el docente se encuentre autenticado. |
| CU-10 | `<<include>>` | Incluye el envío automático de notificación al alumno responsable. |

### CU-008 — Gestionar Proyectos

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-008 |
| **Nombre** | Gestionar Proyectos |
| **Actor Principal** | `Administrador` |
| **Actor Secundario** | — |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite al administrador realizar tareas de moderación y mantenimiento sobre el catálogo de proyectos, incluyendo cambios forzados de visibilidad o bajas por incumplimiento.

#### Precondiciones

- El administrador debe haber iniciado sesión en la plataforma (`CU-002`).

#### Flujo Principal

1. El administrador accede al panel de gestión de proyectos.  
2. El sistema presenta la lista de proyectos presentados con filtros por estado, año y visibilidad.  
3. El administrador selecciona un proyecto y elige una acción administrativa (ocultar pasando su visibilidad a privada o dar de baja el registro).  
4. El sistema solicita confirmación explícita de la acción.  
5. El administrador confirma y el sistema aplica el cambio sobre el proyecto.

#### Flujos Alternativos

- **4a. Cancelación de la operación:** El administrador cancela la confirmación y el proyecto conserva su estado original sin modificaciones.

#### Postcondiciones

- El estado o la visibilidad del proyecto quedan actualizados según la acción administrativa ejecutada.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-02 | `<<include>>` | Requiere que el administrador se encuentre autenticado. |

### CU-009 — Gestionar Usuarios

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-009 |
| **Nombre** | Gestionar Usuarios |
| **Actor Principal** | `Administrador` |
| **Actor Secundario** | — |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite al administrador aprobar o rechazar solicitudes de registro pendientes, dar de alta cuentas institucionales, asignar o modificar roles y habilitar o suspender usuarios.

#### Precondiciones

- El administrador debe haber iniciado sesión en la plataforma (`CU-002`).

#### Flujo Principal

1. El administrador accede al panel de gestión de usuarios.  
2. El sistema presenta la lista de cuentas registradas y las solicitudes pendientes de aprobación.  
3. El administrador selecciona una cuenta pendiente y aprueba su alta (o crea una nueva cuenta asignando rol Alumno, Docente o Administrador).  
4. El sistema actualiza el estado y los permisos de la cuenta en la plataforma.

#### Flujos Alternativos

- **3a. Rechazar solicitud o suspender cuenta:** El administrador rechaza un registro pendiente o deshabilita una cuenta activa, impidiendo su inicio de sesión.  
- **4a. Notificar cambio al usuario:** El administrador opta por enviar un aviso por correo electrónico sobre la activación o asignación de la cuenta mediante la extensión (`CU-010`)

#### Postcondiciones

- Las cuentas, estados de habilitación y roles de los usuarios quedan actualizados en el sistema.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-02 | `<<include>>` | Requiere que el administrador se encuentre autenticado. |
| CU-10 | `<<extend>>` | Puede extenderse para notificar por correo al usuario afectado. |

### CU-010 — Notificar Usuario

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-010 |
| **Nombre** | Notificar Usuario |
| **Actor Principal** | `Sistema` |
| **Actor Secundario** | `Servicio de Correo Electrónico` |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite al sistema envíar un correo electrónico automático al usuario para informarle sobre la corrección de revisión de su proyecto o sobre novedades en el estado de su cuenta.

#### Precondiciones

- Debe haberse completado una revisión de proyecto (`CU-007`) o una acción administrativa sobre una cuenta (`CU-009`).

#### Flujo Principal

1. El sistema recopila el correo electrónico del destinatario, el asunto y el detalle del evento (resultado de la revisión y comentarios, o estado de activación de cuenta).  
2. El sistema solicita el despacho del mensaje al **Servicio de Correo Electrónico**.  
3. El **Servicio de Correo Electrónico** procesa el envío y confirma la recepción del mensaje.

#### Flujos Alternativos

- **3a. Falla en el servicio de correo electrónico:** El sistema registra el error de envío sin revertir la operación principal (revisión o gestión de usuario) y habilita un reintento posterior.

#### Postcondiciones

- El usuario recibe la notificación correspondiente en su casilla de correo electrónico.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| CU-07 | `<<include>>` | Es ejecutado obligatoriamente al finalizar la revisión docente. |
| CU-09 | `<<extend>>` | Puede ser invocado opcionalmente al gestionar cuentas de usuario. |

### CU-011 — Consultar Proyectos

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-011 |
| **Nombre** | Consultar Proyectos |
| **Actor Principal** | `Usuario` |
| **Actor Secundario** | — |
| **Prioridad** | `Alta` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite a cualquier usuario explorar el listado público de proyectos aprobados y acceder a cada uno con una vista detallada del trabajo.

#### Precondiciones

- Ninguna. El acceso al listado es público.

#### Flujo Principal

1. El usuario accede al listado público de proyectos.  
2. El sistema muestra el listado de proyectos que se encuentran **aprobados** y con visibilidad **pública**, mostrando su portada, título, resumen, categoría y tecnologías.  
3. El usuario selecciona un proyecto.  
4. El sistema muestra el detalle completo del proyecto seleccionado, su descripción, contenido multimedia, integrantes vinculados y enlaces externos.

#### Flujos Alternativos

- **2a. Listado sin proyectos publicados:** El sistema muestra un mensaje informativo indicando que aún no hay proyectos disponibles para ver.

#### Postcondiciones

- El usuario ve la información pública del listado y el detalle del proyecto seleccionado.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| — | — | — |

### CU-012 — Buscar Proyecto

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-012 |
| **Nombre** | Buscar Proyecto |
| **Actor Principal** | `Usuario` |
| **Actor Secundario** | — |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite a cualquier usuario buscar y filtrar proyectos dentro del listado público según palabras clave, categoría, tecnologías o año.

#### Precondiciones

- Ninguna.

#### Flujo Principal

1. El usuario ingresa un término de búsqueda o selecciona filtros (categoría, tecnología o año) en el listado.  
2. El sistema evalúa los criterios ingresados sobre el conjunto de proyectos aprobados y públicos.  
3. El sistema actualiza el listado mostrando únicamente los proyectos que coinciden con los filtros aplicados.

#### Flujos Alternativos

- **3a. Sin resultados:** El sistema informa que no se encontraron proyectos para los criterios ingresados y ofrece la opción de limpiar los filtros.

#### Postcondiciones

- Se muestran los proyectos públicos filtrados según la consulta del usuario.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| — | — | — |

### CU-013 — Consultar Perfiles

| Campo | Detalle |
| :---- | :---- |
| **ID** | CU-013 |
| **Nombre** | Consultar Perfiles |
| **Actor Principal** | `Usuario` |
| **Actor Secundario** | — |
| **Prioridad** | `Media` |
| **Estado** | `Pendiente` |

#### Descripción

> Permite a los usuarios explorar los perfiles públicos de los estudiantes de la tecnicatura y ver el proyecto aprobado en el que participaron.

#### Precondiciones

- Ninguna. El acceso a los perfiles públicos no requiere autenticación.

#### Flujo Principal

1. El usuario accede a la sección de perfiles de alumnos (o selecciona un integrante vinculado desde el detalle de un proyecto).  
2. El sistema muestra únicamente los perfiles configurados como **públicos** pertenecientes a cuentas aprobadas.  
3. El sistema muestra la presentación del estudiante (nombre, carrera, biografía, enlaces a GitHub y LinkedIn) junto con el proyecto aprobado en el que figura como autor o integrante.

#### Flujos Alternativos

- **2a. Perfil privado o inexistente:** El sistema informa que el estudiante tiene su perfil como privado o que es inexistente y no muestra sus datos personales ni su vinculación a un proyecto público.

#### Postcondiciones

- Se muestran los perfiles públicos según la consulta del usuario.

#### Relaciones

| ID Relación | Tipo | Descripción |
| :---- | :---- | :---- |
| — | — | — |

## 4\. Matriz de Trazabilidad

| ID Caso de Uso | Nombre | Actor Principal | Relaciones (`include` / `extend`) | Prioridad | Estado |
| :---- | :---- | :---- | :---- | :---- | :---- |
| CU-01 | Registrarse | Usuario | — | Alta | Pendiente |
| CU-02 | Autenticarse | Alumno, Docente, Administrador | Incluido en CU-03 a CU-09 | Alta | Pendiente |
| CU-03 | Gestionar Perfil | Alumno | Incluye CU-02 | Alta | Pendiente |
| CU-04 | Registrar Proyecto | Alumno | Incluye CU-02 / Extendido por CU-05, CU-06 | Alta | Pendiente |
| CU-05 | Adjuntar Multimedia | Alumno | Extiende a CU-04 | Media | Pendiente |
| CU-06 | Invitar Integrantes | Alumno | Extiende a CU-04 | Media | Pendiente |
| CU-07 | Revisar Proyecto | Docente | Incluye CU-02, CU-10 | Alta | Pendiente |
| CU-08 | Gestionar Proyectos | Administrador | Incluye CU-02 | Alta | Pendiente |
| CU-09 | Gestionar Usuarios | Administrador | Incluye CU-02 / Extendido por CU-10 | Alta | Pendiente |
| CU-10 | Notificar Usuario | Sistema | Incluido en CU-07 / Extiende a CU-09 | Media | Pendiente |
| CU-11 | Consultar Proyectos | Usuario | — | Alta | Pendiente |
| CU-12 | Buscar Proyecto | Usuario | — | Media | Pendiente |
| CU-13 | Consultar Perfiles | Usuario | — | Media | Pendiente |

&nbsp;