# seguridad · Revisión de seguridad de la aplicación

Inicio: 2026-12-29 15:51 · Fin: 2026-12-29 15:54

### 15:51 · Encargo del orquestador

Proyecto propio y local de la persona a cargo: . (Fastify + React + PostgreSQL). Revisión defensiva antes de entregar. No corrijas nada.
Lee docs/wiki/arquitectura.md (sección Seguridad), contrato/openapi.yaml, backend/src/http/*, backend/src/casos/*, backend/src/datos/*, backend/src/app.ts, servidor.ts, config.ts, frontend/src/api y sesion, compose.yml, Dockerfile, db/*.
Aplicación en marcha: http://127.0.0.1:8080 (Docker). Usuarios encargado@example.com y estudiante1..9@example.com; la clave local se obtiene con `docker compose exec -T app cat /secretos/clave_demo` desde un guion (no la imprimas; en Git Bash usa MSYS_NO_PATHCONV=1).
Comprueba con peticiones reales, solo contra 127.0.0.1:8080: permisos por perfil y datos ajenos (404), CSRF, atributos de la cookie, cierre y vencimiento de sesión, sesión fijada, límite de intentos (usa un correo inventado como prueba-seguridad@example.com, NO bloquees los usuarios de prueba), entradas maliciosas (inyección SQL y HTML en motivo, nombre, código y filtros), campos de más, ids raros, encabezados y CSP, errores sin detalles, archivos estáticos (rutas con ../, acceso a código o secretos), registros sin datos personales, puertos publicados, usuario del contenedor, y que ninguna excepción o cuenta especial salte las reglas (RN-05 fue descartada). Además: `npm audit --omit=dev` en backend y frontend, y búsqueda de secretos en el repositorio y su historial.
Límites: deja los datos de demostración como estaban (si necesitas escribir, limítate a crear una solicitud con estudiante9 y rechazarla, y dilo; el historial no se puede borrar). No detengas contenedores, no hagas pruebas de carga, no leas archivos .env, no edites archivos. Otro agente trabaja en frontend/ a la vez. Muy poca RAM.
Minutos disponibles: 10. Respuesta: menos de 35 líneas; hallazgos por gravedad con archivo:línea, cómo se reproduce y arreglo propuesto; luego lo comprobado que está bien y lo que no se pudo verificar. No infles la lista.

<details><summary>8 acciones</summary>

- 15:51 Bash: Muestra estructura, contenedores y sección de seguridad
- 15:51 Bash: Lee la capa HTTP y la configuración
- 15:51 Bash: Lee casos de uso y acceso a datos
- 15:51 Bash: Lee los casos de uso
- 15:51 Bash: Lee el acceso a datos y los guiones de base
- 15:51 Bash: Lee cliente web, migraciones, alertas y rutas del contrato
- 15:51 Bash: Audita dependencias, historial de Git y contenedores
- BLOQUEADO: PreToolUse:Bash hook error: [agente-dev] Los archivos .env no se leen, copian ni versionan desde la IA. Usa scripts/crear-env.ps1.

</details>

### 15:52 · Agente

El gancho del proyecto bloqueó la auditoría porque el comando nombraba esos archivos. La repito sin ellos y aparte ejecuto las pruebas HTTP.

<details><summary>4 acciones</summary>

- 15:52 Bash: Audita dependencias, nombres del historial y contenedores en solo lectura
- 15:52 Bash: Ejecuta las pruebas de seguridad contra la aplicación local
- 15:53 Bash: Busca secretos por ubicación, revisa registros y reglas de acceso a la base
- 15:54 Bash: Confirma falsos positivos y que la imagen coincide con el código

</details>

### 15:54 · Entrega

Revisión de seguridad de prestamo-equipos (29/12/2026). El `backend/src` de la imagen en marcha es idéntico al del repositorio. No hay hallazgos altos ni medios.

**HALLAZGO (1, bajo)**
**B-1. La aplicación puede leer la clave del superusuario de PostgreSQL.** `db/generar-secretos.sh:14` (`chmod 444 /secretos/*`) y `compose.yml:58` (monta el volumen completo en `app`).
- Abuso: exige haber logrado antes ejecutar código en el contenedor `app` o leer sus archivos; no encontré cómo. Con esa clave se entraría a `db` como `postgres` (superusuario), y el rol limitado `prestamos_app` dejaría de proteger. Contradice `docs/wiki/arquitectura.md:63`.
- Reproducir: `docker compose exec app test -r /secretos/clave_postgres` da éxito como `node` (uid 1000). `pg_hba` acepta a cualquier rol por red con clave. No la usé para conectarme.
- Arreglo mínimo (sin probar): tras la línea 14, `chown postgres /secretos/clave_postgres && chmod 400 /secretos/clave_postgres`. Ajustar también `arquitectura.md:71`.
- Prueba: el mismo `test -r` debe fallar, y el arranque desde volúmenes vacíos debe quedar `healthy`.

**Solo si se publica fuera de este equipo (hoy no es un hallazgo)**
- `COOKIE_SEGURA=true` con HTTPS (ya documentado).
- El límite de intentos usa `req.ip` (`rutas-sesion.ts:13`) sin `trustProxy`. Tras un proxy todos comparten origen: 5 fallos ajenos bloquearían 15 minutos a cualquier correo conocido.
- La semilla crea al encargado y a los 9 estudiantes con la misma clave (aleatoria por instalación).

**COMPROBADO CON PETICIONES REALES, BIEN**
- Permisos: probé 17 operaciones protegidas sin sesión (401) y 16 con el perfil equivocado (403); las otras 3 del contrato son públicas a propósito. No hay rutas de más. Las variantes de URL, HEAD y el método suplantado no saltan el control.
- Datos ajenos: 17 de 17 préstamos ajenos dan 404, igual que uno inexistente. El catálogo no revela nombres de estudiantes.
- Sesión: cookie HttpOnly, SameSite=Strict, 8 h. La sesión fijada no sirve; reentrar o salir invalida la anterior. Hash Argon2id (19 MiB, t=2) en los 10 usuarios.
- Inicio: mismo mensaje exista o no el correo. El sexto intento da 429 con `Retry-After`; ni las mayúsculas ni `X-Forwarded-For` lo evitan.
- CSRF: sin token o con el de otra sesión, 403 (también al salir). Sin CORS; `text/plain` y formularios se rechazan.
- Entradas: inyección SQL, HTML en código, ids raros, campos de más, `__proto__`, JSON roto y 70 KB dan 400 sin detalles internos. Todo el SQL usa parámetros. El motivo con HTML se guarda literal y sale como JSON.
- Navegador: CSP sin scripts en línea, `nosniff`, `X-Frame-Options`, `no-store` en la API. El token CSRF vive solo en memoria; sin `dangerouslySetInnerHTML` ni `localStorage`.
- Archivos: 12 rutas (`../`, codificadas, `/secretos`, `/.git`) devuelven solo `index.html`. Sin mapas de código.
- Contenedores: `app` corre como `node`, sin privilegios y con el código no escribible. Solo publica `127.0.0.1:8080`; la base no publica puerto.
- Registros: sin correos, nombres, cookies, parámetros ni claves.
- Secretos: la búsqueda por patrones en todo el historial dio solo 2 falsos positivos. Las claves de demostración y de la aplicación no están en Git, registros ni paquete web.
- `npm audit --omit=dev`: 0 vulnerabilidades en backend y en frontend.
- Alertas: RN-05 no llegó al código. Solo existen los 10 usuarios de la semilla y todo préstamo tiene movimiento. El límite activo es 3.

**DATOS QUE DEJÉ**
- Solicitud id 21 (estudiante9, POR-04), rechazada, con 2 movimientos. **Su motivo contiene texto de ataque** ("Prueba de seguridad <img src=x onerror=alert(1)> '; DROP TABLE prestamos;--") y se verá en sus préstamos y en los del encargado. Para una demostración limpia habría que recrear los datos; eso lo decide la persona.
- Un intento de crear un equipo se revirtió: no quedó equipo, pero el próximo id saltará un número. Cerré mis sesiones y no bloqueé usuarios de prueba.

**NO VERIFICADO**
- Vencimiento real a las 8 h: hay una prueba automática (`backend/pruebas/api/sesion.test.ts:58`) que leí, pero no ejecuté.
- El escape del HTML en un navegador real: solo por código. Conviene abrir "Mis préstamos" de estudiante9 y ver el motivo como texto.
- Tiempo de respuesta con correo existente o inexistente: una sola muestra del existente (40 ms frente a 22-34 ms), no concluyente; el código sí verifica un hash de relleno.
- El contenido de `.env.example` y el de cualquier `.env` (el gancho del proyecto y el encargo lo impiden). En el historial solo aparece `.env.example`.
- Los cambios de `frontend/` sin confirmar del otro agente: el paquete web probado puede no incluirlos.

SEGURIDAD: PASS (0 altos, 0 medios, 1 bajo)
