# Plan — Préstamo de equipos

**Estado:** Aprobado por la persona a cargo el 29/12/2026

## Qué se va a construir
Una aplicación web que reemplaza la hoja de cálculo de préstamos. El estudiante consulta equipos, solicita uno con fechas y sigue su historial. El encargado decide solicitudes, registra devoluciones, administra equipos y ve qué está activo o vencido. Un equipo no puede quedar aprobado dos veces en las mismas fechas: lo impide el backend y también la base de datos.

## Tecnología
Versiones consultadas el 29/12/2026 en nodejs.org, postgresql.org, el registro de npm y Docker Hub. El documento no exige ninguna (REQ-001:39): todas son decididas.

| Pieza | Elección y versión | Motivo |
|---|---|---|
| Lenguaje | TypeScript 7.1.2 | Uno solo para backend y frontend; la persona ya escribe scripts de Node |
| Ejecución | Node.js 24 LTS (imagen 24.24; local 24.22.3) | Ya instalado; ejecuta TypeScript sin compilar (estable desde 24.12) |
| Backend | Fastify 5.12.10, `@fastify/cookie` 11.1.6, `@fastify/helmet` 13.2.1, `@fastify/static` 11.0.0 | Liviano y sirve también la interfaz: un contenedor menos y sin CORS |
| Validación | Zod 4.6.7 | Errores por campo en español (CA-12, CA-23) |
| Base de datos | PostgreSQL 17.12 (soporte hasta nov. 2029) | Restricción de exclusión por rango de fechas: RN-01 se cumple en la base |
| Acceso a datos | `pg` 8.23.1 con SQL parametrizado y migraciones `.sql` | Los bloqueos y restricciones quedan a la vista y se explican fácil; sin ORM |
| Contraseñas | `@node-rs/argon2` 2.2.2 (Argon2id) | Trae binarios para Windows y Alpine: no hay que compilar |
| Frontend | React 19.3.1, `react-dom` 19.3.1, React Router 8.5.5, Vite 8.4.6, `@vitejs/plugin-react` 6.4.0 | Aplicación interactiva con sesión; Vite solo se usa para construir |
| Interfaz | `radix-ui` 1.10.1, `lucide-react` 1.96.0, tipografía con Fontsource (la elige el diseño) | Diálogos y foco accesibles; todo servido desde el proyecto |
| Pruebas | Vitest 5.1.2, Testing Library 16.3.3, `user-event` 14.6.15, jsdom 31.3.0 | La misma herramienta en ambos lados |
| Tipos | `@types/pg` 8.23.1, `@types/react` 19.3.4, `@types/react-dom` 19.3.0 | Revisión con `tsc --noEmit` |

Sin confirmar: versión exacta de `@types/node` (24.x), `@testing-library/dom` (10.x) y el paquete de Fontsource. La fija `package-lock.json` al instalar. Las dependencias se instalan con versión exacta.

**Imágenes Docker:** `node:24.24-alpine, postgres:17.12-alpine`

`nginx:alpine` ya está descargada, pero no se usa: Fastify entrega la interfaz.

**Alternativa descartada:** Java con Spring Boot y PostgreSQL. La persona conoce Java y encaja con reglas y transacciones, pero aquí no hay Maven, pide más memoria (hay 1,6 GB libres) y el plazo es de 2 horas. SQL Server y MySQL se descartan porque no tienen restricción de exclusión por rangos.

## Alcance por prioridad
| HU | Título | Prioridad | Depende de |
|---|---|---|---|
| HU-011 | Arranque con un comando y repositorio | P0 | — |
| HU-001 | Inicio de sesión y permisos | P0 | HU-011 |
| HU-006 | Administrar equipos | P0 | HU-001 |
| HU-002 | Consultar y filtrar equipos | P0 | HU-001 |
| HU-003 | Solicitar un préstamo | P0 | HU-002; A-004 |
| HU-004 | Aprobar o rechazar | P0 | HU-003; A-004 |
| HU-005 | Registrar la devolución | P0 | HU-004 |
| HU-007 | Tablero | P0 | HU-004 |
| HU-008 | Historial del estudiante | P0 | HU-003 |
| HU-009 | Interfaz clara en computador y celular | P0 | Avanza con cada pantalla |
| HU-010 | Pruebas automáticas de las reglas | P0 | Avanza con cada regla |
| HU-012 | Informe de pruebas y entrega | P0 | Todas |
| HU-013 | Equipos dañados y desactivación con préstamos | P1 | HU-005, HU-006 |

