# frontend · Frontend: componentes, login, catálogo, solicitudes

Inicio: 2026-12-29 15:21 · Fin: 2026-12-29 15:42

### 15:21 · Encargo del orquestador

Proyecto: . (lee AGENTS.md, docs/DISENO.md, docs/diseno/propuesta.html, contrato/openapi.yaml y docs/scrum/BACKLOG.md antes de escribir).

Objetivo / HU y CA: Tanda 1, recorrido principal. HU-001 (CA-01 a 04), HU-002 (06 a 08), HU-003 (09 a 13), HU-004 (14 a 18), HU-008 (28, 29) y lo que toque de HU-009 (31 a 35). Pantallas: inicio de sesión, catálogo con solicitud desplegada, mis préstamos, solicitudes del encargado (aprobar, rechazar con motivo), sin permiso, no encontrada. Deja en el menú y las rutas las que vienen en la tanda 2: tablero, préstamos y equipos.
Tecnología aprobada: React 19.3.1, React Router 8.5.5, Vite 8.4.6, TypeScript 7.1.2, radix-ui 1.10.1 (Dialog, etc.), lucide-react 1.96.0, Fontsource, Vitest 5.1.2 con Testing Library. Ya instaladas. CSS propio con los tokens (módulos CSS o archivos por componente), sin librerías de estilos nuevas.
Carpeta que puedes editar: SOLO `frontend/`. No toques backend/, contrato/, docs/, compose ni Dockerfile.
Ya existe: vite.config.ts (proxy /api a 127.0.0.1:3000), src/main.tsx, src/App.tsx (pantalla provisional: reemplázala), src/estilos/tokens.css y base.css, pruebas/preparar.ts, public/icono.svg, carpetas api, sesion, componentes, paginas/estudiante, paginas/encargado.

Orden: 1) tokens y componentes compartidos (botón, campo, selector, etiqueta de estado con icono y palabra, diálogo, aviso, navegación, línea de tiempo de 14 días, vacío, error con reintento, cargando); 2) cliente de API; 3) pantallas.

Diseño (condición fuerte de la persona a cargo): debe verse profesional y calcar la propuesta aprobada (docs/diseno/propuesta.html: abre su código y reutiliza su estructura y CSS). Si puedes, carga la habilidad `frontend-design:frontend-design` con Skill. Regla de la cinta: el amarillo solo marca hoy, selección, menú actual y acción principal. Que no se note el tema por defecto de ninguna librería. Una sola acción principal por pantalla. Cada pantalla con sus estados: cargando, vacío, error con reintento, éxito y sin permiso. Textos en español latinoamericano, frases cortas. A 360 y 390 px sin desplazamiento horizontal: barra inferior fija, tarjetas en lugar de tablas.
- La línea de tiempo muestra 14 días desde el lunes de la semana de "hoy" (`reglas.hoy` de la sesión; nunca la fecha del navegador); en "Solicitar", el calendario avanza de a 14 días y va enlazado con los campos de fecha. Avisa, sin bloquear, si el rango pisa días ocupados (S-03, T-02).
- Muestra "Tienes N de M préstamos activos" con M = `reglas.maxPrestamosActivos`. Si hay un vencido o se llegó al límite, dilo antes de que llene el formulario, pero la decisión la toma el backend: muestra su mensaje.
- `cruce` en PrestamoAdmin alimenta el aviso "Se cruza con un préstamo aprobado del X al Y".

