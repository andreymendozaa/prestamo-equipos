# persistencia · Revisión de modelo y concurrencia

Inicio: 2026-12-29 15:35 · Fin: 2026-12-29 15:38

### 15:35 · Encargo del orquestador

Proyecto: . (préstamo de equipos; TypeScript + pg + PostgreSQL 17, sin ORM).
Revisa, sin corregir: backend/migraciones/001_inicial.sql, backend/src/datos/*, backend/src/casos/*, backend/src/dominio/prestamos.ts, backend/pruebas/api/prestamos.test.ts, db/*.sql y db/*.sh. Contexto: docs/PLAN.md (Modelo de datos, supuestos) y docs/wiki/arquitectura.md ("Dónde chocan dos personas"). Otro agente está agregando AHORA devolver, administración de equipos y tablero en backend/: si ves archivos a medio cambiar, revisa solo lo estable y dilo.
Preguntas: ¿RN-01, RN-02, RN-03 y RN-04 se sostienen con operaciones simultáneas bajo READ COMMITTED, incluidos solicitar+solicitar, solicitar+aprobar, aprobar+devolver, aprobar+desactivar? ¿Hay interbloqueos posibles, también por las llaves foráneas (movimientos.actor_id, etc.)? ¿Queda algún caso con un equipo vencido sin devolver aprobado a otra persona? ¿Faltan índices o restricciones? ¿El arranque (secretos, inicio de la base, migrador, semilla) es seguro si se interrumpe a la mitad o si se inician dos procesos?
La base de desarrollo está en Docker (contenedor prestamo-equipos-db-1). Puedes hacer consultas de solo lectura con `docker exec prestamo-equipos-db-1 psql -U postgres -d prestamos -c "..."`; no uses la base prestamos_pruebas (la usa el otro agente), no modifiques datos, no detengas contenedores y no imprimas claves. Muy poca RAM libre: nada pesado.
Devuelve en menos de 30 líneas: hallazgos por gravedad (alta, media, baja) con archivo:línea, escenario concreto y arreglo propuesto; separa lo comprobado de lo deducido. No infles la lista: si está bien, dilo. Máximo 7 minutos.

<details><summary>13 acciones</summary>

- 15:36 Bash: Listar archivos y mostrar migración y scripts de base
- 15:36 Bash: Mostrar acceso a datos, casos y dominio
- 15:36 Bash: Leer plan, arquitectura y compose
- 15:36 Bash: Leer pruebas de préstamos
- 15:36 Bash: Leer primera parte del código guardado
- 15:36 Bash: Leer segunda parte del código guardado
- 15:36 Bash: Leer servidor, reloj, fechas, errores y apoyo de pruebas
- 15:36 Bash: Consultar catálogo de la base en solo lectura
- 15:37 Bash: Leer esquemas, supuestos del backlog y configuración de pruebas
- 15:37 Bash: Revisar manejo de errores de pg y comprobar pg_isready con base inexistente
- 15:37 Bash: Reproducir un corte de conexión en transacción contra un servidor local simulado y consultar ajustes
- 15:37 Bash: Leer los casos recién agregados de devolver, equipos y tablero
- 15:38 Bash: Ver pruebas simultáneas nuevas y borrar el script temporal propio

</details>

### 15:38 · Entrega

**Veredicto:** RN-01 a RN-04 se sostienen con operaciones simultáneas bajo READ COMMITTED. Hay 1 hallazgo alto (robustez) y 2 medios (uno necesita decisión de la persona).
Alcance: leí el código en disco hasta las 15:38. Devolver, equipos y tablero ya estaban (casos y consultas revisados; sus rutas HTTP no). No ejecuté la suite ni toqué datos.

**ALTA (reproducido)**
1. `backend/src/datos/base.ts:15,20`: un corte de la base durante una transacción tumba todo el proceso. `pool.on('error')` solo cubre conexiones inactivas; pg-pool quita ese manejador al entregar el cliente (`pg-pool/index.js:344`).
   - Escenario: la base se reinicia mientras alguien aprueba. El cliente emite `error` sin manejador y Node termina con código 1. Lo reproduje con el `base.ts` real contra un servidor local simulado: `pool.query` sobrevive, `enTransaccion` no. Docker reinicia la app, pero caen las demás solicitudes y se pierde el contador de intentos.
   - Arreglo: `pool.on('connect', (c) => c.on('error', (e) => console.error(...)))`.
   - Prueba: dentro de `enTransaccion`, cerrar esa conexión con `pg_terminate_backend` desde otra; debe rechazar la promesa y la app seguir respondiendo.

**MEDIA**
2. `backend/src/dominio/prestamos.ts:55`: **sí queda un caso de equipo vencido y aprobado a otra persona**, y no es de concurrencia (deducido del código; hoy no hay ninguno en la base de desarrollo).
   - Escenario: A aprobado del 1 al 3 y B del 4 al 6, ambos válidos. A no devuelve. El día 4 B sigue APROBADO sin tener el equipo; el día 7 B figura vencido y RN-04 le impide solicitar. Es parecido si A lo devuelve con daños. La única salida es "devolver" el préstamo de B, lo que deja un historial falso. El aviso `cruce` no ayuda: solo se calcula para PENDIENTE (`datos/prestamos.ts:45`).
   - Arreglo: S-04 y S-08 no lo resuelven, así que lo decide la persona. Mínimo: avisar en el tablero los aprobados cuyo equipo está vencido o con daños. Completo: permitir anular un aprobado con motivo (estado nuevo, migración 002).
3. `db/01-inicio.sql` y healthcheck de `db` en `compose.yml`: una primera inicialización interrumpida no se recupera sola.
   - Escenario: Ctrl+C o falta de memoria tras crear PGDATA y antes de terminar el script. Al volver, la imagen ve `PG_VERSION` y omite el script: faltan el rol, las bases o la extensión. Aun así `db` queda `healthy` y `app` se reinicia sin fin.
   - Comprobado: `pg_isready -d base_que_no_existe` devuelve 0, y el entrypoint decide por `PG_VERSION`. La interrupción es deducida.
   - Arreglo: healthcheck con `psql -h 127.0.0.1 -U prestamos_app -d prestamos` (clave desde `/secretos/clave_app`) que compruebe `btree_gist`, y documentar `docker compose down -v` solo para ese primer arranque fallido, porque borra los datos.

**BAJA (deducido)**
4. `base.ts:13`: `lock_timeout`, `statement_timeout` e `idle_in_transaction_session_timeout` están en 0 (comprobado). Una transacción colgada retiene al estudiante y al equipo, y las que esperan pueden agotar las 10 conexiones. Arreglo: fijar los tres en el pool (por ejemplo 5, 10 y 10 s), con un `SET LOCAL` más amplio para migrador y semilla.
5. `datos/equipos.ts`, `actualizarEquipo`: si dos ediciones intercambian códigos a la vez (A toma el de B y B el de A), puede haber interbloqueo (40P01). PostgreSQL cancela una y responde 500; los datos quedan bien. Arreglo: reintentar una vez ante 40P01 en `enTransaccion`, o aceptarlo.
6. `001_inicial.sql:66`: "la aplicación solo inserta" no lo garantiza la base; `prestamos_app` es dueño de `movimientos` y puede modificar o borrar. Si el historial debe ser inalterable, hace falta un trigger que rechace UPDATE y DELETE.

**Está bien (por lectura, salvo lo indicado)**
- **Solicitar+solicitar y solicitar+aprobar:** ambos bloquean al estudiante y cuentan después, con una foto nueva. Varias pendientes son válidas (S-01, S-03).
- **Aprobar+devolver y aprobar+desactivar:** comparten el bloqueo del equipo; desactivar vuelve a contar los aprobados ya con el bloqueo.
- **RN-01 y RN-03** también están en la base; la exclusión existe (comprobado en el catálogo). RN-02 y RN-04 dependen de que toda escritura pase por `casos/`.
- **Interbloqueos:** el orden estudiante, equipo, préstamo se respeta. Las llaves foráneas, incluida `actor_id`, piden `KEY SHARE`, compatible con `FOR NO KEY UPDATE`. Solo veo el caso 5.
- **Índices:** no falta ninguno; el GiST parcial cubre la búsqueda por equipo aprobado. No hay N+1. No paginar es decisión del plan.
- **Migrador y semilla:** transacción más bloqueo consultivo; seguros a medias o con dos procesos. Si se corta entre ambos, el siguiente arranque siembra.
- **Secretos:** escritura con `.tmp` y `mv`; una interrupción se repara al repetir.
- **Pruebas:** hay simultáneas con conexiones reales para aprobar+aprobar, aprobar+rechazar, aprobar+desactivar y doble devolución. Falta aprobar+devolver sobre el mismo equipo: aprobar debe dar 200 o 409, nunca 500, y sin dos aprobados cruzados.
