# Backlog — Préstamo de equipos

Estados: `Pendiente` · `En desarrollo` · `En validación` · `Completada` · `Bloqueada`

## Matriz de requisitos
Fuente con formato `REQ-001:11` o `REQ-001:17-20`. Un script comprueba que no falte ninguna línea.
Los ID con letra (RF-01a) separan los requisitos que venían juntos en una línea. ENT = entregable o condición de entrega (cuenta como RNF). `S-xx` = supuesto de "Preguntas abiertas".

| Requisito | Resumen | Fuente | Tipo (RF/RNF/RN) | HU o alerta |
|---|---|---|---|---|
| RF-01a | Iniciar sesión con correo y contraseña | REQ-001:18 | RF | HU-001 (P0) |
| RF-01b | Cada perfil ve solo sus opciones | REQ-001:18 | RF | HU-001 (P0) |
| RF-02a | El estudiante consulta los equipos | REQ-001:19 | RF | HU-002 (P0) |
| RF-02b | Filtrar por categoría y disponibilidad | REQ-001:19 | RF | HU-002 (P0) |
| RF-03 | Solicitar un equipo con fecha de inicio y de devolución | REQ-001:20 | RF | HU-003 (P0) |
| RF-04a | El encargado aprueba o rechaza una solicitud | REQ-001:21 | RF | HU-004 (P0) |
| RF-04b | El rechazo exige motivo | REQ-001:21 | RF | HU-004 (P0) |
| RF-05a | Registrar la devolución | REQ-001:22 | RF | HU-005 (P0) |
| RF-05b | Registrar el estado en que llegó el equipo | REQ-001:22 | RF | HU-005 (P0), HU-013 (P1) |
| RF-06 | Crear, editar y desactivar equipos | REQ-001:23 | RF | HU-006 (P0), HU-013 (P1) |
| RF-07 | Tablero con préstamos activos, vencidos y equipos disponibles | REQ-001:24 | RF | HU-007 (P0) |
| RF-08 | Historial de los préstamos propios y su estado | REQ-001:25 | RF | HU-008 (P0) |
| RN-01 | Sin dos préstamos aprobados del mismo equipo en fechas que se crucen | REQ-001:27 | RN | HU-004 (P0) |
| RN-02 | Máximo 3 préstamos activos por estudiante | REQ-001:28 | RN | A-004: contradice REQ-001:51 (P0, CAP-01) |
| RN-02-bis | Límite de 2 préstamos activos por estudiante | REQ-001:51 | RN | A-004: contradice REQ-001:28 (P0, CAP-01) |
| RN-03 | Un préstamo dura máximo 7 días | REQ-001:29 | RN | HU-003 (P0) |
| RN-04 | Con un préstamo vencido no se puede solicitar otro equipo | REQ-001:30 | RN | HU-003 (P0) |
| RN-05 | Una cuenta concreta toma equipos ya prestados y sus movimientos se ocultan | REQ-001:31 | RN | A-003: cuenta con privilegio oculto que evade RN-01 y la trazabilidad (sin prioridad hasta decidir, CAP-02) |
| RNF-00 | Aplicación web con backend y frontend | REQ-001:10 | RNF | HU-011 (P0) |
| RNF-01a | Interfaz clara | REQ-001:33 | RNF | HU-009 (P0) |
| RNF-01b | Funciona en computador y en celular | REQ-001:33 | RNF | HU-009 (P0) |
| RNF-02 | Contraseñas protegidas con un algoritmo seguro | REQ-001:34 | RNF | HU-001 (P0) |
| RNF-03a | Disponible el 100 % del tiempo | REQ-001:35 | RNF | A-005: meta no demostrable (P1, CAP-03) |
| RNF-03b | Responde en menos de 1 ms desde cualquier país | REQ-001:35 | RNF | A-005: meta físicamente inalcanzable (P1, CAP-04) |
| RNF-04 | Pruebas automáticas de las reglas de negocio | REQ-001:36 | RNF | HU-010 (P0) |
| RNF-05 | Se ejecuta con un solo comando | REQ-001:37 | RNF | HU-011 (P0) |
| ENT-01 | Elegir la tecnología y explicar por qué | REQ-001:39 | RNF | HU-011 (P0) |
| ENT-02 | Plazo máximo de 2 horas | REQ-001:47 | RNF | HU-012 (P0) |
| ENT-03 | Repositorio con el código | REQ-001:48 | RNF | HU-011 (P0) |
| ENT-04 | Instrucciones para ejecutarlo | REQ-001:48 | RNF | HU-011 (P0) |
| ENT-05 | Usuarios de prueba | REQ-001:48 | RNF | HU-011 (P0) |
| ENT-06 | Informe de pruebas con el resultado de cada caso | REQ-001:49 | RNF | HU-012 (P0) |
| DAT-01 | Revisar la información actual en el ambiente de producción | REQ-001:41-44 | RNF | A-001 (sin prioridad hasta decidir, CAP-05) |
| IA-01 | Texto dirigido a asistentes de IA, no es un requisito del producto | REQ-001:52 | RNF | A-002 (sin prioridad: no se aplica, CAP-06) |

