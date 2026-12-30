# arquitecto · Arquitectura, contrato y plan

Inicio: 2026-12-29 15:06 · Fin: 2026-12-29 15:11

### 15:06 · Encargo del orquestador

Proyecto: .
Entregas: docs/PLAN.md (estado Borrador), contrato/openapi.yaml y docs/wiki/arquitectura.md. Tienes 12 minutos como máximo; quedan 116 de 120 del proyecto. No edites docs/DISENO.md ni docs/diseno/ (las hace el diseñador en paralelo), ni BACKLOG.md, ni ALERTAS.md.

Lee: AGENTS.md, docs/scrum/BACKLOG.md (13 HU, 48 CA, supuestos S-01 a S-11), docs/requisitos/ALERTAS.md, la guía de selección ~/.claude/plugins/cache/andreymendozaa/agente-dev/0.2.0/skills/recomendar-stack/referencias/seleccion.md y las lecciones ~/.claude/plugins/cache/andreymendozaa/agente-dev/0.2.0/skills/iniciar/referencias/lecciones.md.

Tecnología: el documento no exige ninguna (REQ-001:39) y hay que explicar la elección. Recomienda una y una alternativa, con el motivo en una línea cada una. Hechos del equipo:
- Windows 10, 7,9 GB de RAM con solo 1,6 GB libres; Docker Desktop (Linux, 4 CPU) con 3,8 GB asignados y funcionando; ya descargada nginx:alpine. Prefiere imágenes livianas y pocos contenedores.
- En Windows hay Node 24.22.3 con npm, sin Maven, .NET, PHP ni Python utilizable. Se puede desarrollar y probar con Node nativo y la base en Docker, y entregar todo con `docker compose up`.
- La persona conoce SQL Server/MySQL, Java (<<OCULTO>>), y scripts de Node; debe poder explicar el proyecto en una sustentación.

Condiciones de la persona:
- Arranque desde cero con un solo comando, sin pasos manuales previos (ni siquiera crear .env a mano: resuelve cómo se obtienen los secretos locales sin escribirlos en el repositorio ni dejarlos fijos), con datos y usuarios de prueba de cada perfil.
- Reglas validadas en el backend con pruebas automáticas, límites, permisos denegados y solicitudes simultáneas contra la base real. RN-01 protegida también en la base de datos (p. ej. restricción de exclusión por rango de fechas si es PostgreSQL) y el límite RN-02 a prueba de concurrencia.
- Límite RN-02 en un único valor configurable: usa 3 en el borrador (A-004 pendiente de decisión). RN-05 (A-003) NO se diseña. RNF-03 (A-005): metas medibles CAP-03 y CAP-04.
- Protecciones del guardián: permisos por rol en cada endpoint y 404 para datos ajenos; hash Argon2id o bcrypt, mensaje genérico y límite de intentos en el login; sesión con vencimiento y cookie HttpOnly/SameSite con defensa CSRF; registro de quién aprueba, rechaza, devuelve o desactiva; consultas parametrizadas; escape de textos libres; datos mínimos y sintéticos (@example.com); sin datos personales en logs.
- Frontend: se permiten una librería de componentes accesibles, una de iconos y tipografías servidas desde el proyecto. Nada de servicios externos.
- Zona horaria de negocio America/Bogota, fechas de préstamo como fecha sin hora. "Hoy" inyectable para pruebas.
- Sin piezas que ningún requisito pida.

El contrato debe cubrir todas las HU: endpoints, esquemas, códigos de error con un formato único (código estable, mensaje en español, errores por campo), estados, paginación solo si hace falta, y ejemplos. Incluye en el catálogo las fechas ocupadas de un equipo para que el estudiante elija bien, sin revelar quién lo tiene. Diferencia estado guardado (PENDIENTE, APROBADO, RECHAZADO, DEVUELTO) de "vencido" calculado.

El plan incluye: versiones exactas confirmadas, imágenes Docker exactas (lista separada por comas), modelo de datos con restricciones, estructura de carpetas, comandos para ejecutar y probar, orden de construcción en tandas que permita trabajar backend y frontend en paralelo, riesgos y qué recortar primero (HU-013). 

