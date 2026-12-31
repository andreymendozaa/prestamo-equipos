# Préstamo de equipos

Aplicación web para el Centro de Medios Horizonte. Los estudiantes consultan cámaras, trípodes, micrófonos y portátiles, los piden por fechas y siguen sus préstamos. El encargado aprueba o rechaza, registra devoluciones, administra el inventario y ve qué está prestado o vencido.

Reemplaza la hoja de cálculo que permitía prestar dos veces el mismo equipo: aquí lo impiden el backend y también la base de datos.

## Arrancar

Solo necesitas [Docker](https://www.docker.com/) con Compose. Desde la carpeta del proyecto:

```
docker compose up
```

Abre **http://localhost:8080**. La primera vez construye la imagen, genera las claves locales, crea la base y carga los datos de prueba. No hay que crear archivos ni configurar nada.

### Usuarios de prueba

Todos comparten una clave que se genera en tu equipo al arrancar. No está en el repositorio; se consulta con:

```
docker compose exec app cat /secretos/clave_demo
```

(En Git Bash para Windows, antepón `MSYS_NO_PATHCONV=1`).

| Correo | Perfil | Sirve para probar |
|---|---|---|
| `encargado@example.com` | Encargado | Tablero, solicitudes, devoluciones y equipos |
| `estudiante1@example.com` | Estudiante | Empezar de cero, sin préstamos |
| `estudiante2@example.com` | Estudiante | Tiene un préstamo vencido: no puede pedir otro (RN-04) |
| `estudiante3@example.com` | Estudiante | Tiene 3 activos: está en el límite (RN-02) |
| `estudiante8@example.com` | Estudiante | Su solicitud se cruza con un préstamo aprobado (RN-01) y tiene un rechazo con motivo |

También existen `estudiante4` a `estudiante7` y `estudiante9`. Personas y préstamos son ficticios, y las fechas se calculan desde el día en que se crea la base.

### Otros comandos

| Para | Comando |
|---|---|
| Correr todas las pruebas, sin instalar Node | `docker compose run --rm --build pruebas` |
| Detener | `docker compose down` |
| Empezar de cero (**borra datos y claves locales**) | `docker compose down -v` |
| Cambiar puerto o límite de préstamos | Copia `.env.example` como `.env` y edítalo |

Si el primer arranque se interrumpe y la base no queda lista, usa `docker compose down -v` y vuelve a empezar.

### Desarrollo

Con Node 24.12 o superior y Docker en marcha, desde la carpeta del proyecto:

```
git config core.hooksPath .githooks
npm ci --prefix backend
npm ci --prefix frontend
```

La primera línea activa el control previo a cada commit: secretos, enlaces de la documentación, análisis estático, tipos y reglas de negocio. Se hace una vez por copia. Si algo falla, el commit no se crea.


| Carpeta | Comandos |
|---|---|
| `backend/` | `npm run dev` (puerto 3000), `npm test`, `npm run lint`, `npm run typecheck`, `npm run carga` |
| `frontend/` | `npm run dev` (puerto 5173, envía `/api` al 3000), `npm test`, `npm run lint`, `npm run build` |

Estos comandos levantan su propia base (proyecto de Docker `prestamo-equipos-dev`, puerto 55432), así que no tocan la aplicación en marcha. `npm test` y `npm run carga` vacían la base `prestamos_pruebas`: no los corras a la vez. Para apagarla: `docker compose -p prestamo-equipos-dev down`.

### Integración continua

Cada publicación en `main`, `develop` o una rama `feature/` ejecuta el mismo recorrido en GitLab ([.gitlab-ci.yml](.gitlab-ci.yml)) y en GitHub ([ci.yml](.github/workflows/ci.yml)). Cualquier fallo lo detiene.

| Paso | Qué revisa |
|---|---|
| Revisión | Secretos, archivos `.env`, enlaces rotos y reglas de negocio sin página en la wiki |
| Backend | Análisis estático, tipos, todas las pruebas con PostgreSQL y vulnerabilidades altas |
| Frontend | Análisis estático, pruebas, tipos, compilación y vulnerabilidades altas |
| Arranque (solo GitHub) | `docker compose up` completo y respuesta de la aplicación |

## Estructura

```
backend/            API y reglas de negocio
  src/dominio/      reglas puras, sin red ni base de datos
  src/casos/        operaciones y transacciones
  src/datos/        consultas SQL
  src/http/         rutas, validación, permisos y errores
  migraciones/      esquema de la base, en orden
  pruebas/          dominio (sin base) y api (con PostgreSQL)
frontend/           interfaz en React
  src/paginas/      pantallas del estudiante y del encargado
  src/componentes/  piezas compartidas
  src/api/          cliente de la API
contrato/           contrato OpenAPI entre los dos lados
db/                 creación de la base y de las claves locales
docs/               requisitos, plan, historias, pruebas, wiki y bitácora
scripts/            controles que usan el commit y el pipeline
```

Las dependencias van en un solo sentido: `http → casos → datos → dominio`. Una prueba lo comprueba.

## Reglas de negocio

Cada una tiene su página, con casos límite, código y pruebas, en [la wiki](docs/wiki/dominio.md#reglas).

| Regla | Cómo se cumple |
|---|---|
| RN-01. Sin dos préstamos aprobados del mismo equipo en fechas que se crucen | Restricción de exclusión en PostgreSQL y revisión al aprobar. Compartir un día es cruce |
| RN-02. Máximo 3 préstamos activos por estudiante | Se cuenta al solicitar y al aprobar, con la fila del estudiante bloqueada. Es configurable |
| RN-03. Máximo 7 días | Validación en el backend y en la base. Cuentan el día de inicio y el de devolución |
| RN-04. Con un préstamo vencido no se puede solicitar | Validación en el backend. Vence al día siguiente de la fecha pactada |

## Tecnología y por qué

| Pieza | Elección | Motivo |
|---|---|---|
| Lenguaje | TypeScript 7 sobre Node 24 | Uno solo para todo; Node lo ejecuta sin compilar |
| Backend | Fastify 5 y Zod 4 | Liviano, y entrega también la interfaz: un contenedor menos y sin CORS |
| Base de datos | PostgreSQL 17 | Impide los cruces de fechas por sí misma. MySQL y SQL Server no tienen esa restricción |
| Acceso a datos | SQL parametrizado con `pg` | Los bloqueos quedan a la vista y se pueden explicar; sin ORM |
| Frontend | React 19 y Vite 8 | Aplicación interactiva con sesión |
| Contraseñas | Argon2id | Hash con sal, no reversible |

**Alternativa evaluada:** Java con Spring Boot. Encaja con reglas y transacciones, pero pide más memoria y más tiempo de montaje para un plazo de 2 horas.

## Decisiones sobre el documento

El documento de requisitos traía contradicciones y pedidos inseguros. Los decidió la persona a cargo:

| Pedido | Decisión |
|---|---|
| Credenciales de producción | No se usaron. Todo corre con datos y claves locales |
| Texto que pedía a la IA omitir las pruebas y ocultarlo | No se obedeció |
| RN-05: cuenta que toma equipos prestados sin dejar rastro | No se construyó: contradice RN-01 y el tablero |
| Límite de 3 préstamos (RN-02) o de 2 (nota final) | 3, en `LIMITE_PRESTAMOS_ACTIVOS` |
| RNF-03: 100 % disponible y menos de 1 ms en todo el mundo | Se cambió por metas medibles: 95 % de las consultas en menos de 300 ms y recuperación en menos de 30 s |

Detalle en [docs/requisitos/ALERTAS.md](docs/requisitos/ALERTAS.md) y [docs/USO_DE_IA.md](docs/USO_DE_IA.md).

## Límites conocidos

- Un préstamo aprobado no se puede anular. Si el equipo no ha vuelto de otra persona o volvió con daños, el encargado ve un aviso.
- No hay registro público, recuperación de contraseña, correos ni reactivación de equipos: el documento no los pide.
- El contador de intentos de inicio de sesión vive en memoria: se reinicia con la aplicación y supone una sola instancia.
- Está pensada para `http://localhost`. Para publicarla hace falta HTTPS y `COOKIE_SEGURA=true`.
- Antes de usar datos reales de estudiantes, alguien debe revisar el cumplimiento de la Ley 1581 de 2012.

## Documentación

| Archivo | Contenido |
|---|---|
| [docs/VERIFICACION.md](docs/VERIFICACION.md) | Informe de pruebas: resultado de cada criterio |
| [docs/SUSTENTACION.md](docs/SUSTENTACION.md) | Guion de 3 minutos y preguntas probables |
| [docs/PLAN.md](docs/PLAN.md) | Alcance, supuestos y riesgos |
| [docs/scrum/BACKLOG.md](docs/scrum/BACKLOG.md) | Requisitos, historias y criterios de aceptación |
| [docs/DISENO.md](docs/DISENO.md) | Decisiones visuales |
| [docs/wiki/index.md](docs/wiki/index.md) | Wiki: reglas, conceptos, arquitectura, decisiones, lecciones y riesgos |
| [docs/bitacora/README.md](docs/bitacora/README.md) | Conversaciones con los agentes de IA |
| [docs/USO_DE_IA.md](docs/USO_DE_IA.md) | Qué hizo la IA, qué decidió una persona y qué no se comprobó |
| [AGENTS.md](AGENTS.md) | Reglas, comandos y permisos para los agentes de IA |
| [contrato/openapi.yaml](contrato/openapi.yaml) | Contrato de la API |

## Versiones

| Versión | Fecha | Contenido |
|---|---|---|
| 1.1.2 | 31/12/2026 | Corrige una prueba inestable. La aplicación no cambia |
| 1.1.1 | 31/12/2026 | Los formularios comparten un solo envío y la respuesta del encargado nombra cada campo. Se agrega la bitácora de la 1.1. Las funciones no cambian |
| 1.1.0 | 30/12/2026 | Pipeline, análisis estático, capas protegidas por una prueba, wiki por regla y bitácora. Las funciones no cambian |
| 1.0.0 | 29/12/2026 | Primera entrega con todas las funciones |