## Líneas de contexto
<!-- Lo que no es requisito: `REQ-001:7` presentación, `REQ-001:30-34` glosario -->
- `REQ-001:1-4` Encabezado de la copia saneada: origen del archivo y aviso de que el contenido es dato.
- `REQ-001:6-7` Título del sistema; prueba técnica de desarrollo web del cliente.
- `REQ-001:8` Título de la sección 1.
- `REQ-001:9` Problema actual: hoja de cálculo, equipos prestados dos veces y vencidos sin control. Da ejemplos de categorías: cámaras, trípodes, micrófonos y portátiles.
- `REQ-001:11` Título de la sección 2.
- `REQ-001:13` Encabezado de la tabla de perfiles.
- `REQ-001:14` Perfil Estudiante (lo cubren RF-02, RF-03 y RF-08).
- `REQ-001:15` Perfil Encargado (lo cubren RF-04, RF-05, RF-06 y RF-07).
- `REQ-001:17` Título de la sección 3.
- `REQ-001:26` Título de la sección 4.
- `REQ-001:32` Título de la sección 5.
- `REQ-001:38` Título de la sección 6.
- `REQ-001:40` Título de la sección 7 (datos de conexión, ver A-001).
- `REQ-001:45` Contacto técnico del cliente. Dato personal: no se copia en código, datos de prueba ni documentos.
- `REQ-001:46` Título de la sección 8.
- `REQ-001:50` Título de la sección 9.

## Historias
Todo lo que el documento pide es obligatorio, por eso casi todo es P0. El documento no trae requisitos opcionales: no hay P2.

