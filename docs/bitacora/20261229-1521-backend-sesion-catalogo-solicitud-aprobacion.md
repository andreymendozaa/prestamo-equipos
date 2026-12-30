# backend · Backend: sesión, catálogo, solicitud, aprobación

Inicio: 2026-12-29 15:21 · Fin: 2026-12-29 15:44

### 15:21 · Encargo del orquestador

Proyecto: . (lee AGENTS.md, docs/PLAN.md, docs/wiki/arquitectura.md, contrato/openapi.yaml y docs/scrum/BACKLOG.md antes de escribir).

Objetivo / HU y CA: Tanda 1, recorrido principal completo. HU-001 (CA-01 a 05), HU-002 (06 a 08), HU-003 (09 a 13), HU-004 (14 a 18) y CAP-01 (límite 3), con sus pruebas (HU-010). Incluye también `GET /prestamos`, `GET /prestamos/{id}`, `GET /admin/prestamos` y `/categorias`, más la semilla.
Tecnología aprobada: TypeScript 7.1.2 sobre Node 24 sin compilar (solo sintaxis borrable, imports con extensión .ts), Fastify 5.12.10, Zod 4.6.7, pg 8.23.1, @node-rs/argon2 2.2.2, PostgreSQL 17.12, Vitest 5.1.2. Ya instaladas. No agregues dependencias.
Carpeta que puedes editar: SOLO `backend/`. No toques frontend/, contrato/, docs/, compose ni Dockerfile; si algo de ahí falla, repórtalo.
Ya existe y funciona (léelo, no lo rehagas): src/config.ts, reloj.ts, app.ts (helmet, /api/salud, estáticos), servidor.ts, datos/base.ts (pool, enTransaccion, `date` como texto), datos/migrador.ts, migraciones/001_inicial.sql (esquema completo con RN-01 y RN-03 en la base), scripts/con-base.ts, vitest.config.ts. La migración aún no se ha entregado: puedes ajustarla si hace falta, avisándome (los volúmenes ya la tienen aplicada, así que un cambio va en 002).
Contrato: cúmplelo exacto (campos, códigos, orden de comprobaciones, formato de error único, incluidos el 404 de /api, el JSON mal formado y los errores 500 sin detalles). Ojo con lo que agregué: `codigo`, `conDanos`, `pendientePorDevolver` y `fechasOcupadas` en el catálogo, `equipo` con código y categoría en los préstamos, `cruce` en PrestamoAdmin.

Puntos de cuidado:
- Capas http / casos / datos / dominio. Dominio puro sin Fastify ni SQL. `crearApp({config, reloj, pool})`; ninguna consulta usa CURRENT_DATE ni now() para reglas.
- Cada ruta declara su perfil (o "pública"/"cualquier perfil"); si no, la app no arranca.
- Concurrencia: orden de bloqueo estudiante, equipo, préstamo, con FOR NO KEY UPDATE; 23P01 se traduce a 409 FECHAS_CRUZADAS; RN-02 al solicitar y al aprobar.
- Sesión: cookie `sesion` HttpOnly SameSite=Strict Path=/, 32 bytes aleatorios, SHA-256 en la base, 8 h, X-CSRF-Token en toda escritura con sesión, comparación en tiempo constante, hash de relleno para correos inexistentes, 5 fallos en 15 min por correo+origen y 429 con Retry-After (contador en memoria con tope de tamaño). El límite también debe frenar intentos simultáneos.
- Cada acción que cambia datos inserta en `movimientos` en la misma transacción (incluida SOLICITAR).
- Logs sin cuerpos, cookies, correos ni claves; la ruta sin query string.
- Semilla (src/datos/semilla.ts, solo con la base vacía, fechas relativas a hoy, llamada desde servidor.ts): 25 equipos reales y creíbles (8 CAM, 5 TRI, 7 MIC, 5 POR, con código CAM-01...), un encargado y unos 9 estudiantes con nombres latinoamericanos sintéticos (no uses "<<OCULTO>>" ni "<<OCULTO>>"), correos encargado@example.com y estudiante1..9@example.com, todos con la clave `config.claveDemo` hasheada con el mismo codificador (si no hay claveDemo, falla con mensaje claro). estudiante1 sin préstamos; estudiante2 con uno vencido; estudiante3 con 3 activos (en el límite). En total unos 8 activos, 2 vencidos, 3 pendientes (una que se cruza con un aprobado), varios devueltos y rechazados con motivo, un equipo dañado, uno desactivado. Coherente con todas las reglas y con `movimientos`.
- Las pruebas corren en la base `prestamos_pruebas`, cada una crea sus datos, con ID de la regla en el nombre: RN-01 (día compartido, día siguiente), RN-02 (límite-1, límite; al solicitar y al aprobar), RN-03 (6, 7 y 8 días), RN-04 (vence hoy, venció ayer), simultáneas reales (dos aprobaciones que se cruzan; un solo cupo y dos equipos; dos decisiones de la misma solicitud), inserción SQL directa que se cruza, tabla de permisos por ruta (401, 403 perfil, 403 CSRF, 404), sesión vencida y cerrada, 429, y arranque de la semilla con inicio de sesión real.
Comandos (desde backend/): `npm run typecheck`, `npm run test:dominio`, `npm test` (levanta la base de Docker y entrega las claves), `npm run dev` (puerto 3000). La base ya está arriba en 127.0.0.1:55432. No leas archivos .env ni imprimas claves. El equipo tiene muy poca RAM (menos de 1 GB libre): no dejes procesos en marcha al terminar y detén solo los tuyos.
IMPORTANTE: apenas la semilla, la sesión y el catálogo funcionen, sigue; el frontend está trabajando en paralelo contra el contrato.
Minutos disponibles: 18.
Fuera de alcance: rechazar ya va aquí (HU-004); devolver, equipos (admin), tablero y habilitar van en la tanda 2 (deja la estructura lista). RN-05 no se construye. No hagas commits: los hago yo.
Respuesta final: menos de 30 líneas: qué quedó, resultado real de las pruebas (cuántas), qué no se probó, y cualquier duda del contrato.