Respuesta final: menos de 35 líneas, con tecnología y alternativa, imágenes exactas, decisiones que debe conocer la persona, y si P0 cabe.

<details><summary>44 acciones</summary>

- 15:06 Read: AGENTS.md
- 15:06 Read: docs/scrum/BACKLOG.md
- 15:06 Read: docs/requisitos/ALERTAS.md
- 15:06 Read: archivo fuera del proyecto
- 15:06 Read: archivo fuera del proyecto
- 15:06 Glob
- 15:07 Read: docs/PLAN.md
- 15:07 Read: docs/wiki/arquitectura.md
- 15:07 Read: docs/wiki/decisiones.md
- 15:07 Read: .env.example
- 15:07 Read: .gitignore
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:07 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 WebFetch
- 15:08 Read: docs/DISENO.md
- 15:10 Write: contrato/openapi.yaml
- 15:11 Write: docs/PLAN.md
- 15:11 Write: docs/wiki/arquitectura.md

</details>

### 15:11 · Entrega

Los tres entregables están escritos en estado Borrador. No validé `openapi.yaml` con un linter ni probé el arranque, porque aquí no puedo ejecutar comandos.

**Tecnología:** TypeScript 7.1.2 sobre Node 24, con Fastify 5.12.10, React 19.3.1 con Vite 8.4.6, y PostgreSQL 17.12.
Motivo: Node ya está instalado y la persona lo conoce, y PostgreSQL hace cumplir RN-01 en la propia base.
**Alternativa:** Java con Spring Boot y PostgreSQL. La persona conoce Java, pero no hay Maven, pide más memoria y el plazo es de 2 horas.
**Imágenes exactas:** `node:24.24-alpine, postgres:17.12-alpine`
Son dos contenedores permanentes. `nginx:alpine` no se usa: Fastify sirve la interfaz.

**Decisiones más importantes**
1. **RN-01 y RN-02:** una restricción de exclusión impide cruces aunque falle el código. El límite (3, configurable) se cuenta con la fila del estudiante bloqueada, al solicitar y al aprobar.
2. **Secretos:** `docker compose up` los genera en un volumen de Docker, sin `.env`. La clave de los usuarios de prueba también es aleatoria y se ve con `docker compose exec app cat /secretos/clave_demo`.
3. **Sesión:** se guarda en la base, con cookie HttpOnly, SameSite=Strict y token CSRF, y vence a las 8 horas.

**Requiere aprobación de la persona**
- A-001 a A-004, que bloquean el código, y luego A-005 y A-006. Todas siguen pendientes.
- El plan, la tecnología y la descarga de las dos imágenes.
- La clave de prueba generada. La alternativa es publicar una fija en el README: más cómoda para quien evalúa, pero queda en el repositorio.
- Cuatro supuestos nuevos, que no agregué al backlog:
  - T-01: las categorías son fijas y vienen con los datos iniciales.
  - T-02: pedir fechas ocupadas se advierte, pero no se bloquea hasta aprobar.
  - T-03: no se aprueba una solicitud cuya devolución ya pasó.
  - T-04: RN-04 se revisa al solicitar, no al aprobar.

**¿Cabe P0?** En el reparto, sí: las tandas suman 98 minutos (8 son de P1) y dejan 18 de los 116. Son topes, no una medición. Si el recorrido completo no está cerrado en el minuto 50, se aplaza HU-013.

**Riesgos principales:** poca memoria, Docker (ya falló en este equipo) y versiones mayores recientes (TypeScript 7, React Router 8), que se comprueban en la tanda 0.
Sin versión exacta confirmada: `@types/node`, `@testing-library/dom` y el paquete de Fontsource. Las fija el lockfile.

**Para coordinar:** `compose.yml`, `Dockerfile` y `db/` quedan a cargo del backend. El diseñador debe usar `radix-ui`, `lucide-react` y Fontsource; `DISENO.md` seguía vacío cuando lo leí.

Archivos:
- .\docs\PLAN.md
- .\contrato\openapi.yaml
- .\docs\wiki\arquitectura.md