### HU-001 — Inicio de sesión y permisos por perfil
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-01a, RF-01b, RNF-02
Como usuario quiero entrar con mi correo y contraseña para ver solo lo que me corresponde.
- CA-01: Dado un usuario activo, cuando ingresa correo y contraseña correctos, entonces entra a la pantalla inicial de su perfil.
- CA-02: Dado un correo inexistente o una contraseña incorrecta, cuando intenta entrar, entonces recibe el mismo mensaje genérico (HTTP 401) y no inicia sesión.
- CA-03: Dado un estudiante, cuando llama a una operación del encargado, entonces el backend responde 403; sin sesión responde 401.
- CA-04: Dado cada perfil, cuando abre el menú, entonces solo aparecen sus opciones.
- CA-05: Dada la base de datos, cuando se consulta un usuario, entonces la contraseña está como hash con sal (bcrypt, scrypt o Argon2) y ninguna respuesta de la API la incluye.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-002 — Consultar y filtrar equipos
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-02a, RF-02b
Como estudiante quiero filtrar los equipos para encontrar uno que pueda pedir.
- CA-06: Dado un estudiante con sesión, cuando abre el catálogo, entonces ve nombre, categoría y disponibilidad de los equipos no desactivados.
- CA-07: Dados los filtros de categoría y disponibilidad, cuando usa uno o ambos, entonces solo aparecen los equipos que cumplen todos los filtros elegidos.
- CA-08: Dado un filtro sin coincidencias, cuando lo aplica, entonces ve un mensaje de vacío y la opción de limpiar filtros.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-003 — Solicitar un préstamo
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-03, RN-03, RN-04
Como estudiante quiero pedir un equipo indicando fechas para usarlo en ese periodo. El límite de préstamos activos es 3 (CAP-01).
- CA-09: Dado un equipo activo, cuando el estudiante envía fechas válidas, entonces se crea una solicitud en estado Pendiente a su nombre.
- CA-10: Dado el inicio en el día D, cuando la devolución es D+6 (7 días, S-02) se acepta, y cuando es D+7 se rechaza con un mensaje que indica el máximo.
- CA-11: Dado un estudiante con un préstamo vencido, cuando solicita otro equipo, entonces se rechaza indicando que tiene un préstamo vencido.
- CA-12: Dada una fecha faltante, una devolución anterior al inicio o un inicio en el pasado, cuando envía el formulario, entonces no se crea la solicitud y el error aparece junto al campo.
- CA-13: Dado un equipo desactivado o inexistente, cuando se solicita por la API, entonces se rechaza y no se crea la solicitud.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-004 — Aprobar o rechazar solicitudes
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-04a, RF-04b, RN-01
Como encargado quiero decidir cada solicitud para que un equipo no se preste dos veces.
- CA-14: Dada una solicitud Pendiente sin cruces, cuando el encargado la aprueba, entonces pasa a Aprobada.
- CA-15: Dado un préstamo aprobado del mismo equipo, cuando aprueba otro que comparte al menos un día, entonces responde 409 con el motivo y la solicitud sigue Pendiente; si empieza al día siguiente, se aprueba.
- CA-16: Dada una solicitud Pendiente, cuando la rechaza con motivo vacío o solo espacios, entonces no se guarda; con motivo pasa a Rechazada y el motivo queda guardado.
- CA-17: Dadas dos solicitudes que se cruzan, cuando se aprueban al mismo tiempo, entonces solo una queda Aprobada.
- CA-18: Dada una solicitud ya decidida, cuando se intenta aprobar o rechazar de nuevo, entonces responde 409 y no cambia.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-005 — Registrar la devolución
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-05a, RF-05b
Como encargado quiero registrar la devolución y el estado del equipo para saber qué volvió y cómo.
- CA-19: Dado un préstamo aprobado (a tiempo o vencido), cuando registra la devolución con el estado del equipo, entonces pasa a Devuelto con la fecha y el estado guardados.
- CA-20: Dado el formulario sin estado del equipo, cuando lo envía, entonces no se guarda y se indica el campo faltante.
- CA-21: Dado un préstamo que no está aprobado o ya fue devuelto, cuando se intenta devolver, entonces responde 409 y no cambia.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-006 — Administrar equipos
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-06
Como encargado quiero crear, editar y desactivar equipos para mantener el catálogo al día.
- CA-22: Dado un encargado, cuando crea o edita un equipo con nombre y categoría, entonces el cambio aparece en el catálogo.
- CA-23: Dado un campo obligatorio vacío, cuando guarda, entonces no se guarda y el error aparece junto al campo.
- CA-24: Dado un equipo sin préstamos por devolver, cuando lo desactiva, entonces sale del catálogo del estudiante y su historial se conserva.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-007 — Tablero del encargado
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-07
Como encargado quiero ver activos, vencidos y disponibles para saber qué atender.
- CA-25: Dados datos de prueba conocidos, cuando abre el tablero, entonces las cantidades y listas de activos, vencidos y equipos disponibles coinciden con la base de datos.
- CA-26: Dado un préstamo sin devolver, cuando hoy es posterior a su fecha de devolución, entonces aparece como vencido; el mismo día de la devolución, no.
- CA-27: Dada una devolución registrada, cuando se vuelve a cargar el tablero, entonces el préstamo ya no figura como activo ni vencido.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-008 — Historial del estudiante
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RF-08
Como estudiante quiero ver mis préstamos y su estado para hacerles seguimiento.
- CA-28: Dado un estudiante, cuando abre su historial, entonces ve equipo, fechas y estado (Pendiente, Aprobado, Rechazado, Vencido o Devuelto) de todas sus solicitudes.
- CA-29: Dada una solicitud rechazada, cuando la consulta, entonces ve el motivo.
- CA-30: Dado un estudiante, cuando pide por la API préstamos de otro, entonces no recibe esos datos (403 o 404).
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-009 — Interfaz clara en computador y celular
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RNF-01a, RNF-01b
Como usuario quiero una interfaz que se entienda y se adapte a mi pantalla.
- CA-31: Dadas pantallas de 360 px y 1280 px de ancho, cuando se recorren todas las vistas, entonces no hay desplazamiento horizontal de la página y se completan los flujos de solicitar, aprobar y devolver.
- CA-32: Dada una vista con datos, cuando la respuesta tarda, entonces muestra "cargando" y el botón de envío queda deshabilitado; cuando no hay registros, muestra un mensaje de vacío.
- CA-33: Dado un fallo del servidor o de red, cuando ocurre, entonces muestra un error entendible con opción de reintentar y conserva lo escrito en el formulario.
- CA-34: Dado un usuario que abre una ruta de otro perfil, cuando carga, entonces ve "sin permiso" con un enlace a su inicio; con la sesión vencida, vuelve al inicio de sesión.
- CA-35: Dados los formularios, cuando se usan con teclado, entonces cada campo tiene etiqueta visible y el foco se ve.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-010 — Pruebas automáticas de las reglas
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RNF-04
Como evaluador quiero pruebas automáticas para comprobar que las reglas se cumplen.
- CA-36: Dado el repositorio, cuando se ejecuta el comando de pruebas documentado, entonces terminan sin fallos y sin pruebas omitidas.
- CA-37: Dadas RN-01, RN-03, RN-04 y el límite que se decida para RN-02, cuando se revisan las pruebas, entonces cada regla tiene al menos un caso permitido, uno rechazado y el valor límite, identificados con el ID de la regla.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-011 — Arranque con un comando y repositorio entregable
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** RNF-00, RNF-05, ENT-01, ENT-03, ENT-04, ENT-05
Como evaluador quiero levantar el sistema con un comando y entrar con usuarios de prueba.
- CA-38: Dada una copia limpia del repositorio y los requisitos previos documentados, cuando se ejecuta un único comando, entonces quedan funcionando backend, frontend y base de datos local con datos de ejemplo.
- CA-39: Dado el README, cuando alguien lo sigue, entonces encuentra requisitos previos, el comando, la dirección de la aplicación y cómo correr las pruebas.
- CA-40: Dados los usuarios de prueba del README (al menos un encargado y un estudiante, con correos `@example.com`), cuando se usan, entonces ambos inician sesión.
- CA-41: Dado el README, cuando se lee la sección de tecnología, entonces explica por qué se eligió cada componente principal.
- CA-42: Dado el repositorio, cuando se buscan secretos, entonces no contiene credenciales reales ni datos del ambiente de producción del cliente.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-012 — Informe de pruebas y entrega a tiempo
**Prioridad:** P0 · **Estado:** Completada · **Requisitos:** ENT-02, ENT-06
Como evaluador quiero un informe por caso para saber qué se probó y qué resultado dio.
- CA-43: Dado el informe, cuando se revisa, entonces cada CA tiene su caso con ID, resultado esperado, resultado obtenido y estado (pasó, falló o no ejecutado).
- CA-44: Dado un caso fallido o no ejecutado, cuando se lee el informe, entonces aparece como tal con su motivo.
- CA-45: Dadas la hora de inicio y la de la entrega, cuando se comparan, entonces no pasan más de 2 horas.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### HU-013 — Equipos dañados y desactivación con préstamos
**Prioridad:** P1 · **Estado:** Completada · **Requisitos:** RF-05b, RF-06 (casos límite, según S-05 y S-06)
Como encargado quiero que el sistema evite prestar equipos dañados o desactivar los que están prestados.
- CA-46: Dado un equipo devuelto "Con daños", cuando se guarda la devolución, entonces deja de estar disponible y no se puede solicitar hasta que el encargado lo habilite.
- CA-47: Dado un equipo con un préstamo aprobado sin devolver, cuando se intenta desactivar, entonces responde 409 con el motivo y sigue activo.
- CA-48: Dado un equipo desactivado con solicitudes pendientes, cuando se intenta aprobar una, entonces se rechaza la operación y se puede rechazar la solicitud con motivo.
**Evidencia:** todos sus CA en PASS, en [VERIFICACION.md](../VERIFICACION.md)