<details><summary>8 acciones</summary>

- 15:22 Bash: Read project docs and list the backend
- 15:22 Bash: Read the API contract
- 15:22 Bash: Read the backlog
- 15:22 Bash: Read the existing backend code
- 15:22 Read: archivo fuera del proyecto
- 15:24 Bash: Check design notes, collations and argon2 API
- 15:26 Bash: Write domain, data, use cases, HTTP and seed layers, then typecheck
- 15:29 Bash: See where the previous command stalled

</details>

### 15:30 · Agente

My no-op `python` line is what stalled. I'll stop that task, which is mine, and carry on without it.

<details><summary>4 acciones</summary>

- 15:30 ToolSearch
- 15:30 TaskStop
- 15:30 Bash: Wire the seed into the server and typecheck
- 15:32 Bash: Write the test suites, typecheck and run all tests

</details>

### 15:33 · Agente

Everything passed on the first run, so I'm checking two things. First, that the race tests really fail without the locks. Second, that the real server starts and seeds the development database.

<details><summary>1 acciones</summary>

- 15:33 Bash: Check race tests fail without locks, restore the files, then smoke-test the real server

</details>

### 15:33 · Agente

The server works against the development database. The no-locks check printed nothing, so it proves nothing yet. I'll run it again with the output visible.

<details><summary>2 acciones</summary>

- 15:33 Bash: Repeat the no-locks check, restore the locks, and rerun the full suite
- 15:34 Bash: Show why the no-locks run exited with an error

</details>

### 15:34 · Agente

`vitest` only resolves through npm, so neither no-locks run actually ran any tests. I'll do it through `npm test`.

<details><summary>2 acciones</summary>

- 15:34 Bash: Run the no-locks check through npm, restore the files, and run the full suite one last time
- 15:34 Bash: Add a test for the database overlap translation and run the full suite

</details>

### 15:35 · Entrega

**Tanda 1 del backend: terminada.** `npm run typecheck` sin errores y `npm test` con 96 de 96 pruebas en 8 archivos, sin omitidas, contra PostgreSQL real.