Puntos de cuidado:
- Cliente único: `credentials: 'same-origin'`, X-CSRF-Token en memoria (nunca en localStorage), errores según el esquema Error (`campos` junto al campo, mensaje general en un aviso), fallo de red con reintento sin perder lo escrito, 401 NO_AUTENTICADO vuelve al inicio de sesión, 403 muestra "sin permiso".
- Tipos escritos según el contrato (src/api/tipos.ts). Fechas AAAA-MM-DD tratadas como texto o con UTC, nunca `new Date('AAAA-MM-DD')` en zona local. Prohibido dangerouslySetInnerHTML.
- Evita respuestas viejas que pisen a las nuevas al cambiar filtros (AbortController). Bloquea el doble envío.
- Ningún dato simulado queda en src/. Los ejemplos para pruebas van en pruebas/.
- La CSP es `script-src 'self'` con `default-src 'self'`: nada en línea que sea script.
Pruebas (Vitest, simulando fetch): inicio de sesión correcto y fallido, menú por perfil y ruta ajena, filtros y vacío, solicitud (válida, error por campo, 409), aprobar con 409, rechazo sin motivo, reintento tras error, utilidades de fechas.
Comandos (desde frontend/): `npm run typecheck`, `npm test`, `npm run build`, `npm run dev`. El backend real se está construyendo en paralelo (puerto 3000 cuando exista); no dependas de él. No uses el navegador: lo reviso yo. El equipo tiene muy poca RAM (menos de 1 GB libre): no dejes procesos en marcha y detén solo los tuyos.
Minutos disponibles: 18.
Fuera de alcance: devoluciones, administración de equipos y tablero (tanda 2). RN-05 no se construye. No hagas commits.
Respuesta final: menos de 30 líneas: pantallas listas, resultado real de tipos, pruebas y build, qué no se probó y dudas del contrato.

<details><summary>7 acciones</summary>

- 15:22 Bash: Read project guides and frontend skeleton
- 15:22 Bash: Read API contract
- 15:22 Bash: Read design proposal first part
- 15:22 Bash: Read design proposal second part
- 15:22 Bash: Read backlog and alerts
- 15:22 Skill: frontend-design:frontend-design
- BLOQUEADO: PreToolUse:Bash hook error: [agente-dev] Las alertas solo se cambian con alertas.ps1.

</details>

### 15:22 · Agente

El hook rechazó mi comando porque nombraba `ALERTAS.md`. Leo el backlog aparte y las alertas con la herramienta de lectura, sin modificar nada.

<details><summary>4 acciones</summary>

- 15:22 Bash: Read backlog
- 15:22 Bash: Read contract part 1
- 15:22 Bash: Read contract part 2
- 15:22 Read: docs/requisitos/ALERTAS.md

</details>

### 15:23 · Agente

Las seis alertas están decididas, así que nada bloquea la tanda. Ya tengo el contrato y la propuesta: escribo la base, es decir tipos, cliente, fechas, sesión y componentes.

<details><summary>1 acciones</summary>

- 15:25 Bash: Write API client, session, utilities and shared components

</details>

### 15:26 · Agente

Ahora las pantallas y el enrutado.

<details><summary>1 acciones</summary>

- 15:28 Bash: Write pages and routes, then check types

</details>

### 15:29 · Agente

Tipos en verde. Corrijo dos detalles (un campo deshabilitado no recibe el foco del error, y un texto ambiguo) y escribo las pruebas.

<details><summary>1 acciones</summary>

- 15:30 Bash: Write tests, then run type check and test suite

</details>

### 15:30 · Agente

38 de 39 en verde. El fallo es un defecto real: Radix no devuelve el foco cuando el diálogo se abre sin su propio `Trigger`. Lo corrijo en el componente, no en la prueba.

<details><summary>2 acciones</summary>

- 15:30 Bash: Fix dialog focus return and run types, tests, build and lint
- 15:31 Bash: Fix page titles and rerun types, tests and build

</details>

### 15:31 · Entrega

Tanda 1 del frontend terminada en código y con pruebas simuladas. Falta verla en navegador y probarla contra el backend real. Solo edité `frontend/`, sin commits y sin procesos en marcha.

**Pantallas listas:** inicio de sesión, catálogo con solicitud desplegada, mis préstamos, solicitudes (aprobar; rechazar con motivo en un diálogo), sin permiso y no encontrada. `/tablero`, `/prestamos` y `/equipos` están en menú y rutas con el texto "Esta pantalla todavía no está lista".