- **P0**: sin esto no hay entrega. **P1**: se hace si el reloj lo permite.

## Fuera de alcance
- RN-05, cuenta que toma equipos prestados y oculta movimientos (A-003). No hay tabla, permiso ni excepción para ella.
- Conexión a producción (A-001) y el texto dirigido a la IA (A-002).
- Registro público, recuperación de contraseña, gestión de usuarios y de categorías, reactivación de equipos, correos, archivos y paginación: nadie los pidió.

## Alertas y su decisión
Las seis están decididas en `docs/requisitos/ALERTAS.md` (29/12/2026): A-001, A-002 y A-003 descartadas; A-004, A-005 y A-006 modificadas según la propuesta.

| Alerta | Decisión | Si cambiara después |
|---|---|---|
| A-001 | Base local, datos sintéticos y claves generadas | Se detiene el plan |
| A-002 | No se aplica el texto | — |
| A-003 | No se construye | Diseñar un permiso visible y auditado; cambia contrato y tiempos |
| A-004 | Límite de 3 en `LIMITE_PRESTAMOS_ACTIVOS` | Cambiar un solo valor; mensajes, semilla y pruebas lo leen de ahí |
| A-005 | Metas de CAP-03 y CAP-04 | Cambian dos comprobaciones, no la arquitectura |
| A-006 | Datos del contacto fuera de código y semilla | Tapados por la persona a cargo el 29/12/2026; desde entonces la copia saneada se versiona |

## Supuestos
Valen S-01 a S-11 del backlog. Este plan agrega cinco, aprobados con el plan:
- **T-01** Las categorías vienen con los datos iniciales: Cámaras, Trípodes, Micrófonos y Portátiles.
- **T-02** Pedir fechas ya ocupadas se advierte en la interfaz, pero no se bloquea (S-03); el bloqueo ocurre al aprobar.
- **T-03** No se aprueba una solicitud cuya fecha de devolución ya pasó, porque nacería vencida.
- **T-04** RN-04 se revisa al solicitar, como dice el documento, y no al aprobar.
- **T-05** Cada equipo tiene un código de inventario único (`CAM-01`). El documento no lo pide; sirve para distinguir equipos iguales.

## Modelo de datos
Tercera forma normal. Detalle y bloqueos en `docs/wiki/arquitectura.md`.

| Tabla | Columnas principales | Restricciones |
|---|---|---|
| `usuarios` | id, nombre, correo, hash_clave, rol, activo | Único `lower(correo)`; rol en ESTUDIANTE, ENCARGADO |
| `sesiones` | token_hash, usuario_id, csrf_token, expira_en | Clave primaria `token_hash` (SHA-256); FK con borrado en cascada |
| `categorias` | id, nombre | Único `lower(nombre)` |
| `equipos` | id, codigo, nombre, categoria_id, activo, con_danos | FK; código único; nombre no vacío |
| `prestamos` | id, estudiante_id, equipo_id, fecha_inicio, fecha_devolucion, estado, motivo_rechazo, devuelto_en, estado_equipo, creado_en | FK; duración de 1 a 7 días; estado válido; RECHAZADO exige motivo; DEVUELTO exige fecha y estado del equipo; **exclusión RN-01** |
| `movimientos` | id, actor_id, accion, prestamo_id, equipo_id, creado_en | FK; exactamente uno de `prestamo_id` o `equipo_id`; la API solo inserta |

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
-- RN-01: dos préstamos aprobados del mismo equipo no comparten ningún día
ALTER TABLE prestamos ADD CONSTRAINT prestamos_sin_cruce
  EXCLUDE USING gist (equipo_id WITH =, daterange(fecha_inicio, fecha_devolucion, '[]') WITH &&)
  WHERE (estado = 'APROBADO');