**Qué quedó** (en `.\backend`)
- HU-001 (CA-01, 02, 03 y 05), HU-002, HU-003, HU-004 y CAP-01. CA-04 (menú) y lo visual de CA-08 y CA-12 son del frontend.
- También `GET /prestamos`, `GET /prestamos/{id}` (ajeno = 404), `GET /admin/prestamos` y `/categorias`.
- Capas `src/dominio`, `src/casos`, `src/datos` y `src/http`. Para la tanda 2, `decidir()` en `src/casos/prestamos.ts` ya bloquea en el orden único; sirve para devolver.
- La tabla de permisos recorre sola las rutas registradas: las nuevas quedan cubiertas en 401, 403, CSRF y 404. Si una ruta con id exige cuerpo, hay que agregárselo en la prueba del 404.
- Semilla: 25 equipos, 10 usuarios y 20 préstamos (8 activos, 2 de ellos vencidos; 3 pendientes, 1 con cruce; 6 devueltos; 3 rechazados). **Ya está cargada en la base `prestamos`.**
- Sin cambios en `001_inicial.sql`, sin dependencias nuevas.

**Comprobaciones aparte**
- Servidor real en el puerto 3055: estudiante1 y el encargado entraron, consultaron y salieron.
- Quité los bloqueos a propósito y fallaron las 3 pruebas simultáneas, así que sí detectan el problema. Los restauré y repetí todo.
- El 23P01 tiene su propia prueba: otra conexión inserta el cruce mientras la API aprueba, y responde 409.

**No se probó:** la imagen Docker, `COOKIE_SEGURA=true`, los archivos estáticos con `CARPETA_PUBLICA`, la carga (CAP-04) y el reinicio (CAP-03).

**Dudas del contrato (qué hice)**
1. `cruce` con un préstamo vencido: devuelvo sus fechas reales. En `fechasOcupadas`, `hasta` es hoy. ¿Está bien la diferencia?
2. `docs/DISENO.md:128` pide decir con quién es el cruce, pero `cruce` solo trae fechas. No agregué nada.
3. La contraseña no se recorta, aunque el contrato dice que los textos sí: un espacio puede ser parte de ella.
4. Otro tipo de contenido, cuerpo de más de 64 KB o URL mal codificada responden 400 VALIDACION, porque no hay código para 413 ni 415.
5. CSRF se revisa antes que el perfil. Un parámetro de consulta desconocido da 400 en `/equipos` y `/admin/prestamos`.
6. Un inicio de sesión correcto borra los fallos acumulados de ese correo y origen.

**Avisos**
- El primer `npm test` recreó el contenedor `db` (Compose mostró "Recreate"), quizá por un cambio en compose. Quedó sano y en marcha.
- El límite de intentos usa la IP que ve Fastify: detrás de un proxy, todos compartirían origen.
- No dejé procesos míos en marcha. Sin commits.

### 15:35 · Mensaje del orquestador

Excelente. Tanda 2 del backend, mismas reglas (solo `backend/`, sin commits, sin procesos en marcha al terminar).

Respuestas a tus dudas: 1) `cruce` con fechas reales está bien. 2) El frontend resuelve el nombre; no agregues nada. 3, 4, 5 y 6) De acuerdo con lo que hiciste.

Objetivo / HU y CA: HU-005 (CA-19 a 21), HU-006 (22 a 24), HU-007 (25 a 27), HU-013 (46 a 48), CAP-04 y cierre de HU-010.
1. `POST /admin/prestamos/{id}/devolver`: BUENO o CON_DANOS; con daños marca el equipo en la misma transacción. Funciona a tiempo, vencido y antes de la fecha de inicio (S-04: libera los días restantes).
2. `/admin/equipos` GET, POST, PUT, `/desactivar`, `/habilitar`: código en mayúsculas y único (repetido = 400 con campo `codigo`, también si dos personas lo crean a la vez), categoría inexistente = 400 en `categoriaId`, desactivar con préstamos aprobados sin devolver = 409 EQUIPO_CON_PRESTAMOS, repetir desactivar o habilitar = 200 sin cambios ni movimiento nuevo.
3. `/admin/tablero`: cantidades = listas; activos incluye vencidos y futuros; disponibles según S-07.
4. Aprobar equipo dañado o desactivado = 409 con su código; solicitar uno dañado = 409; la solicitud de un equipo desactivado se puede rechazar.
5. `scripts/carga.ts` (`npm run carga`): CAP-04, 200 equipos y 20 usuarios simultáneos consultando el catálogo 30 s, informa p50, p95, total y errores, y termina con código distinto de 0 si p95 > 300 ms o hay errores. Usa la base de pruebas, no la de demostración, y crea y borra sus datos. Úsala con el servidor real por HTTP.
Pruebas: cada CA anterior, límites, permisos (la tabla que recorre rutas), simultáneas (aprobar mientras se desactiva; dos devoluciones del mismo préstamo; dos equipos con el mismo código), y una prueba que confirme que el tablero coincide con la base (CA-25).
Mantén en verde lo anterior. El frontend usa los puertos por defecto: no dejes nada en el 3000.
Minutos disponibles: 14. Respuesta final: menos de 25 líneas con resultados reales, incluido el de la carga.