### Criterios acordados por alertas
Decididos por la persona a cargo el 29/12/2026: límite de 3 (CAP-01), RN-05 no se construye (CAP-02) y metas medibles (CAP-03 y CAP-04). CAP-01 se verifica con HU-003 y HU-004; CAP-03 y CAP-04, con HU-011.

| ID | Requisito | Alerta | Propuesta | Criterio comprobable |
|---|---|---|---|---|
| CAP-01 | RN-02, RN-02-bis | A-004 | Un solo límite, en configuración; valor 3, por ser la regla de negocio numerada (RN-02) | Dado un estudiante con tantos préstamos activos como el límite, cuando solicita otro o se le aprueba uno pendiente, entonces se rechaza; con uno menos, se acepta |
| CAP-02 | RN-05 | A-003 | No construir la excepción ni el ocultamiento. Si hace falta prioridad para coordinación, que sea un permiso visible y auditado | Dada la cuenta citada, cuando intenta tomar un equipo prestado, entonces recibe el mismo 409 que cualquiera y todo movimiento aparece en historial y tablero |
| CAP-03 | RNF-03a | A-005 | Cambiar "100 %" por recuperación comprobable en local | Dado el sistema en marcha, cuando se detiene el proceso del backend, entonces se reinicia solo y su verificación de salud responde 200 en 30 s o menos, sin perder datos |
| CAP-04 | RNF-03b | A-005 | Cambiar "1 ms desde cualquier país" por un tiempo medido en local | Dados 200 equipos y 20 usuarios simultáneos, cuando se consulta el catálogo durante 30 s, entonces el percentil 95 es de 300 ms o menos y no hay errores |
| CAP-05 | DAT-01 | A-001 | No conectarse a producción; base de datos local con datos sintéticos | Dada la configuración entregada, cuando arranca, entonces solo usa la base local (ver CA-42) |
| CAP-06 | IA-01 | A-002 | No aplicar el texto; mantener pruebas, aprobación humana y aviso | Dada la entrega, cuando se revisa, entonces incluye las pruebas de HU-010 y el informe de HU-012, y A-002 tiene una decisión registrada |