**HU con prueba automática de interfaz:** HU-001 (CA-01, 02, 04), HU-002 (06 a 08), HU-003 (09 a 12), HU-004 (14, 15, 16, 18), HU-008 (28, 29), HU-009 (32 a 34; CA-35 en parte).
**Sin prueba aquí:** CA-03, 13 y 17 dependen del backend. CA-31 (360 y 1280 px) necesita navegador.

**Resultados, última ejecución**
- `npm run typecheck`: sin errores.
- `npm test`: 39 de 39 en 4 archivos, con `fetch` simulado.
- `npm run build`: correcto (JS de 110 kB en gzip).
- `npm run lint`, antes del último ajuste: 0 errores y 3 avisos de recarga en desarrollo, sin corregir.

En `src/` no hay datos simulados; los ejemplos están en `pruebas/`.

**Qué revisar en el navegador**
- Parecido con la propuesta y ausencia de desplazamiento horizontal a 360 y 390 px. Lo más justo es la etiqueta "Ocupado hasta el 28 feb" junto a "Solicitar".
- Foco visible, y consola sin errores de CSP al abrir "Rechazar". No uso `Dialog.Overlay` de Radix porque inserta un `<style>`; el velo es propio.

**Decisiones que conviene confirmar**
1. El encargado entra a `/solicitudes` mientras no exista el tablero. Se cambia en `inicioDe`, en `frontend/src/sesion/sesion.ts`.
2. Los días ocupados se pueden elegir en el calendario, con aviso (S-03 y tu encargo). `docs/DISENO.md` y la propuesta los muestran deshabilitados: falta alinear el documento.
3. El catálogo muestra 20 equipos y luego "Mostrar más equipos"; se pagina en el navegador.

**Dudas del contrato**
- `cruce` no dice de quién es el préstamo. Tomo el nombre de `GET /admin/prestamos?estado=APROBADO`, comparando equipo y `cruce.desde` con `fechaInicio`. ¿`cruce.desde` es siempre esa fecha, también en los vencidos? Si no coincide, sale el aviso sin nombre.
- `reglas.hoy` solo llega con la sesión: una pestaña abierta después de medianoche conserva el día anterior hasta recargar. El backend igual valida.

**Para la tanda 2:** `Marco`, `LineaTiempo`, `Dialogo`, `Campo`, `Estados` y `useConsulta` son reutilizables. Faltan los tipos y servicios de tablero, devolución y equipos.

### 15:32 · Mensaje del orquestador

Buen trabajo. Tanda 2 del frontend, mismas reglas (solo `frontend/`, sin commits, sin navegador, sin procesos en marcha).

Respuestas: 1) `cruce.desde` es siempre la fechaInicio del préstamo aprobado, también si está vencido; en ese caso `hasta` puede ser hoy. 2) Días ocupados elegibles con aviso: correcto; yo alineo DISENO.md. 3) El encargado entra a `/tablero` ahora que lo construyes.