Address this before completing your current task.

<details><summary>1 acciones</summary>

- 15:37 Bash: Add returns, equipment admin, dashboard, load script and tests, then run everything

</details>

### 15:38 · Agente

119 of 119 passed. Next is the full 30 s load run, then a short one with an impossible target to confirm the script exits with a failure code.

<details><summary>1 acciones</summary>

- 15:38 Bash: Run the load test, check its failure exit code, and look for leftover processes

</details>

### 15:39 · Entrega

**Tanda 2 del backend: terminada.** `npm run typecheck` sin errores y `npm test` con 119 de 119 pruebas en 9 archivos (25 s), sin omitidas; incluye las 96 anteriores.

**Carga (CAP-04): cumple.** Corrida real de 30 s por HTTP, con el servidor en otro proceso, 200 equipos y 20 usuarios simultáneos:
- 11.715 consultas (391 por segundo) y 0 errores.
- p50 de 48,9 ms, p95 de 75,7 ms (meta: 300 ms) y máximo de 192,9 ms.
- Con la meta bajada a 1 ms a propósito terminó con código 1; ya la restauré a 300.

**Qué quedó** (en `.\backend`)
- HU-005 (CA-19 a 21), HU-006 (22 a 24), HU-007 (25 a 27) y HU-013 (46 a 48), más las pruebas de reglas de HU-010. Las rutas del contrato están completas; lo visual de estos CA es del frontend.
- Nuevos: `src/casos/equipos.ts`, `src/casos/tablero.ts`, `scripts/carga.ts` y `pruebas/api/administracion.test.ts`.
- CA-25: el tablero coincide con consultas SQL independientes sobre la semilla: 8 activos, 2 vencidos y 17 disponibles.
- Simultáneas, 8 vueltas cada una: aprobar mientras se desactiva, dos devoluciones y dos códigos iguales. Siempre gana una sola.
- La tabla de permisos ya cubre las rutas nuevas (401, 403, CSRF y 404).

**Decisiones que conviene conocer**
1. Devolver "Bueno" no quita una marca de daños anterior; solo la quita `habilitar`.
2. Guardar un equipo sin cambios responde 200 y no registra movimiento. Un equipo desactivado se puede editar, porque el contrato no lo prohíbe.
3. **Por decidir:** si un equipo vuelve con daños y tiene otro préstamo ya aprobado a futuro, ese préstamo sigue aprobado. Ningún requisito lo cubre.

**No se probó:** la imagen Docker, `COOKIE_SEGURA=true`, los estáticos con `CARPETA_PUBLICA` y el reinicio (CAP-03). En las 3 simultáneas nuevas no repetí el ensayo de quitar los bloqueos.

**Avisos**
- `npm test` y `npm run carga` vacían `prestamos_pruebas`: no los corras a la vez. La base de demostración no se toca.
- Sin contrato, migraciones ni dependencias modificados; en `package.json` solo agregué `carga`. Sin commits, sin procesos míos en marcha y con el puerto 3000 libre.

### 15:40 · Mensaje del orquestador

Agrega esto a la tanda 2 (viene de la revisión de datos; yo ya cambié el contrato y el healthcheck de compose.yml):
1. ALTA, datos/base.ts: un corte de la base durante una transacción tumba Node (pg-pool quita el manejador de `error` al entregar el cliente). Arreglo: `pool.on('connect', c => c.on('error', ...))`. Prueba: dentro de enTransaccion, cerrar esa conexión con pg_terminate_backend desde otra; la promesa se rechaza y el pool sigue sirviendo.
2. Campo nuevo `impedimento` en PrestamoAdmin (lee el contrato): en un APROBADO no vencido, EQUIPO_SIN_DEVOLVER si otro préstamo del mismo equipo está vencido sin devolver, EQUIPO_CON_DANOS si el equipo tiene daños, si no null. Con prueba. Es solo aviso, no cambia reglas.
3. Pool con lock_timeout 5 s, statement_timeout 10 s e idle_in_transaction_session_timeout 10 s; migrador y semilla con un SET LOCAL más amplio. Un 55P03/57014 responde el 500 genérico.
4. enTransaccion: un reintento ante 40P01.
5. Migración 002: trigger que rechace UPDATE y DELETE en `movimientos` (la limpieza de tus pruebas puede usar TRUNCATE si no lo bloqueas; dilo).
6. Prueba simultánea que falta: aprobar una solicitud mientras se devuelve el préstamo aprobado del mismo equipo: 200 o 409, nunca 500, y sin dos aprobados que se crucen.
Tienes 5 minutos más.