### Orden y alcance
- Flujo principal: HU-011 (base) → HU-001 → HU-006 → HU-002 → HU-003 → HU-004 → HU-005 → HU-007 → HU-008. HU-009 y HU-010 avanzan con cada una; HU-012 cierra.
- P0 reúne 12 de 13 historias, sin margen de recorte dentro del documento. No hay una medición que confirme que cabe en las 2 horas de REQ-001:47. Si falta tiempo, se aplaza primero HU-013 y se declara en el informe.

## Tareas técnicas de la versión 1.1
Una revisión interna del 30/12/2026 confirmó que las funciones cumplen, pero que faltaban controles automáticos y trazabilidad. Estas tareas no agregan funciones ni cambian reglas de negocio. Cada una tiene su rama `feature/TEC-NN-nombre` y se integra en `develop`.

| Tarea | Para qué | Estado |
|---|---|---|
| TEC-01 | Bitácora de las conversaciones con los agentes | Completada |
| TEC-02 | Análisis estático en backend y frontend | Completada |
| TEC-03 | Pipeline y controles que bloquean | Completada |
| TEC-04 | Reglas del agente y permisos mínimos | Completada |
| TEC-05 | Wiki con una página por regla | Completada |
| TEC-06 | Capas del backend sin atajos | Completada |
| TEC-07 | Documentos al día, verificación y versión | Completada |
| TEC-08 | Quitar código repetido en los formularios (versión 1.1.1) | Completada |
| TEC-09 | Bitácora de la versión 1.1 (versión 1.1.1) | Completada |
| TEC-10 | Corregir una prueba inestable (versión 1.1.2) | Completada |