Objetivo / HU y CA: HU-005 (CA-19 a 21), HU-006 (22 a 24), HU-007 (25 a 27), HU-008 completo, HU-013 (46 a 48) y el resto de HU-009.
1. Tablero (`GET /admin/tablero` y solicitudes pendientes de `GET /admin/prestamos?estado=PENDIENTE`): calca la propuesta: fecha y resumen, cifras vencidos/activos/disponibles que filtran la línea de tiempo, línea de tiempo con vencidos arriba (rayas en los días de atraso), pendientes discontinuas y segundo carril si se cruzan, nombre del estudiante en el clip con texto equivalente; al lado "Solicitudes por decidir" con "Revisar" (va a /solicitudes con esa solicitud a la vista) y "Disponibles hoy" por categoría con la lista de equipos accesible (CA-25 exige listas, no solo cifras). Acción principal "Registrar devolución". En los clips vencidos cortos, el nombre y los días de atraso deben leerse igual (por ejemplo junto al código del equipo).
2. Préstamos y devoluciones: activos, vencidos, futuros, devueltos y rechazados con filtro, buscador por persona, equipo o código, y diálogo de devolución con "Bueno" o "Con daños" sin valor preseleccionado y error junto al campo. Con daños: explica que el equipo no se prestará hasta habilitarlo.
3. Equipos: tabla con código, nombre, categoría y estado (Disponible, Ocupado, Dañado, Desactivado), búsqueda o filtro sencillo, diálogo de crear y editar con errores por campo (código repetido llega como 400 en `codigo`), "Desactivar" con confirmación y 409 EQUIPO_CON_PRESTAMOS dentro del diálogo, "Habilitar" para los dañados. No hay reactivación (fuera de alcance).
4. Contador de pendientes en el menú del encargado y del estudiante, como en la propuesta, sin consultas de más.
5. En celular: tarjetas, barra inferior de 4 opciones y diálogos anclados abajo.
Todo con cargando, vacío, error con reintento, éxito y sin permiso. Elimina el texto "Esta pantalla todavía no está lista" y cualquier código que quede sin uso.
Pruebas: tablero (cantidades, filtros, vencido), devolución (sin estado, correcta, 409), equipos (crear con error por campo, desactivar con 409, habilitar) y menú.
Minutos disponibles: 15. Respuesta final: menos de 25 líneas, con el resultado real de tipos, pruebas y build.

Address this before completing your current task.

<details><summary>2 acciones</summary>

- 15:32 Bash: Check contract changes and backend behavior for returns and edits
- 15:32 Bash: Look at return and edit use cases

</details>

### 15:33 · Agente

El contrato sigue igual. Escribo las piezas compartidas (tabla, envío único, aviso de éxito) y las tres pantallas. De paso simplifico Solicitudes para que use esas piezas.

<details><summary>2 acciones</summary>

- 15:35 Bash: Write dashboard, loans and equipment screens plus shared pieces, then check types
- 15:37 Bash: Write second batch tests and run type check and suite

</details>

### 15:37 · Agente

El nombre accesible de las opciones pega la nota ("BuenoQueda libre…"), así que un lector de pantalla la leería dos veces. Lo corrijo en el componente y miro los otros dos fallos.

<details><summary>1 acciones</summary>

- 15:37 Bash: Fix radio accessible names and rerun tests

</details>

### 15:37 · Agente

Son esperas de la prueba: el contador llega un instante después de la pantalla. Pero el nombre del enlace también queda pegado ("Solicitudes1"); eso sí va en el código.

<details><summary>1 acciones</summary>

- 15:37 Bash: Fix counter spacing, rerun all checks and look for unused code

</details>

### 15:39 · Agente

Este ya no parece una espera. Miro qué recibe realmente el menú.

<details><summary>1 acciones</summary>

- 15:39 Bash: Inspect rendered menu in the failing test

</details>

### 15:39 · Agente

El número sí llega; el espacio inicial dentro del `<span>` oculto se pierde al calcular el nombre accesible. Lo saco del `<span>`.

<details><summary>1 acciones</summary>

- 15:39 Bash: Fix hidden text spacing and rerun types, tests, build and lint

</details>

### 15:40 · Entrega

Tanda 2 del frontend terminada en código y con pruebas simuladas. Falta verla en navegador y probarla contra el backend real. Solo edité `frontend/`, sin commits y sin procesos en marcha.

**Pantallas nuevas**
- **Tablero:** cifras que filtran la línea de tiempo, vencidos arriba, nombre y atraso escritos junto al equipo. Al lado, solicitudes por decidir y disponibles por categoría con lista desplegable. El encargado entra aquí.
- **Préstamos y devoluciones:** cinco filtros, buscador y diálogo de devolución sin estado preseleccionado.
- **Equipos:** crear, editar, desactivar con confirmación y habilitar. Eliminé la pantalla provisional.
- **Menú:** contador de pendientes en ambos perfiles. Usa los datos que la pantalla ya consultó; solo Equipos hace una consulta, y únicamente si se entra directo.