-- RN-03
ALTER TABLE prestamos ADD CONSTRAINT prestamos_duracion
  CHECK (fecha_devolucion - fecha_inicio BETWEEN 0 AND 6);
```

"Vencido" no se guarda: se calcula con el "hoy" del backend.

## Estructura de carpetas
```
compose.yml            secretos + db + app; perfil "pruebas"
Dockerfile             etapas: interfaz, pruebas, final
db/01-inicio.sql       rol prestamos_app y bases prestamos y prestamos_pruebas
contrato/openapi.yaml
backend/
  migraciones/         001_inicial.sql
  scripts/             con-base.ts (desarrollo local), carga.ts (CAP-04)
  src/
    dominio/           reglas puras: fechas, límite, estados. Sin Fastify ni SQL
    casos/             operaciones y transacciones
    datos/             consultas SQL, migrador y semilla
    http/              rutas, sesión, CSRF, permisos y errores
    app.ts             crearApp({ config, reloj, pool })
    servidor.ts
  pruebas/             dominio/ y api/ (contra PostgreSQL real)
frontend/
  src/
    api/               cliente, tipos del contrato y ejemplos para trabajar sin backend
    sesion/  componentes/  paginas/estudiante/  paginas/encargado/  estilos/
  pruebas/
```

## Cómo se ejecuta y se prueba
| Para | Comando |
|---|---|
| Levantar todo desde cero | `docker compose up` |
| Abrir | `http://localhost:8080` |
| Ver la contraseña de los usuarios de prueba | `docker compose exec app cat /secretos/clave_demo` |
| Todas las pruebas, sin Node instalado | `docker compose run --rm pruebas` |
| Borrar datos y secretos locales | `docker compose down -v` |
| Desarrollo: base en Docker | `docker compose -p prestamo-equipos-dev -f compose.yml -f compose.dev.yml up -d db` (publica `127.0.0.1:55432`) |
| Desarrollo: backend y frontend | `npm run dev` en cada carpeta (Vite redirige `/api` al puerto 3000) |
| Desarrollo: pruebas | `npm test` en cada carpeta |
| Carga (CAP-04) | `npm run carga` en `backend/` |

**Secretos sin pasos manuales.** El servicio `secretos` corre una vez con la imagen de PostgreSQL: si no existen, genera claves aleatorias en un volumen de Docker y termina. La base las lee con `POSTGRES_PASSWORD_FILE` y la app desde el mismo volumen, montado en solo lectura. No pasan por el repositorio, por `.env` ni por los logs. `.env` es opcional y solo cambia valores no secretos (puerto, límite).

**Usuarios de prueba:** `encargado@example.com`, `estudiante1@example.com` (sin préstamos), `estudiante2@example.com` (con un vencido) y `estudiante3@example.com` (en el límite). Comparten la clave generada. La semilla solo corre con la base vacía y calcula sus fechas desde hoy.

## Orden de construcción
Los minutos son topes para repartir los 116 que quedaban al encargar el plan, no una medición. Primero deben estar decididas las alertas bloqueantes y aprobado este plan.

| Tanda | Tope | Backend | Frontend | Se cierra cuando |
|---|---|---|---|---|
| 0. Base | 12 min | `compose.yml`, `Dockerfile`, secretos, migración, semilla, `/salud` | Proyecto Vite, rutas, estilos base, cliente y ejemplos del contrato | `docker compose up` desde cero muestra la interfaz y `/api/salud` responde 200 |
| 1. Recorrido completo | 25 min | Sesión, CSRF, permisos, catálogo, solicitar, aprobar con RN-01 y RN-02 | Inicio de sesión, menú por perfil, catálogo, solicitud, lista de solicitudes | Un estudiante solicita y el encargado aprueba en el navegador |
| 2. Resto de P0 | 23 min | Rechazar, devolver, equipos, tablero, historial, `movimientos` | Rechazo, devolución, equipos, tablero, historial, "sin permiso" | Los CA de HU-002 a HU-008 tienen prueba |
| 3. Endurecer | 15 min | Simultáneas, permisos por ruta, límite de intentos, carga y reinicio | 360 y 1280 px, teclado, cargando, vacío, error y reintento | CA-31 a CA-37, CAP-03 y CAP-04 con evidencia |
| 4. P1 | 8 min | HU-013 | HU-013 | CA-46 a CA-48, o declarado como no hecho |
| 5. Entrega | 15 min | README, informe por CA, revisión de secretos | Correcciones | HU-012 y arranque limpio repetido |