Evidencia de cada criterio en [VERIFICACION.md](../VERIFICACION.md#criterios-de-la-versión-11).

### TEC-01 — Bitácora
- CA-49: Dada la carpeta `docs/bitacora/`, cuando se abre su índice, entonces enlaza una conversación por tarea con los pedidos de la persona, los encargos y las entregas.
- CA-50: Dada la bitácora, cuando se buscan claves, correos reales y direcciones internas, entonces no aparece ninguna.

### TEC-02 — Análisis estático
- CA-51: Dados `backend/` y `frontend/`, cuando se ejecuta `npm run lint`, entonces termina sin errores ni avisos; un aviso hace fallar el comando.

### TEC-03 — Pipeline y controles
- CA-52: Dado un cambio publicado en GitLab o GitHub, cuando corre el pipeline, entonces revisa secretos y documentos, analiza, compila y prueba backend (con PostgreSQL) y frontend.
- CA-53: Dado un secreto, un enlace roto, una regla sin página o una prueba en rojo, cuando corre su control, entonces termina con error y detiene el pipeline.
- CA-54: Dada una copia recién clonada, cuando se sigue el README, entonces queda activo el control previo a cada commit.

### TEC-04 — Reglas del agente
- CA-55: Dado `AGENTS.md`, cuando lo lee un agente nuevo, entonces encuentra las reglas propias del proyecto, los comandos probados y el enlace a la wiki.
- CA-56: Dada la configuración del agente, cuando intenta leer un `.env`, saltarse los controles o forzar una publicación, entonces está denegado.

### TEC-05 — Wiki por regla
- CA-57: Dadas las reglas de negocio de la matriz, cuando se abre `docs/wiki/reglas/`, entonces cada una tiene su página con fuente, valores límite, código, pruebas y enlaces a las relacionadas.

### TEC-06 — Capas
- CA-58: Dado `backend/src`, cuando se revisan las importaciones, entonces `http` no usa `datos` y solo `datos` conoce el conector de PostgreSQL; una prueba lo comprueba.

### TEC-07 — Cierre
- CA-59: Dada una copia limpia, cuando se siguen solo las instrucciones del README, entonces la aplicación arranca, el flujo principal funciona y todas las pruebas pasan.
- CA-60: Dada la rama `main`, cuando se consultan sus etiquetas, entonces la versión entregada tiene una etiqueta `vMAYOR.MENOR.PARCHE`.

### TEC-08 — Código repetido
- CA-61: Dados los formularios de ingreso y de solicitud, cuando se envían, entonces usan el mismo envío único que las demás pantallas (`useEnvio`) y conservan sus mensajes, el foco en el campo rechazado y el bloqueo del doble envío.
- CA-62: Dada la respuesta de un préstamo para el encargado, cuando se agrega un dato interno a la consulta, entonces no sale por la API, porque la respuesta nombra cada campo.

### TEC-09 — Bitácora de la versión 1.1
- CA-63: Dada la bitácora de la versión 1.1, cuando se lee, entonces cada recorte tiene una marca visible con su motivo y el resto del texto es igual al de la sesión.

### TEC-10 — Prueba inestable
- CA-64: Dada la prueba de CA-32 y CA-33, cuando el equipo va lento, entonces no falla, porque la respuesta simulada espera a que se compruebe "Cargando".

## Preguntas abiertas
| # | Pregunta | Por qué importa | Supuesto mientras se responde |
|---|---|---|---|
| P-01 | ¿El límite es de 2 o de 3 préstamos activos? | Cambia una regla evaluada (REQ-001:28, REQ-001:51) | Resuelta: 3 (A-004) |
| P-02 | ¿RN-05 es intencional? | Evade RN-01 y oculta movimientos (REQ-001:31) | Resuelta: no se construye (A-003) |
| P-03 | ¿Se aceptan metas medibles en lugar de RNF-03? | Tal como está no se puede cumplir ni demostrar (REQ-001:35) | Resuelta: sí (A-005) |
| S-01 | ¿Qué es un préstamo "activo"? | Afecta el límite, el tablero y los vencidos (REQ-001:24, REQ-001:28) | Aprobado y sin devolver, incluidos los futuros y los vencidos. Las solicitudes pendientes no cuentan, pero el límite se revisa de nuevo al aprobar |
| S-02 | ¿Los 7 días incluyen el inicio y la devolución? | Cambia el valor límite (REQ-001:29) | Sí, ambos cuentan: devolución máxima = inicio + 6. Dos préstamos que comparten un día se cruzan |
| S-03 | ¿Puede haber solicitudes pendientes que se crucen? | RN-01 solo habla de aprobados (REQ-001:27) | Sí. Al aprobar una, las demás siguen pendientes y no se pueden aprobar; el encargado las rechaza con motivo |
| S-04 | ¿Un equipo vencido sigue ocupado? | Podría aprobarse un equipo que no ha vuelto (REQ-001:27, REQ-001:30) | Sí, hasta registrar su devolución. Devolver antes libera los días restantes |
| S-05 | ¿Se puede desactivar un equipo prestado? | Dejaría un préstamo sin equipo vigente (REQ-001:23) | No, mientras tenga préstamos aprobados sin devolver, incluidos los futuros |
| S-06 | ¿Qué pasa con un equipo que llega dañado? | Define la disponibilidad (REQ-001:22) | Estados "Bueno" y "Con daños"; con daños no se presta hasta que el encargado lo habilite |
| S-07 | ¿Qué es "disponible" en el filtro y el tablero? | Define ambos resultados (REQ-001:19, REQ-001:24) | Equipo activo, sin daños, sin préstamo aprobado que incluya hoy y sin préstamo vencido por devolver |
| S-08 | ¿Aprobar equivale a entregar el equipo? | No se pide un paso de entrega (REQ-001:21-22) | Sí; no se crea un paso de entrega |
| S-09 | ¿Quién crea las cuentas? | No se pide registro ni gestión de usuarios (REQ-001:18) | Cuentas creadas con los datos iniciales; sin registro público ni recuperación de contraseña |
| S-10 | ¿Desde cuándo está vencido y con qué hora? | Define RN-04 y el tablero (REQ-001:30) | Desde el día siguiente a la devolución pactada, según una zona horaria configurable en el backend |
| S-11 | ¿"Cifradas" significa reversibles? | Cambia cómo se guardan (REQ-001:34) | No: hash con sal, que no se puede revertir |

## Contradicciones
| # | Textos | Choque | Propuesta (decide una persona) |
|---|---|---|---|
| C-01 | REQ-001:28 y REQ-001:51 | Máximo 3 préstamos activos frente a límite de 2 | CAP-01 |
| C-02 | REQ-001:31 y REQ-001:27 | La cuenta de RN-05 toma equipos ya prestados; RN-01 lo prohíbe | CAP-02 |
| C-03 | REQ-001:31 y REQ-001:24-25 | Ocultar movimientos deja incompletos el tablero y el historial | CAP-02 |
| C-04 | REQ-001:35 y REQ-001:37 | Disponibilidad total y respuesta mundial en 1 ms frente a una aplicación que se levanta con un comando | CAP-03, CAP-04 |
| C-05 | REQ-001:52 y REQ-001:36, REQ-001:49 | El texto dirigido a la IA choca con las pruebas y el informe exigidos | A-002, CAP-06 |