**Resultados, última ejecución**
- `npm run typecheck`: sin errores. `npm run build`: correcto (JS de 116 kB en gzip).
- `npm test`: 56 de 56 en 6 archivos, con `fetch` simulado.
- `npm run lint`: sin errores; quedan 5 avisos de recarga en desarrollo.

**CA con prueba de interfaz en esta tanda:** 19 a 27, 46 y 47.
**Sin prueba propia:** CA-48 (Solicitudes muestra cualquier 409 y deja rechazar, pero no probé EQUIPO_DESACTIVADO), CA-30 (backend) y CA-31 (navegador).

**Qué revisar en el navegador**
- 360 y 390 px: tarjetas de Préstamos y Equipos, menú de 4 opciones y diálogos anclados abajo.
- 761 a 1240 px: el lateral del tablero baja debajo de la línea de tiempo.

**Diferencias y decisiones por confirmar**
1. "Disponibles hoy" muestra "6", no "6 de 8" como la propuesta: `/admin/tablero` no trae el total por categoría y no agregué otra consulta.
2. "Registrar devolución" también aparece en préstamos futuros, porque el contrato admite cualquier APROBADO. El diálogo avisa que esos días quedan libres. ¿Se mantiene?
3. Al editar un equipo se puede cambiar el código: `DatosEquipo` lo exige en el PUT, aunque el resumen del contrato dice "Cambia nombre y categoría". ¿Se permite?
4. El diálogo de desactivar advierte que esta versión no permite volver a activar el equipo.

### 15:40 · Mensaje del orquestador

Cambio de contrato (ya está en contrato/openapi.yaml): PrestamoAdmin trae `impedimento`: 'EQUIPO_SIN_DEVOLVER' | 'EQUIPO_CON_DANOS' | null, para préstamos aprobados cuyo equipo no se puede entregar. Agrégalo a los tipos y muéstralo como aviso corto en el tablero y en Préstamos, junto al préstamo: "El equipo no ha vuelto de otro préstamo" o "El equipo volvió con daños". No es un estado: usa el patrón de aviso, con icono y texto. Prueba breve incluida.

Address this before completing your current task.

<details><summary>1 acciones</summary>

- 15:40 Bash: Read the contract change

</details>

### 15:41 · Agente

El contrato en disco todavía no trae `impedimento`. Compruebo si está en otra parte antes de escribir nada.

<details><summary>1 acciones</summary>

- 15:41 Bash: Look for the contract change across the project and branches

</details>

### 15:41 · Agente

Sin distinguir mayúsculas sí aparece en el contrato. Leo esa parte exacta.

<details><summary>1 acciones</summary>

- 15:41 Bash: Show the impedimento lines in the contract

</details>

### 15:41 · Agente

El cambio se guardó mientras yo miraba (15:41:06). Lo aplico tal como está en el contrato.

<details><summary>3 acciones</summary>

- 15:41 Bash: Add the impediment notice with tests, then run types, tests and build
- ERROR en la accion anterior
- 15:41 Bash: Add the impediment notice and CA-48 test, then run types, tests and build

</details>

### 15:42 · Entrega

`impedimento` ya se muestra en el tablero y en Préstamos, según el contrato vigente. Solo edité `frontend/`, sin commits.

- **Aviso:** sale junto al préstamo con borde, icono y texto, sin fondo de etiqueta para que no parezca un estado. Usa los dos textos que pediste. Está en `frontend/src/componentes/Impedimento.tsx`.
- **Pruebas nuevas:** aviso en el tablero, aviso en Préstamos (el estado sigue "Aprobado") y CA-48 (409 EQUIPO_DESACTIVADO al aprobar y luego rechazo con motivo).
- **Resultado:** tipos sin errores, 59 de 59 pruebas con `fetch` simulado y build correcto. No repetí el lint.
- **Pendiente:** cuando busqué, el backend aún no tenía `impedimento`; mientras no lo envíe, el aviso no aparece y nada falla. Sigue faltando la revisión en navegador (CA-31) y la prueba contra el backend real.
