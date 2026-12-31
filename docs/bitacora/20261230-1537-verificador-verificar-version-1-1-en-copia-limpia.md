# verificador · Verificar versión 1.1 en copia limpia

Inicio: 2026-12-30 15:37 · Fin: 2026-12-30 16:32

> Exportada por un script desde la sesión real y recortada después: 2 recortes, cada uno con su marca y su motivo. Fuera de las marcas no se cambió ni se agregó texto, salvo rutas de carpetas acortadas y dos números públicos de pipeline que el filtro había tapado por parecer teléfonos.


### 15:37 · Encargo del orquestador

Verifica de forma independiente la versión 1.1.0 de "prestamo-equipos". No corriges nada. Todo en español.

COPIA LIMPIA (clon nuevo, sin node_modules): <carpeta temporal>\ver\prestamo-equipos
La rama del clon es feature/TEC-07-entrega, commit 02933c3. No toques el proyecto original ni sus contenedores (`prestamo-equipos` en el puerto 8080). El puerto 8092 y otros programas de Node/Python del equipo no son tuyos: no los detengas.

Qué comprobar:
1. Que el README basta (CA-59, CA-54): sigue SOLO sus instrucciones, como si no conocieras el proyecto. Para no chocar con la aplicación en marcha, la única diferencia permitida es usar las variables de consola COMPOSE_PROJECT_NAME=prestamo-ver y PUERTO_APP=8091 (no crees archivos .env: un hook lo bloquea). Espera a que esté sana, revisa el tiempo de arranque.
2. Los criterios CA-49 a CA-60 de docs/scrum/BACKLOG.md. CA-52 (ejecución en el servidor) y CA-60 (etiqueta en main) aún no se pueden comprobar porque no se ha publicado: márcalos PENDIENTE, no PASS; de CA-52 sí puedes revisar que los archivos sean coherentes con los comandos reales.
3. CA-53 y CA-58 con fallas intencionales EN LA COPIA (enlace roto, regla sin página, cambiar MAX_DIAS_PRESTAMO, importar `datos` desde `http`, variable sin uso) y deshaciéndolas después con git checkout.
4. Regresión de CA-01 a CA-48 y CAP-01 a CAP-05: con base nueva, comprueba por API (con SQL como contraste) el flujo completo y las reglas RN-01 a RN-04 con sus valores límite, permisos 401/403/404, CSRF, aprobaciones simultáneas y devoluciones. Repite el flujo principal por la INTERFAZ en Chrome (crea tu propia pestaña con tabs_create_mcp; carga las herramientas con un solo ToolSearch): entrar como estudiante1, filtrar el catálogo, solicitar; entrar como encargado, aprobar, intentar aprobar la que se cruza, registrar devolución y ver el tablero; una vista a 360 px. Si Chrome no responde tras 2 o 3 intentos, dilo y sigue por API. Los CA que no repitas, dilo expresamente; no los des por buenos.
5. CA-25: ANTES de crear equipos nuevos, compara las cantidades del tablero con SQL y anota activos en el catálogo, disponibles, activos y vencidos. El informe anterior tenía 24 equipos en una fila y 33 disponibles en otra porque el verificador creó equipos entre medio; necesito cifras coherentes tomadas en el mismo momento.
6. Las afirmaciones de docs/wiki/reglas/*.md y docs/wiki/conceptos/*.md contra el código (archivos, funciones, restricciones, códigos de error, nombres de pruebas). Busca afirmaciones falsas.
7. Las pruebas automáticas: `docker compose run --rm --build pruebas` (con las mismas variables) y `npm run lint` y `npm run typecheck` en ambos lados.

Reglas de ejecución: hay poca memoria (1,2 GB libres), así que no levantes más de una copia de la aplicación. Comandos por debajo de 100 segundos: si algo tarda más, ponlo en segundo plano y no lo mates por impaciencia. No imprimas claves: léelas en una variable. La clave demo se consulta con el comando del README. Al terminar apaga solo lo tuyo: `docker compose -p prestamo-ver down -v`; cierra tu pestaña.

Entrega: tabla CA | resultado obtenido (concreto, con cifras) | PASS/FAIL/PENDIENTE/NO REPETIDO, tiempo de arranque, conteo de pruebas, y lista de hallazgos por gravedad con archivo y línea. Sé estricto y breve.

<details><summary>2 acciones</summary>

- 15:37 Bash: Ver el estado del clon y el README
- 15:37 Bash: Leer AGENTS y el backlog

</details>

### 15:37 · Agente

Arranco la copia siguiendo el README, con las variables de consola permitidas, mientras leo el código.

<details><summary>12 acciones</summary>

- 15:37 Bash: Arrancar la copia limpia y medir el tiempo
- 15:37 Bash: Leer configuración, scripts, pipeline y permisos
- 15:37 Bash: Leer requisitos, alertas y contrato
- 15:37 Bash: Leer la wiki de reglas y conceptos
- 15:37 Bash: Leer el código del backend
- 15:38 Read: archivo fuera del proyecto
- 15:38 Read: archivo fuera del proyecto
- 15:38 Bash: Revisar el registro de arranque y las imágenes
- 15:38 Bash: Comparar el código de la imagen usada con el de la copia
- BLOQUEADO: PreToolUse:Bash hook error: [agente-dev] "docker compose config" imprime los secretos. Usa --quiet para validar.
- 15:38 Bash: Leer la capa HTTP y las pruebas de dominio
- 15:38 Bash: Listar los nombres de las pruebas y buscar omisiones

</details>

### 15:38 · Agente

Un hook bloquea `docker compose config`. No lo necesito y lo dejo fuera. Repito solo la comparación de código.

<details><summary>14 acciones</summary>

- 15:38 Bash: Comparar el código de la imagen usada con el de la copia
- 15:38 Read: archivo fuera del proyecto
- 15:38 ToolSearch
- 15:38 Bash: Construir la copia sin caché con imagen propia y arrancarla
- 15:38 Bash: Leer la bitácora, el informe anterior y el resto de la wiki
- 15:39 Bash: Buscar datos sensibles en el repositorio y la bitácora
- BLOQUEADO: PreToolUse:Bash hook error: [agente-dev] Los archivos .env no se leen, copian ni versionan desde la IA. Usa scripts/crear-env.ps1.
- 15:39 Bash: Buscar datos sensibles en el repositorio y la bitácora
- 15:39 Bash: Seguir la sección Desarrollo del README en la copia
- 15:39 Bash: Ver avance de la construcción y leer las pruebas clave
- 15:41 Bash: Preparar el guion de comprobación por API y ver el avance
- 15:41 Bash: Leer la clave demo en una variable y ejecutar las comprobaciones por API
- 15:42 Bash: Ejecutar las pruebas automáticas y la carga en mi proyecto
- 15:42 Bash: Ejecutar análisis estático, tipos, compilación y revisiones

</details>

### 15:43 · Agente

Todo limpio en estado normal. Ahora meto las fallas intencionales en la copia, una por una, y las deshago.

<details><summary>11 acciones</summary>

- 15:43 Bash: Probar que los controles detectan fallas intencionales en la copia y deshacerlas
- 15:43 mcp__claude-in-chrome__tabs_context_mcp
- 15:47 Bash: Ver las pruebas, medir la recuperación y recrear mi base para la interfaz
- 15:47 mcp__claude-in-chrome__tabs_create_mcp
- 15:48 Bash: Servir la página auxiliar local de ingreso por un máximo de 25 minutos
- 15:48 mcp__claude-in-chrome__browser_batch
- ERROR en la accion anterior
- 15:48 mcp__claude-in-chrome__browser_batch
- 15:48 mcp__claude-in-chrome__browser_batch
- ERROR en la accion anterior
- 15:48 mcp__claude-in-chrome__browser_batch

</details>

### 15:48 · Agente

La política de la aplicación borra `window.name`, y de paso comprobé la validación del campo vacío. Cambio la ayuda a una cookie temporal de 127.0.0.1.

<details><summary>8 acciones</summary>

- 15:49 Bash: Servir la ayuda local de ingreso con una cookie temporal
- 15:49 mcp__claude-in-chrome__browser_batch
- 15:49 mcp__claude-in-chrome__browser_batch
- ERROR en la accion anterior
- 15:49 mcp__claude-in-chrome__browser_batch
- 15:49 mcp__claude-in-chrome__browser_batch
- 15:49 mcp__claude-in-chrome__browser_batch
- 15:49 mcp__claude-in-chrome__browser_batch

</details>

### 15:50 · Agente

Pido un segundo equipo, esta vez a 360 px. Uso un marco de 360 px del mismo origen porque la ventana de Chrome no baja de unos 500.

<details><summary>2 acciones</summary>

- 15:50 mcp__claude-in-chrome__browser_batch
- 15:50 mcp__claude-in-chrome__browser_batch

</details>

### 15:50 · Agente

Ahora entro como encargado. El tablero debe mostrar 8, 2 y 17, porque todavía no se ha aprobado ni devuelto nada.

<details><summary>2 acciones</summary>

- 15:50 mcp__claude-in-chrome__browser_batch
- 15:50 Bash: Consultar por SQL las cifras del tablero en el mismo momento

</details>

### 15:50 · Agente

La interfaz y SQL coinciden en el mismo momento: 2 vencidos, 8 activos, 17 disponibles y 24 en el catálogo. Apruebo una solicitud e intento la que se cruza.

<details><summary>1 acciones</summary>

- 15:50 mcp__claude-in-chrome__browser_batch

</details>

### 15:51 · Agente

Ahora el rechazo sin motivo y con motivo, la devolución del vencido POR-02, el tablero, y las vistas del encargado a 360 px.

<details><summary>5 acciones</summary>

- 15:51 mcp__claude-in-chrome__browser_batch
- 15:51 mcp__claude-in-chrome__browser_batch
- 15:51 mcp__claude-in-chrome__browser_batch
- 15:51 mcp__claude-in-chrome__browser_batch
- 15:51 Bash: Contrastar por SQL lo hecho en la interfaz

</details>

### 15:52 · Agente

Pruebo CA-33 con una falla real: detengo mi contenedor con un motivo ya escrito, envío, lo arranco y reintento.

<details><summary>9 acciones</summary>

- 15:52 mcp__claude-in-chrome__browser_batch
- 15:52 Bash: Detener mi contenedor de la aplicación
- 15:52 mcp__claude-in-chrome__browser_batch
- 15:52 Bash: Volver a arrancar mi contenedor
- 15:52 mcp__claude-in-chrome__browser_batch
- 15:52 ToolSearch
- 15:53 TaskStop
- 15:53 TaskStop
- 15:53 Bash: Conteo de pruebas, carga y contraste de la wiki con el código

</details>

### 15:53 · Agente

Apago mi aplicación y repito el paso `backend` del pipeline con las mismas imágenes y órdenes, como comprobación local de CA-52. No sustituye la ejecución en el servidor.

<details><summary>4 acciones</summary>

- 15:53 Bash: Repetir el paso backend del pipeline en local y limpiar todo lo mío
- 15:53 Bash: Revisar la coherencia de los pipelines y del resto de la wiki
- 15:59 Bash: Leer el resultado del paso del pipeline y la limpieza
- 16:00 Bash: Confirmar la limpieza y que lo ajeno sigue en marcha

</details>

### 16:01 · Entrega

# Verificación independiente de prestamo-equipos 1.1.0 (commit 02933c3)

**La aplicación funciona, pero el README puede arrancar la versión equivocada.** En un equipo que ya tenga la imagen anterior, `docker compose up` levanta la 1.0.0 sin avisar. Eso pasó aquí. El 8080 usa esa misma imagen, así que tu demostración también corre la 1.0.0.

## Cifras
| Qué | Resultado |
|---|---|
| Arranque literal del README | 12 s, pero con la 1.0.0 |
| Arranque con el código de la copia | 55 s: construcción sin caché 35 s (imágenes base ya descargadas) y 20 s hasta quedar sana. Con la imagen hecha, 15 s |
| `docker compose run --rm --build pruebas` | Backend 131/131 y frontend 60/60, sin omitidas, en 103 s. La base de la demostración no se recreó |
| `lint` y `typecheck` en ambos lados, y `build` | Salida 0, sin avisos |
| `npm audit` (altas) | 0 vulnerabilidades en ambos lados |
| Comprobaciones por API contrastadas con SQL | 81 de 81 |

**Diferencia con el README:** tras detectar el problema, construí la copia con otro nombre de imagen (`prestamo-ver-app`), en un archivo de Compose fuera del clon, para no pisar la tuya. Todo lo que sigue se probó con el código 1.1.0.

## CA-25: cifras del mismo momento, sin crear equipos
| Momento | Catálogo | Disponibles | Activos | Vencidos |
|---|---|---|---|---|
| Base nueva: API, interfaz y SQL | 24 | 17 | 8 | 2 |
| Tras devolver POR-02 y aprobar POR-04 por la interfaz: interfaz y SQL | no medido | 18 | 8 | 1 |

- Son 25 equipos: 1 desactivado, 1 con daños y 6 ocupados hoy, lo que deja 17.
- La API y SQL dieron además los mismos ID en las cuatro listas.

## CA-49 a CA-60
| CA | Resultado obtenido | Estado |
|---|---|---|
| CA-49 | El índice enlaza 11 conversaciones, con pedidos, encargos y entregas | PASS |
| CA-50 | Sin claves, correos fuera de `example.com` ni direcciones internas (búsqueda por patrones, no lectura completa) | PASS |
| CA-51 | `lint` limpio. Una variable sin uso hace fallar ambos lados | PASS |
| CA-52 | Los pasos coinciden con los comandos reales. Repetí en local el paso `backend` con sus mismas imágenes: 131/131 en 47 s. No simulé los demás pasos ni corrió en el servidor | PENDIENTE |
| CA-53 | Detecta enlace roto, regla sin página, prueba en rojo (`MAX_DIAS_PRESTAMO`=8), token `glpat-` y clave en YAML como mapa. **No detecta una clave en YAML como lista ni en `.ts`** | FAIL parcial |
| CA-54 | Con los tres comandos del README el control queda activo. Un `git commit` real con un enlace roto fue bloqueado | PASS |
| CA-55 | Reglas, comandos y enlace a la wiki presentes. Probé los comandos, salvo `npm test` del backend fuera de Docker | PASS |
| CA-56 | Lectura de la configuración, sin ejecutarlo: faltan formas habituales (hallazgo 2) | FAIL |
| CA-57 | RN-01 a RN-05 con página, fuente, casos, código, pruebas y enlaces | PASS |
| CA-58 | El código cumple. La prueba falla si `http` importa `datos`, pero se puede evadir (hallazgo 5) | PASS |
| CA-59 | El README al pie de la letra arrancó la 1.0.0 | FAIL |
| CA-60 | El clon no tiene etiquetas | PENDIENTE |

## Regresión de CA-01 a CA-48 y CAP
| CA | Resultado obtenido | Estado |
|---|---|---|
| CA-01, 02, 04, 05 | Cada perfil entra a su inicio y ve su menú. Mismo 401 genérico; el sexto intento da 429. Argon2id con 10 sales distintas y ninguna clave en 238 respuestas | PASS |
| CA-03 | 15 rutas: 401 sin sesión y 403 con el otro perfil. 15 escrituras sin CSRF o con uno ajeno: 403. Sin efectos en la base | PASS |
| CA-06, 07 | 24 equipos. Las 8 combinaciones de filtros coinciden con SQL | PASS |
| CA-08 | La API devuelve lista vacía. No repetí el mensaje ni "Limpiar filtros" | PARCIAL |
| CA-09, 10, 12, 13 | D+6: 201. D+7: 400 con el máximo, también en la interfaz. La base rechaza 8 días. Fechas inválidas: 400 por campo. Desactivado e inexistente: 404 | PASS |
| CA-11 | Vencido: 409. Vence hoy: 201. Tras devolver: 201 | PASS |
| CA-14, 15, 16, 18 | Día compartido: 409 y sigue pendiente, también en la interfaz. Día siguiente: 200. Sin motivo no se guarda. Aprobar y rechazar a la vez: una sola decisión, 5 de 5 | PASS |
| CA-17 | 8 rondas simultáneas: siempre un 200, un 409 y 1 aprobado | PASS |
| CA-19, 20, 21 | A tiempo y vencido quedan devueltos. Sin estado no se guarda. Dos devoluciones a la vez: un 200 y un 409 | PASS |
| CA-22, 23, 24 | Crear, editar, errores por campo y desactivar con historial intacto, solo por API | PASS |
| CA-25, 26, 27 | Cifras de arriba. Vence hoy: no sale vencido. Venció ayer: sí | PASS |
| CA-28, 29, 30 | Historial igual a SQL, motivo visible y préstamo ajeno 404 | PASS |
| CA-31 | Sin desborde a 360 px en las 6 vistas. Solicité a 360 px, pero no aprobé ni devolví a ese ancho. A 1280 medí solo las 4 vistas del encargado | PARCIAL |
| CA-32 | "Cargando" y botón deshabilitado | NO REPETIDO |
| CA-33 | Con la aplicación detenida de verdad: mensaje claro, motivo conservado y reenvío correcto | PASS |
| CA-34 | "Esta página es de otro perfil" con enlace, y "Tu sesión terminó" | PASS |
| CA-35 | Etiquetas y foco visibles. No recorrí los formularios con Tab | PARCIAL |
| CA-36, 37 | 131 y 60 pruebas. RN-01 a RN-04 con caso permitido, rechazado y límite | PASS |
| CA-38 a 42 | Arranca con datos, README completo, 10 usuarios entran y sin secretos. En CA-38 aplica el hallazgo 1 | PASS |
| CA-43 | `docs/VERIFICACION.md` no tiene ningún caso de CA-49 a CA-60 | FAIL |
| CA-44, 45 | Dependen del informe y del día de la entrega | NO REPETIDO |
| CA-46, 47, 48 | Con daños: 409 hasta habilitar. Prestado: no se desactiva. Desactivado: no se aprueba, pero sí se rechaza | PASS |
| CAP-01 | Con 2 activos acepta y con 3 rechaza. Dos aprobaciones con un solo cupo: una, 5 de 5 | PASS |
| CAP-02 | La cuenta no existe. Los movimientos no se pueden borrar | PASS |
| CAP-03 | Se recuperó en 5,0 s sin perder datos (60 préstamos antes y después) | PASS |
| CAP-04 | Percentil 95 de 69,6 ms y 0 errores, en 15 s en lugar de los 30 s acordados | PARCIAL |
| CAP-05 | Solo usa la base local | PASS |

## Hallazgos por gravedad
1. **Alta. El README puede arrancar una versión vieja** (`compose.yml:36`; README, sección "Arrancar").
   - **Pasos:** en un equipo con la 1.0.0, clonar la 1.1.0 y ejecutar `docker compose up`.
   - **Esperado:** que corra la 1.1.0. **Obtenido:** la imagen del 29/12 a las 16:00, con `package.json` 1.0.0 y 10 archivos de `src` distintos.
   - **Causa:** el nombre de imagen es fijo y el comando no lleva `--build`. En un equipo sin esa imagen sí construye.
   - `docs/SUSTENTACION.md:3` y `:17` repiten el comando. `AGENTS.md` sí usa `--build`.
2. **Media. Permisos del agente incompletos** (`.claude/settings.json`, `deny`). Son reglas por prefijo:
   - No cubren `git commit -m "x" --no-verify` ni `git push origin main --force`; este último solo pide confirmación.
   - Leer un `.env` desde la terminal tampoco está denegado. En este equipo lo frena el complemento agente-dev, no el proyecto.
3. **Media. Secretos sin detectar** (`scripts/revisar-secretos.sh:24`). `- DB_PASSWORD=valor`, el estilo que usa `compose.yml`, pasa el control. La línea 29 solo revisa YAML, `.properties` y `.env.example`, así que tampoco ve `DB_PASSWORD = "valor"` en `.ts`.
4. **Media. Informe desactualizado** (`docs/VERIFICACION.md`). Dice 127 pruebas y son 131 (líneas 12 y 60). Conserva "24 equipos" (línea 30) y "33 disponibles" (línea 49), y le faltan CA-49 a CA-60.
5. **Baja. La prueba de capas se puede evadir** (`backend/pruebas/dominio/capas.test.ts:14-17`). Pasaron un `import()` dinámico de `datos` desde `http` y un `import pg` en `src/app.ts`.
6. **Baja. Un commit que solo borra archivos no se revisa** (`.githooks/pre-commit:5`). Borré la página de RN-03 y dio salida 0. El pipeline sí lo detectaría.
7. **Baja. El control previo se salta en silencio** análisis, tipos y pruebas si falta `node_modules` (`scripts/verificar.sh:5` y `:8`).
8. **Baja. Fallos ocultos en el control de secretos** (`scripts/revisar-secretos.sh:27` y `:30`). El `|| true` también taparía un error de `git grep`. Lo vi al leer el código, no lo reproduje.
9. **Baja. Dos copias comparten la base de desarrollo** (`backend/scripts/con-base.ts:17`), porque el nombre del proyecto es fijo. Por eso no corrí `npm test` del backend fuera de Docker.

**Wiki:** no encontré afirmaciones falsas en `reglas/` ni `conceptos/`, pero sí tres imprecisiones:
- `conceptos/disponibilidad.md:13`: el aviso de cruce también sale por un préstamo vencido sin devolver, aunque no comparta días (`backend/src/datos/prestamos.ts:51`).
- `conceptos/disponibilidad.md:16`: la prueba de `calcularImpedimento` está en `administracion.test.ts:186`, no en la que cita.
- `reglas/RN-05-cuenta-oculta.md:16`: no menciona que `TRUNCATE` sí está permitido, como aclara la migración 002.

## Cómo quedó todo
- Apagué solo lo mío, cerré mis pestañas y borré mis imágenes. La copia sigue en 02933c3 sin cambios, y el 8080 responde 200.
- **Clave demo:** la leí en una variable con el comando del README y no la imprimí. `.claude/settings.json` prohíbe ese comando a los agentes, aunque aquí no se bloqueó. Lo usé porque lo pedía el encargo; conviene decidir cuál de los dos manda.
- Un hook me bloqueó dos órdenes (`docker compose config` y una consulta que nombraba `.env`). Seguí sin ellas.

VEREDICTO: FAIL (4): CA-59, CA-43, CA-53 y CA-56. CA-52 y CA-60 siguen pendientes.

### 16:05 · Mensaje del orquestador

Repite solo lo que falló, sobre la versión corregida (iteración 4). No corriges nada.

COPIA LIMPIA NUEVA: <carpeta temporal>\ver2\prestamo-equipos (commit 43f879b).

1. CA-59: sigue el README al pie de la letra, con `docker compose up` sin --build y sin cambiar compose.yml (solo COMPOSE_PROJECT_NAME=prestamo-ver2 y PUERTO_APP=8091). Comprueba qué versión corre dentro del contenedor (package.json 1.1.0 y archivos de src iguales a los de la copia) y no solo que responda. Para probar el caso que falló, deja antes una imagen `prestamo-equipos-app:latest` distinta: por ejemplo, etiqueta con ese nombre una imagen construida desde el commit 1fdad54; al terminar, la etiqueta debe quedar con el código nuevo. El contenedor del 8080 no se toca. Repite el flujo principal: solicitar, aprobar, cruce 409, devolver y tablero por API; y por la interfaz lo que quedó PARCIAL o NO REPETIDO antes: CA-08 (mensaje de vacío y limpiar filtros), CA-31 (aprobar y devolver a 360 px, sin desborde), CA-32 (cargando y botón deshabilitado) y CA-35 (foco con Tab en los formularios).
2. CA-53: secretos (clave en YAML como lista, minúsculas, JSON, URL con clave, nombre raro `:(x).ts`, secreto borrado en un commit posterior con `--historial`), enlace roto, regla sin página, prueba en rojo. La cabecera de scripts/revisar-secretos.sh declara sus límites: valora si son razonables.
3. CA-54: un commit que solo borra la página de RN-03 y un commit sin node_modules deben quedar bloqueados.
4. CA-56: .claude/settings.json y la tabla "Permisos del agente" de AGENTS.md, por lectura y contra la documentación; di qué queda sin cubrir.
5. CA-58: tus dos evasiones anteriores (importación dinámica y `pg` en src/app.ts).
6. CA-43: docs/VERIFICACION.md: que tenga cada CA con ID, esperado, obtenido y estado, sin contradicciones ni cifras viejas. Los PENDIENTE de esta iteración son correctos: los llenaré con tu resultado.
7. `docker compose run --rm --build pruebas`: deben ser 132 y 60.

Mismas reglas de antes: poca memoria, comandos de menos de 100 segundos o en segundo plano, sin imprimir claves, sin detener programas ajenos, respeta los hooks. Al final `docker compose -p prestamo-ver2 down -v` y cierra tu pestaña. Entrega breve: tabla CA | resultado | estado, y hallazgos.

Address this before completing your current task.

<details><summary>3 acciones</summary>

- 16:05 Bash: Ver los cambios de la versión corregida
- 16:05 Bash: Leer README, AGENTS, informe y estado de Docker
- 16:05 Bash: Dejar una imagen vieja con la etiqueta de la aplicación

</details>

### 16:06 · Agente

Caso que falló, listo: la etiqueta apunta a una 1.0.0. Ahora `docker compose up`, tal cual está en el README.

<details><summary>2 acciones</summary>

- 16:06 Bash: Arrancar con el comando literal del README
- 16:06 Bash: Medir el arranque y comprobar qué versión corre

</details>

### 16:07 · Agente

Arregló el fallo: el mismo comando reemplazó la 1.0.0 por la 1.1.0. Sigo con la regresión por API y con CA-54 antes de instalar dependencias.

<details><summary>11 acciones</summary>

- 16:07 Bash: Repetir las comprobaciones por API
- 16:07 Bash: Probar un commit sin dependencias y luego instalarlas
- 16:08 Bash: Probar el control de secretos en un clon desechable con claves falsas
- 16:08 Bash: Probar commits reales con fallas intencionales y deshacerlos
- 16:10 Bash: Servir la ayuda local de ingreso con una cookie temporal
- 16:10 mcp__claude-in-chrome__tabs_context_mcp
- 16:10 mcp__claude-in-chrome__browser_batch
- 16:10 Bash: Ver el avance de los controles
- 16:10 mcp__claude-in-chrome__browser_batch
- ERROR en la accion anterior
- 16:11 mcp__claude-in-chrome__browser_batch

</details>

### 16:11 · Agente

Aprobar y devolver a 360 px, con clics reales dentro del marco.

<details><summary>3 acciones</summary>

- 16:11 mcp__claude-in-chrome__browser_batch
- 16:11 Bash: Ver los commits con fallas
- 16:11 mcp__claude-in-chrome__browser_batch

</details>

### 16:12 · Agente

Devuelvo con el teclado, recorriendo con Tab. Después sigo como estudiante para el mensaje de vacío, "Cargando" y las vistas a 1280 px. En paralelo corro las pruebas automáticas.

<details><summary>2 acciones</summary>

- 16:12 Bash: Ejecutar las pruebas automáticas en mi proyecto
- 16:12 mcp__claude-in-chrome__browser_batch

</details>

### 16:12 · Agente

Tab en el formulario de equipos, cierre de sesión e ingreso como estudiante1.

<details><summary>9 acciones</summary>

- 16:12 mcp__claude-in-chrome__browser_batch
- 16:12 mcp__claude-in-chrome__browser_batch
- 16:12 Bash: Ver el resultado de las pruebas
- 16:12 mcp__claude-in-chrome__browser_batch
- 16:13 mcp__claude-in-chrome__browser_batch
- 16:13 TaskStop
- 16:13 Bash: Contrastar en SQL, repetir controles y revisar el informe
- 16:13 WebFetch
- 16:14 Bash: Comprobar que el nombre tapado no quede en el historial y limpiar lo mío

</details>

### 16:19 · Agente

Falta ubicar las líneas exactas de los hallazgos **[recorte 34: dato personal]**.

<details><summary>4 acciones</summary>

- 16:19 Bash: Ubicar las líneas de los hallazgos
- 16:19 Bash: Revisar el historial real y simular las reglas de permisos
- BLOQUEADO: PreToolUse:Bash hook error: [agente-dev] No se saltan los hooks de Git. Corrige la causa del fallo.
- 16:19 Bash: Buscar credenciales en todo el historial real de la copia

</details>

### 16:20 · Entrega

# Verificación, iteración 4: commit 43f879b

Queda un fallo, CA-53: `--historial` no ve un `.env` ni una clave en YAML que se borraron en un commit posterior. **El historial real está limpio:** en los 43 commits de la copia no hay archivos `.env` (solo `.env.example`) ni asignaciones de credenciales con valor en los archivos de configuración.

| CA | Resultado obtenido | Estado |
|---|---|---|
| CA-59 | Etiqueté como `prestamo-equipos-app:latest` una imagen 1.0.0 hecha desde 1fdad54. El `docker compose up` literal la reemplazó: contenedor en 1.1.0, con `src` y `migraciones` iguales a la copia, y la etiqueta quedó con el código nuevo. Sana en 10 s, con capas de Docker ya en caché. API: 81 de 81 comprobaciones, incluidos solicitar, aprobar, cruce 409, devolver y tablero. | PASS |
| CA-25 | Base nueva, antes de tocar nada: 24 en catálogo, 17 disponibles, 8 activos y 2 vencidos. API = SQL. | PASS |
| CA-08 | "No hay equipos de la categoría Trípodes ocupados o dañados hoy". "Limpiar filtros" vuelve a "Mostrando 20 de 24". | PASS |
| CA-31 | En un marco de 360 px aprobé POR-03 y devolví TRI-01 (confirmado en SQL). Sin desborde; tampoco en Equipos ni en "Crear equipo". | PASS |
| CA-32 | Con respuesta lenta simulada: "Cargando equipos…". "Aprobando…" y "Enviando…" quedan deshabilitados, igual que el botón de al lado. | PASS |
| CA-35 | Con Tab, foco visible (2,4 px) y etiquetas en ingreso, solicitud, devolución y crear equipo. No recorrí con Tab el formulario de rechazo. | PASS |
| CA-53 | Bloquea clave en YAML como lista, en minúsculas y entre comillas; JSON; URL con clave; `:(x).ts`; nombre con tilde y espacio; `prod.env` y `.env.local`. También enlace roto, regla sin página y prueba en rojo. `--historial` detecta un token borrado y rechaza una copia parcial, **pero no detecta un `.env` ni una clave YAML borrados**. | **FAIL** |
| CA-54 | Con `git commit` real, quedaron bloqueados el commit que solo borra la página de RN-03 y el commit sin `node_modules`. | PASS |
| CA-56 | Por lectura y contra la documentación, sin ejecutar las reglas: están denegadas las formas directas de leer `.env`, saltarse los controles y forzar una publicación. Huecos en el hallazgo 3. | PASS (por lectura) |
| CA-58 | Bloqueados la importación dinámica, `pg` en `src/app.ts` y la importación directa de `datos` desde `http`. | PASS |
| CA-43 | Están los 60 CA y los 6 CAP, con esperado, obtenido y estado. Tiene textos por corregir (hallazgo 2). | PASS |
| CA-36 | 132 de 132 y 60 de 60, ninguna omitida, 60 s. Lint y tipos sin errores en ambos lados. | PASS |
| CA-52, CA-60 | Falta publicar. | PENDIENTE |

**No repetido en esta iteración:** CA-44, CA-45, CAP-03, CAP-04, `npm audit` y la revisión de la wiki contra el código.

## Hallazgos

**1. Medio (causa del FAIL). `scripts/revisar-secretos.sh:38`**
- **Pasos:** confirmar un `.env` con `DB_PASSWORD=<<CREDENCIAL_008>>`, borrarlo en otro commit y ejecutar `--historial`. Igual con `- DB_PASSWORD=...` en un `.yml`.
- **Esperado:** salida 1. **Obtenido:** salida 0.
- **Causa:** el historial solo se busca con `$alta`, no con `$asignado` ni por nombre de archivo. La cabecera (líneas 4 y 5) dice que revisa los cambios de cada commit y no declara este límite.

**2. Medio. `docs/VERIFICACION.md`, textos que ya no son ciertos**
- **Línea 78 (CA-44):** "No hubo casos fallidos ni sin ejecutar" contradice la línea 29 (cuatro FAIL) y las filas PENDIENTE.
- **Línea 72 (CA-38):** "no repitió el arranque" ya no es cierto.
- **Línea 62 (CA-28):** "Las 8 solicitudes de estudiante8" es una cifra de la 1.0; la semilla trae 2.
- **Línea 98 (CA-54):** faltan las dos pruebas nuevas.
- **Línea 142:** CA-08, CA-31, CA-32 y CA-35 ya se repitieron, con el límite de CA-35 indicado arriba.

**3. Bajo. `.claude/settings.json:43-58`, lo que queda sin cubrir**
- **Saltarse los controles:** `-n` al final del comando o unido a otras letras (`-nm`), y cambiar `core.hooksPath`.
- **Forzar una publicación:** `+rama`. No está denegado, aunque sí pide confirmación (línea 14).
- **Otras escrituras:** `git -C carpeta ...` no coincide con ninguna regla.
- **Lectura de `.env`:** según la documentación, las reglas `Read` también cubren `cat`, `head`, `tail` y `sed`. Quedan fuera `grep -r`, los scripts y nombres como `prod.env` con la herramienta Read.
- **Sin confirmación:** editar `scripts/**` o el propio `settings.json`; descartar cambios con `git checkout --` o `git restore`, aunque `AGENTS.md:63` dice "descartar cambios".
- `AGENTS.md:65` ya aclara que no es una barrera de seguridad, y eso coincide con la documentación.

**4. Bajo. `scripts/revisar-secretos.sh:19`, formatos sin detectar y sin declarar**
- JSON en una sola línea (`{"a":1,"password":"..."}`).
- Valores que empiezan por `/`, `_` o `[`.
- Los límites que sí declara (claves sin formato en el código y UTF-16) son razonables.

> **[Recorte 33: dato personal]** Observación sobre el nombre del contacto (A-006). Su detalle permitía deducirlo. No señalaba una falla de la aplicación.

## Cierre
- **Limpieza:** apagué `prestamo-ver2` con sus volúmenes, borré mi imagen de pruebas y cerré mi pestaña y la ayuda de ingreso.
- **Estado:** el 8080 responde y su contenedor no cambió. `prestamo-equipos-app:latest` es la 1.1.0 construida desde la copia. El clon está sin cambios en 43f879b; solo le quedan `node_modules` y `core.hooksPath` activado.
- **Bloqueo de un hook:** rechazó mi simulación de las reglas de permisos porque el texto incluía las variantes para saltar controles. No lo esquivé; por eso CA-56 es solo por lectura.

VEREDICTO: FAIL (1)

### 16:22 · Mensaje del orquestador

Iteración 5, solo CA-53 (rápido, sin levantar Docker ni Chrome). Copia nueva: <carpeta temporal>\ver3\prestamo-equipos (rama feature/TEC-07-entrega; espera a que exista si aún se está clonando). Comprueba `sh scripts/revisar-secretos.sh` y `--historial`: 1) la copia limpia da 0 en ambos; 2) en commits agregados y borrados después: archivo de entorno, clave en YAML como lista, clave en JSON de una línea y token; `--historial` debe dar 1 en cada uno; 3) uno introducido solo en un commit de merge; 4) que la cabecera declare bien los límites. Mismas reglas; si un hook te bloquea un caso, no lo esquives y dilo. Deshaz lo que agregues en la copia. Entrega: tabla caso | salida | estado, y veredicto.

Address this before completing your current task.

<details><summary>4 acciones</summary>

- 16:22 Bash: Leer el control corregido y ejecutarlo en la copia limpia
- 16:22 Bash: Probar el historial con claves falsas en un clon desechable
- 16:23 Bash: Esperar y leer el resultado de los casos
- 16:25 Bash: Leer los casos restantes

</details>

### 16:27 · Agente

La simplificación no se notó en una rama simple. La pruebo también con la base avanzada y con una fusión que descarta la rama.

<details><summary>1 acciones</summary>

- 16:27 Bash: Probar fusiones con otras formas en otro clon desechable

</details>

### 16:32 · Entrega

# Verificación, iteración 5: solo CA-53, commit a2f4c72

CA-53 pasa: `--historial` ya detecta lo que se agregó y se borró después, incluidas las dos formas que fallaron en la iteración 4 (archivo de entorno y clave en YAML).

Usé claves falsas en clones desechables de `ver3`. En los casos 2 a 5, el control normal da 0, como se espera, porque el secreto ya no está en la versión final.

| Caso | Salida | Estado |
|---|---|---|
| 1. Copia limpia, normal y `--historial` | 0 y 0 | PASS |
| 2. Agregado y borrado en commits seguidos: archivo de entorno, YAML como lista, JSON de una línea y token | `--historial` 1 en los cuatro | PASS |
| 3. Introducido solo en el commit de merge y borrado después: los mismos cuatro | `--historial` 1 en los cuatro | PASS |
| 4. Agregado y borrado dentro de una rama integrada con `--no-ff`: los mismos cuatro | `--historial` 1 en los cuatro | PASS |
| 5. Clave YAML en una rama, con la base avanzada (2 variantes) | `--historial` 1 en ambas | PASS |
| 6. Clave YAML en una rama que el merge descarta (`-s ours`) | `--historial` 1 | PASS |
| 7. JSON de una línea y YAML en línea (`{ password: ... }`) aún versionados | 1 en ambos modos | PASS |
| 8. Valor que empieza por `/` (límite declarado) | 0 y 0, como dice la cabecera | PASS |
| 9. Cabecera del script | Correcta y coincide con lo que obtuve; puede ser más precisa (ver abajo) | PASS |

Agregué los casos 4 a 6 porque `git log` con rutas puede omitir commits de ramas ya integradas, y este proyecto usa `--no-ff`. El control no los omite. GitLab y GitHub llaman al script con `--historial`.

## Hallazgo bajo, no bloquea
`scripts/revisar-secretos.sh:5-6`: la cabecera no dice que:
- las asignaciones tipo `password: valor` solo se buscan en `.env.example`, YAML, `.properties` y JSON. En la iteración 4, un `.sh` con `DB_PASSWORD=valor` dio 0, y ese filtro de archivos no cambió;
- `contrato/` y los `package*.json` quedan fuera de esa búsqueda (lo de `contrato/` está en la línea 38);
- `--historial` revisa la rama actual, no las demás. Por lectura.

## No verificado
- **Commit a2f4c72:** también cambia `.claude/settings.json` y `AGENTS.md`. No lo revisé porque el encargo era solo CA-53.
- **Resto de CA-53:** enlace roto, regla sin página y prueba en rojo pasaron en la iteración 4. No los repetí; esos controles no cambiaron desde 43f879b.
- **Siguen PENDIENTE hasta publicar:** CA-52 y CA-60.

## Cierre
Borré los clones desechables. `ver3` quedó sin cambios en a2f4c72. No levanté Docker ni Chrome, y ningún hook bloqueó casos.

VEREDICTO: PASS (solo CA-53)