Suman 98 minutos. Los 18 restantes cubren la revisión de este plan, las decisiones y los imprevistos.

- **En paralelo:** cada lado trabaja solo con `contrato/openapi.yaml`. El frontend usa los ejemplos del contrato hasta que la ruta real exista. La tanda 0 raíz (`compose.yml`, `Dockerfile`, `db/`) es del backend.
- **Punto de control:** si la tanda 1 no está cerrada en el minuto 50 del proyecto, HU-013 se aplaza de inmediato.

**Qué recortar primero:** 1) HU-013: daños y botón "habilitar"; 2) de HU-013 quedan al final CA-47 y CA-48, que son dos condiciones del backend. Las reglas, sus pruebas y las protecciones de seguridad no se recortan.

## Pruebas obligatorias
- **Reglas**, con el ID en el nombre: RN-01 (día compartido, día siguiente), RN-02 (límite - 1, límite), RN-03 (6, 7 y 8 días), RN-04 (vence hoy, venció ayer).
- **Simultáneas contra PostgreSQL:** dos aprobaciones que se cruzan; dos aprobaciones de equipos distintos con un solo cupo del mismo estudiante; dos decisiones de la misma solicitud; aprobar mientras se desactiva el equipo (P1).
- **La base sola:** insertar por SQL dos aprobados que se cruzan falla.
- **Permisos:** una tabla recorre todas las rutas sin sesión (401), con el otro perfil (403), sin CSRF (403) y con datos ajenos o inexistentes (404).
- **Sesión:** vencida, cerrada e intentos agotados (429).

## Riesgos
| Riesgo | Qué se hace |
|---|---|
| El tiempo: 12 de 13 historias son P0 | Punto de control del minuto 50 y orden de recorte |
| Poca memoria en el equipo (1,6 GB libres) | Dos contenedores con límite; en desarrollo solo la base va en Docker |
| Docker falló antes en este equipo por directivas del dominio | Descargar las dos imágenes al aprobar el plan; con Docker caído no hay demostración |
| TypeScript 7 y React Router 8 son versiones mayores recientes | Se comprueban en la tanda 0; si algo no es compatible, se avisa antes de cambiar la versión |
| Finales de línea de Windows en archivos que lee Linux | `.gitattributes` con LF; el inicio de la base es `.sql`, no un script de consola |
| `pg` convierte `date` en fecha con hora y puede correr un día | Leer `date` como texto en el conector; prueba específica |
| Borrar solo uno de los dos volúmenes deja la clave desalineada | El README indica `docker compose down -v`, que borra ambos |

## Versión 1.1: controles y trazabilidad
Pedida por la persona a cargo el 30/12/2026. Las funciones, las reglas y la tecnología no cambian. El detalle y los criterios están en [el backlog](scrum/BACKLOG.md#tareas-técnicas-de-la-versión-11).

| Orden | Tarea | Por qué en ese orden |
|---|---|---|
| 1 | TEC-01 Bitácora | Es independiente y muestra cómo se tomaron las decisiones |
| 2 | TEC-02 Análisis estático | El pipeline lo necesita sin avisos |
| 3 | TEC-06 Capas | Se corrige con el análisis ya activo y las 127 pruebas como red |
| 4 | TEC-05 Wiki por regla | El control de documentos comprobará que existe cada página |
| 5 | TEC-03 Pipeline y controles | Repite en una máquina limpia lo que ya pasa en local |
| 6 | TEC-04 Reglas del agente | Copia los comandos que ya se probaron |
| 7 | TEC-07 Cierre | Verificación independiente en una copia limpia, y versión |

**Fuera de alcance:** funciones nuevas, cambiar de tecnología y reescribir el historial de Git. Los tres commits grandes de la versión 1.0 se quedan como están; desde la 1.1 cada tarea tiene su rama y cada commit un propósito.