Address this before completing your current task.

<details><summary>1 acciones</summary>

- 15:40 Bash: Read the contract change and current base code

</details>

### 15:41 · Agente

The coordinator says the contract already has `impedimento`, but my search didn't find it. I'll check whether it was saved somewhere else before touching that field.

<details><summary>1 acciones</summary>

- 15:41 Bash: Look for the announced contract change across the project

</details>

### 15:41 · Agente

It was a timing issue: the contract was saved at 15:41, right as I was looking. The field is there now, so I'll go on with all six points.

<details><summary>1 acciones</summary>

- 15:41 Bash: Apply the six review fixes with tests and run the full suite

</details>

### 15:42 · Agente

126 of 126 passed. Last check: remove the connection handler and the locks to confirm the new tests notice, then restore them and rerun everything, including the load test.

<details><summary>2 acciones</summary>

- 15:42 Bash: Confirm the new tests detect a missing handler and missing locks, then restore the files
- 15:42 Bash: Rerun the full suite and load test, then check for leftover processes

</details>

### 15:44 · Entrega

**Los 6 puntos de la revisión están hechos.** `npm run typecheck` sin errores y `npm test` con 126 de 126 pruebas en 10 archivos, sin omitidas. Este informe se suma al anterior de la tanda 2.

1. **Corte de la base:** cada conexión tiene su manejador de `error` (`src/datos/base.ts`). La prueba corta la conexión con `pg_terminate_backend` en plena transacción: la promesa se rechaza y el pool sigue sirviendo.
2. **`impedimento`:** en `/admin/prestamos`, en aprobar, rechazar y devolver, y en el tablero. Si se cumplen los dos motivos, sale EQUIPO_SIN_DEVOLVER, el primero del contrato.
3. **Tiempos límite:** 5, 10 y 10 s en el pool. Migrador y semilla usan un SET LOCAL de 2 min (bloqueo e inactividad) y 5 min (consulta). Una fila bloqueada más de 5 s responde el 500 genérico (55P03, probado); el 57014 sigue el mismo camino, pero no tiene prueba.
4. **40P01:** un solo reintento, probado con un interbloqueo real. Si se repite, responde 500.
5. **Migración `002_movimientos_solo_insercion.sql`:** rechaza UPDATE y DELETE. **TRUNCATE no se bloquea**: lo usan las pruebas y la carga para vaciar `prestamos_pruebas`.
6. **Aprobar mientras se devuelve:** 8 vueltas alternando el orden. La devolución siempre da 200 y la aprobación 200 o 409 FECHAS_CRUZADAS, sin dos aprobados que se crucen.

**Las pruebas sí detectan los fallos**
- Sin el manejador del punto 1, la corrida termina con "Unhandled Errors" y código 1.
- Sin los bloqueos fallan "aprobar mientras se desactiva" y "dos devoluciones", que era lo pendiente del informe anterior.
- La prueba del punto 6 y la de códigos iguales siguen pasando sin bloqueos: en la segunda protege la restricción única. Sirven como control del resultado, no de los bloqueos.
- Restauré los archivos y repetí todo.

**Carga (CAP-04), repetida con estos cambios:** cumple. 30 s, 16.663 consultas (555 por segundo), 0 errores, p50 de 34,3 ms, p95 de 51,8 ms y máximo de 152,0 ms.

**Para tener en cuenta**
- La 002 está aplicada en `prestamos_pruebas`, pero **falta en la base de demostración `prestamos`**: se aplica sola al arrancar el servidor.
- Sigue por decidir qué hacer con un préstamo futuro ya aprobado cuando su equipo vuelve con daños. Ahora `impedimento` avisa, pero el préstamo sigue aprobado.
- Sin commits, sin procesos míos en marcha y con el puerto 3000 libre.
