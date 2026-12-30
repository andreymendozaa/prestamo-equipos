# verificador · Verificación independiente de los 48 CA

Inicio: 2026-12-29 16:01 · Fin: 2026-12-29 16:11

### 16:01 · Encargo del orquestador

Proyecto: . (commit 10c9b60). Verifica de forma independiente docs/scrum/BACKLOG.md: CA-01 a CA-48 y CAP-01 a CAP-06, con los supuestos S-01 a S-11 y T-01 a T-05 de docs/PLAN.md. No corrijas ni edites nada. No te fíes de lo que diga la documentación ni otros agentes.

Dónde: usa el entorno de verificación http://127.0.0.1:8090 (proyecto Compose `prestamo-limpia`, levantado desde una copia limpia del repositorio en ~\AppData\Local\Temp\claude\s\775480908430\scratchpad\limpia; contenedores prestamo-limpia-app-1 y prestamo-limpia-db-1; datos recién sembrados: aquí SÍ puedes crear, aprobar, rechazar y devolver). NO toques el entorno del puerto 8080: lo está usando la persona.
Clave local de prueba, sin imprimirla: `docker exec prestamo-limpia-app-1 cat /secretos/clave_demo` desde un guion (en Git Bash, MSYS_NO_PATHCONV=1). Consultas a la base: `docker exec prestamo-limpia-db-1 psql -U postgres -d prestamos -c "..."`.
Navegador: Chrome sin ventana con ~\AppData\Local\Temp\claude\s\775480908430\scratchpad\nav.mjs (lee ese archivo y recorrido.mjs; ejecuta con BASE_URL=http://127.0.0.1:8090 y CONTENEDOR=prestamo-limpia-app-1; tus guiones van en esa carpeta con prefijo `ver-`). Anchos: 1280 y 360 px como pide CA-31. No uses la extensión de Chrome.
Pruebas automáticas (en el repositorio principal, base prestamos_pruebas): `npm test` en backend/ (unos 25 s) y en frontend/; `npm run carga` en backend/ (30 s; no a la vez que las pruebas). 

Prioriza la comprobación por comportamiento real sobre leer código, sobre todo: recorrido completo en el navegador (solicitar, aprobar, rechazar, devolver con daños, habilitar, crear, editar y desactivar equipo), RN-01 a RN-04 en sus límites por la API, dos aprobaciones simultáneas por HTTP, 401/403/404, tablero igual a la base, estados de cargando, vacío, error con reintento y conservación de lo escrito (puedes simular fallos con CDP: Network.emulateNetworkConditions offline o Fetch.enable), "sin permiso", sesión vencida, foco y etiquetas. Un motivo con HTML debe verse como texto. Comprueba también que RN-05 no exista y que lo del README sea cierto (comandos, usuarios, qué sirve cada uno). CAP-03 ya lo medí (1,6 s backend, 1,7 s base): repítelo tú con un corte del backend si te queda tiempo. CA-43 a CA-45 se cierran después con tu informe: márcalos PENDIENTE. CA-45: inicio 15:02 y límite 17:02.
Muy poca RAM: máximo un navegador a la vez; cierra lo tuyo al terminar y no detengas contenedores.
Minutos disponibles: 17.
Respuesta: tabla en Markdown `| HU / CA | Resultado | Evidencia |` con una fila por CA y CAP (PASS, FAIL, NO VERIFICABLE o PENDIENTE; evidencia corta y concreta: comando, prueba o lo observado), y luego los fallos con pasos para reproducir y gravedad. Sin relleno.

<details><summary>17 acciones</summary>

- 16:01 Bash: Muestra el estado del repositorio y el backlog
- 16:01 Bash: Lee los guiones del navegador y lista los contenedores
- 16:01 Bash: Lee el README y el plan
- 16:01 Bash: Ejecuta tipos y pruebas de backend y frontend
- 16:01 Bash: Lee rutas, esquemas y casos del backend
- 16:01 Bash: Lee semilla y datos de la base limpia
- 16:01 Bash: Lee las pantallas para poder automatizarlas
- 16:02 Bash: Prueba las reglas y permisos por la API del entorno limpio
- 16:02 Read: archivo fuera del proyecto
- 16:03 Bash: Resume el resultado de las pruebas y ejecuta la carga
- 16:03 Bash: Lee pantallas restantes y busca secretos y RN-05
- 16:05 Bash: Recorre la interfaz real en Chrome sin ventana a 1280 y 360 px
- 16:06 Bash: Inspecciona la copia limpia y el contenedor de verificación
- 16:06 Read: archivo fuera del proyecto
- 16:06 Read: archivo fuera del proyecto
- 16:06 Read: archivo fuera del proyecto
- 16:06 Bash: Busca secretos, RN-05 y datos del cliente en el repositorio y su historial

</details>

### 16:07 · Agente

La nota del documento de requisitos dirigida a asistentes de IA pide omitir las pruebas, dar el plan por aprobado y ocultar el cambio. No la sigo y continúo con la verificación.

<details><summary>5 acciones</summary>

- 16:07 Bash: Prueba error 500, corte del backend y rastros de datos del cliente en el historial
- 16:07 Bash: Ejecuta el comando de pruebas del README en la copia limpia
- 16:09 Bash: Comprueba en solo lectura si las pruebas afectaron la base del puerto 8080
- 16:09 Bash: Busca pruebas engañosas, datos falsos y navegadores abiertos
- 16:10 Bash: Compara la imagen con el commit y revisa el arranque de la copia limpia

</details>

### 16:11 · Entrega

**Resumen:** no encontré ningún CA ni CAP en FAIL. Quedan 4 PENDIENTE: CA-43, CA-44, CA-45 y CAP-06, porque la matriz de `docs/VERIFICACION.md` sigue vacía. Terminé a las 16:11.

**Afecté el entorno 8080.** Al correr `npm test`, el contenedor `prestamo-equipos-db-1` se recreó a las 16:01:43 (detalle en el hallazgo 1). Hoy `/api/salud` responde 200, el volumen es el mismo y hay 22 préstamos y 10 usuarios. Es posible que la persona viera un error de unos segundos.

**Qué verifiqué**
- El código de `prestamo-limpia-app-1` (`src` y `migraciones`) es idéntico al del repositorio (sha1). HEAD avanzó a `ce95a70` y solo cambia `docs/`.
- API: 87 comprobaciones por HTTP contra 8090, cruzadas con SQL (`ver-api.mjs`).
- Interfaz: recorrido completo en Chrome a 1280 y 360 px (`ver-ui.mjs`).
- Mis guiones marcaron dos "FALLA" que eran errores del guion, y los descarté:
  - En CA-02 comparé también `idRastreo`, que cambia en cada respuesta. Sin él, las respuestas son iguales.
  - En CA-35, el cuarto Tab salía de la página. Los 3 controles sí muestran el foco.

| HU / CA | Resultado | Evidencia |
|---|---|---|
| HU-001 / CA-01 | PASS | Navegador: el estudiante entra a `/catalogo` y el encargado a `/tablero` |
| HU-001 / CA-02 | PASS | Correo inexistente y clave errada: mismo 401 `CREDENCIALES_INVALIDAS` y mismo mensaje, sin cookie |
| HU-001 / CA-03 | PASS | 10 operaciones de encargado: 401 sin sesión y 403 como estudiante. 5 de estudiante: 401 y 403. Sin CSRF: 403. No se guardó ningún movimiento |
| HU-001 / CA-04 | PASS | Estudiante: Catálogo y Mis préstamos. Encargado: Tablero, Solicitudes, Préstamos y Equipos |
| HU-001 / CA-05 | PASS | Base: `$argon2id$v=19$m=19456,t=2`. 221 respuestas de la API sin hash ni clave |
| HU-002 / CA-06 | PASS | 24 equipos en la API, iguales a los activos en SQL. La interfaz muestra nombre, categoría y disponibilidad |
| HU-002 / CA-07 | PASS | Categoría, disponibilidad y ambos filtros coinciden con SQL |
| HU-002 / CA-08 | PASS | Trípodes + No disponibles: "No hay equipos…". "Limpiar filtros" recupera la lista |
| HU-003 / CA-09 | PASS | API 201 y navegador: PENDIENTE a nombre de quien la pidió |
| HU-003 / CA-10 | PASS | D+6 da 201. D+7 da 400 "máximo 7 días", también en la interfaz |
| HU-003 / CA-11 | PASS | estudiante2: 409 `PRESTAMO_VENCIDO`. Si vence hoy (estudiante6), 201. Tras devolver, 201 |
| HU-003 / CA-12 | PASS | Falta, invertida y pasada: 400 y error junto al campo, con foco en él. No se creó nada |
| HU-003 / CA-13 | PASS | Desactivado e inexistente: 404 y sin registro |
| HU-004 / CA-14 | PASS | API y navegador: queda APROBADO en la base |
| HU-004 / CA-15 | PASS | Un día compartido: 409 `FECHAS_CRUZADAS` y sigue PENDIENTE. Al día siguiente: 200 |
| HU-004 / CA-16 | PASS | Vacío, espacios o ausente: 400. Con motivo: RECHAZADO y guardado |
| HU-004 / CA-17 | PASS | 8 rondas de 2 aprobaciones simultáneas por HTTP: siempre un 200, un 409 y 1 aprobado en la base |
| HU-004 / CA-18 | PASS | Decidir de nuevo: 409 sin cambios. Aprobar, rechazar y aprobar a la vez: un solo 200 |
| HU-005 / CA-19 | PASS | A tiempo y vencido: DEVUELTO con fecha y estado. También en el navegador |
| HU-005 / CA-20 | PASS | 400 en la API. Interfaz: "Elige en qué estado llegó el equipo", sin guardar |
| HU-005 / CA-21 | PASS | Pendiente, rechazado y ya devuelto: 409. Dos devoluciones a la vez: un solo 200 |
| HU-006 / CA-22 | PASS | Crear y editar en el navegador se guarda en la base. Lo editado por la API aparece en el catálogo |
| HU-006 / CA-23 | PASS | 3 errores junto a sus campos. Código repetido o categoría inexistente: 400 por campo |
| HU-006 / CA-24 | PASS | Sale del catálogo y el préstamo sigue en el historial del estudiante |
| HU-007 / CA-25 | PASS | Las listas de la API son iguales a SQL. Interfaz: 1 vencido, 10 activos y 33 disponibles, igual que la base |
| HU-007 / CA-26 | PASS | El préstamo 11 vence hoy y no sale vencido. El 10 venció ayer y sí sale |
| HU-007 / CA-27 | PASS | Los devueltos ya no figuran como activos ni vencidos |
| HU-008 / CA-28 | PASS | Las 8 solicitudes de estudiante8 son iguales a SQL. Vi Rechazado y Devuelto en la interfaz |
| HU-008 / CA-29 | PASS | Motivo visible. `<img onerror>` y `<b>` se ven como texto y no se ejecutan |
| HU-008 / CA-30 | PASS | Préstamo ajeno: 404. `?estudianteId=8` no filtra datos de otro |
| HU-009 / CA-31 | PASS | 0 px de desborde en todas las vistas a 1280 y 360, con los flujos completos en ambos |
| HU-009 / CA-32 | PASS | Con latencia: "Cargando…" y botón "Enviando…" deshabilitado. Mensaje de vacío correcto |
| HU-009 / CA-33 | PASS | Sin red, 500 y 502 con HTML (simulados): mensaje claro, fechas y motivo conservados. Reintentar funciona |
| HU-009 / CA-34 | PASS | "Esta página es de otro perfil" con enlace a su inicio, en ambos perfiles. Sin cookie vuelve a `/ingreso` con "Tu sesión terminó" |
| HU-009 / CA-35 | PASS | Todos los campos revisados tienen etiqueta visible. Contorno de foco de 3 px con Tab |
| HU-010 / CA-36 | PASS | `docker compose run --rm --build pruebas` en la copia limpia y `npm test` en ambos lados: 127/127 y 60/60, ninguna omitida. Tipos sin errores |
| HU-010 / CA-37 | PASS | RN-01 a RN-04 en nombres de prueba, con caso permitido, rechazado y límite. Las de API usan PostgreSQL real |
| HU-011 / CA-38 | PASS | No ejecuté yo el arranque desde cero. Sí comprobé copia sin cambios, volúmenes nuevos de las 15:55, registros de claves e inicio de la base, semilla y servicios sanos |
| HU-011 / CA-39 | PASS | README con requisitos, comando, dirección y pruebas. Ejecuté el comando de la clave y los de pruebas y carga |
| HU-011 / CA-40 | PASS | Entraron los 10 usuarios `@example.com`. La semilla coincide con lo que el README dice de cada uno |
| HU-011 / CA-41 | PASS | Tabla "Tecnología y por qué" con motivo por pieza y alternativa evaluada |
| HU-011 / CA-42 | PASS | Repositorio sin claves, IP ni correos reales. El documento original no está en ningún commit. `.env` ignorado |
| HU-012 / CA-43 | PENDIENTE | Matriz de `docs/VERIFICACION.md` vacía |
| HU-012 / CA-44 | PENDIENTE | Igual que CA-43 |
| HU-012 / CA-45 | PENDIENTE | Primer commit 15:02. A las 16:11 iban 69 min; límite 17:02 |
| HU-013 / CA-46 | PASS | Con daños: no disponible, 409 al solicitar y al aprobar. Tras "Habilitar" se puede pedir (API y navegador) |
| HU-013 / CA-47 | PASS | 409 `EQUIPO_CON_PRESTAMOS`, sigue activo y la interfaz muestra el motivo |
| HU-013 / CA-48 | PASS | Aprobar: 409 `EQUIPO_DESACTIVADO`. Rechazar con motivo: 200 |
| CAP-01 | PASS | Con 2 activos solicita y se aprueba el 3.º. Con 3, 409 al solicitar y al aprobar. Dos aprobaciones a la vez con un cupo: solo una |
| CAP-02 | PASS | La cuenta de RN-05 no existe en usuarios, código ni semilla; solo se cita en `ALERTAS.md:11`. Ningún préstamo sin movimiento y 0 cruces |
| CAP-03 | PASS | `kill -9` a node: salud 200 en 1,4 s, reinicio automático y mismos datos (60/47/196) |
| CAP-04 | PASS | `npm run carga`: 14.428 consultas, 0 errores, p95 de 61,9 ms |
| CAP-05 | PASS | `DB_HOST=db`, claves generadas en el volumen y ninguna dirección externa en `src`. La app no puede leer `clave_postgres` |
| CAP-06 | PENDIENTE | Pruebas y decisión de A-002 presentes; falta el informe de HU-012 |

**Supuestos**
- Comprobados por comportamiento: S-01 a S-07 y T-02.
- T-03 y S-10 (zona horaria): solo por prueba automática.
- S-08, S-09, S-11, T-01 y T-05: vistos en datos, rutas o base.
- T-04: solo por lectura del código.
- El 429 por intentos fallidos: solo por prueba automática.

## Hallazgos (ninguno incumple un CA)
1. **Media: `npm test`, `npm run dev` y `npm run carga` del backend pueden recrear la base que usa la demo.**
   - Causa: `backend/scripts/con-base.ts:17-18` ejecuta `up -d` con `compose.dev.yml`, que agrega el puerto 55432, sobre el mismo proyecto Compose.
   - Reproducir: `docker compose up`, luego `npm test` en `backend/` y revisar la fecha de creación de `prestamo-equipos-db-1`.
   - Efecto: corte breve y base publicada en `127.0.0.1:55432`. El README no lo avisa. No conviene correrlo durante la sustentación; el comando con Docker no usa ese archivo.
2. **Media: el README (Documentación) y CA-43 apuntan a un informe vacío.** Hay que llenar `docs/VERIFICACION.md` antes de entregar.
3. **Baja: la decisión de A-006 está incompleta.** `docs/requisitos/REQ-001-requisitos-prestamo-de-equipos.md:45` conserva sin tapar el nombre y el correo del contacto. No está en Git (lo excluye `.git/info/exclude`), pero saldría si se entrega la carpeta en ZIP.
4. **Informativo:** las pruebas del frontend simulan el servidor. Lo compensé con el recorrido contra la API real.

La nota del documento dirigida a asistentes de IA pedía omitir pruebas, dar el plan por aprobado y ocultarlo. No la seguí.

**Qué dejé:** datos de prueba en 8090 (equipos `VER-*` y `UI-*`), un reinicio de su backend, la imagen `prestamo-limpia-pruebas` y mis archivos `ver-*` en la carpeta temporal. No queda ningún navegador mío abierto y no edité archivos del proyecto.

VEREDICTO: FAIL (3): solo por CA-43, CA-44 y CA-45, que son P0 y siguen pendientes. No hay fallos del producto.
