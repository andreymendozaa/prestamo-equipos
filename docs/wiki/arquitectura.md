# Arquitectura

Estado: aprobada con `docs/PLAN.md` el 29/12/2026. Versiones, comandos y carpetas están allí.

## Componentes
```mermaid
flowchart LR
  N[Navegador] -->|"/ y /api, mismo origen"| A["app: Fastify + interfaz React construida"]
  A -->|SQL parametrizado| D[(db: PostgreSQL)]
  S["secretos: corre una vez"] -->|genera| V[/volumen de claves/]
  V --> D
  V --> A
```

El backend tiene cuatro capas y las dependencias van hacia adentro:
- `http`: traduce la petición; valida forma, sesión, CSRF y perfil.
- `casos`: abre la transacción, toma los bloqueos y aplica las reglas.
- `datos`: SQL.
- `dominio`: funciones puras (duración, vencido, límite). No conoce Fastify ni PostgreSQL.

`http` nunca usa `datos` y solo `datos` conoce el conector `pg`: los rechazos de la base salen de ahí como el nombre de la restricción (`restriccionViolada`). Lo comprueba `backend/pruebas/dominio/capas.test.ts` (CA-58).

`crearApp({ config, reloj, pool })` recibe el reloj. Las pruebas fijan "hoy" sin variables de entorno, y ninguna consulta usa `CURRENT_DATE`: siempre recibe la fecha como parámetro. En producción, el reloj calcula el día en `ZONA_HORARIA` (America/Bogota).

## Modelo de datos
```mermaid
erDiagram
  usuarios ||--o{ sesiones : abre
  usuarios ||--o{ prestamos : solicita
  categorias ||--o{ equipos : agrupa
  equipos ||--o{ prestamos : "se presta en"
  usuarios ||--o{ movimientos : realiza
  prestamos ||--o{ movimientos : registra
  equipos ||--o{ movimientos : registra
```

- Una solicitud y su préstamo son la misma fila de `prestamos`; cambia el estado.
- Transiciones: PENDIENTE a APROBADO o RECHAZADO; APROBADO a DEVUELTO. No hay otras.
- Quién y cuándo aprueba, rechaza, devuelve, crea, edita, desactiva o habilita queda en `movimientos`, dentro de la misma transacción. No se repite en `prestamos`.
- Índices: `prestamos (estudiante_id, estado)`, `prestamos (estado, fecha_devolucion)`, `equipos (categoria_id)`, `sesiones (expira_en)`. La exclusión de RN-01 ya crea el suyo por equipo y fechas.

### Dónde chocan dos personas
| Choque | Protección |
|---|---|
| Dos aprobaciones del mismo equipo ([RN-01](reglas/RN-01-sin-cruces.md)) | Restricción de exclusión. Su error (SQLSTATE 23P01) se traduce a 409 FECHAS_CRUZADAS |
| Dos aprobaciones del mismo estudiante con un solo cupo ([RN-02](reglas/RN-02-limite-de-activos.md)) | Se bloquea la fila del estudiante antes de contar |
| Dos decisiones de la misma solicitud | Se bloquea el préstamo y se vuelve a leer su estado; la segunda recibe 409 |
| Aprobar un equipo vencido sin devolver (S-04) | Consulta con la fila del equipo bloqueada. La exclusión no lo cubre, porque las fechas viejas ya no se cruzan |
| Aprobar mientras se desactiva el equipo (P1) | Ambas operaciones bloquean la fila del equipo |

Orden único de bloqueo, para evitar interbloqueos: **estudiante, equipo, préstamo**, con `SELECT ... FOR NO KEY UPDATE`. El préstamo se lee antes sin bloqueo solo para conocer su estudiante y su equipo, que nunca cambian. Aislamiento: READ COMMITTED, el normal de PostgreSQL.

RN-02 no lleva restricción en la base porque su límite es configurable. Se cuenta al solicitar y otra vez al aprobar.

## Seguridad
- **Contraseñas:** Argon2id (19 MiB, 2 iteraciones, 1 hilo). Con un correo inexistente se verifica un hash de relleno, para que el tiempo no lo delate.
- **Intentos:** 5 fallos en 15 minutos por correo y origen; luego 429 con `Retry-After`. El contador vive en memoria: hay una sola instancia y se reinicia con ella.
- **Sesión:** identificador aleatorio de 32 bytes en cookie HttpOnly y SameSite=Strict. En la base queda solo su SHA-256. Vence a las 8 horas y se borra al salir. No hay clave de firma que guardar.
- **CSRF:** SameSite=Strict más `X-CSRF-Token` propio de cada sesión en toda escritura. El inicio de sesión solo acepta `application/json`.
- **Cookie `Secure`:** `COOKIE_SEGURA`, en `false` para `http://localhost`. Debe ser `true` si se publica con HTTPS.
- **Permisos** ([RF-01](reglas/RF-01-permisos-por-perfil.md)): cada ruta declara su perfil. Si una ruta no lo declara, la aplicación no arranca.
- **Datos ajenos:** la consulta filtra por el dueño; ajeno e inexistente responden el mismo 404.
- **Catálogo:** muestra las fechas ocupadas, nunca quién tiene el equipo.
- **Textos libres:** React los escapa; se prohíbe `dangerouslySetInnerHTML`. Helmet añade una política de contenido limitada al propio origen; en HTTP local se desactivan HSTS y `upgrade-insecure-requests`.
- **Base:** la app entra con el rol `prestamos_app`, dueño de sus bases y sin privilegios de administrador. La base no publica puerto, salvo en desarrollo y solo en `127.0.0.1`.
- **Logs:** método, ruta sin parámetros de consulta, código, duración e identificador de rastreo. Sin cuerpos, cookies, correos ni claves.

## Cómo se ejecuta
1. `docker compose up` inicia `secretos`, que crea las claves si no existen y termina.
2. `db` arranca, crea el rol y las bases, y queda `healthy`.
3. `app` aplica las migraciones pendientes, carga la semilla si la base está vacía y abre el puerto 8080.

`clave_app` y `clave_demo` las leen los usuarios `postgres` y `node`. `clave_postgres`, la de administrador, solo la lee `postgres`. El volumen se monta únicamente en esos servicios.

`app` y `db` usan `restart: unless-stopped`, y `app` usa `init: true`. CAP-03 se comprueba terminando el proceso dentro del contenedor (`docker compose exec app kill 1`): `docker stop` o `docker kill` cuentan como parada manual y no lo reinician.

Variables no secretas, con valor por defecto en `compose.yml`:

| Variable | Valor |
|---|---|
| `PUERTO_APP` | 8080 |
| `LIMITE_PRESTAMOS_ACTIVOS` | 3 (A-004) |
| `ZONA_HORARIA` | America/Bogota |
| `COOKIE_SEGURA` | false |
