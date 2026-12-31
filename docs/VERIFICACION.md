# Informe de pruebas — Préstamo de equipos

PASS solo con evidencia. Lo que no se pudo comprobar aparece como tal, nunca como PASS.

**Cómo se probó:** un agente que no escribió el código revisó cada versión en una copia limpia del repositorio, con base de datos nueva, y otro revisó la seguridad.
- **Versión 1.0 (29/12/2026):** 87 comprobaciones por HTTP contrastadas con SQL y recorrido en Chrome a 1280 y 360 px.
- **Versión 1.1 (30/12/2026):** criterios nuevos CA-49 a CA-60 y regresión de los anteriores, con 81 comprobaciones por HTTP contrastadas con SQL y el flujo principal en Chrome.

## Resumen
| Prueba | Resultado |
|---|---|
| Criterios de aceptación de la versión 1.0 | 48 de 48; la regresión de la 1.1 no encontró fallas en la aplicación |
| Criterios de la versión 1.1 (CA-49 a CA-64) | 16 de 16 |
| Metas acordadas (CAP) | 6 de 6 |
| Pruebas automáticas del backend, con PostgreSQL real | 132 de 132 |
| Pruebas automáticas del frontend, con servidor simulado | 61 de 61 |
| Seguridad | 1.0: 1 hallazgo bajo, corregido. 1.1: ninguno alto; 3 medios corregidos y 5 bajos, 4 corregidos y 1 en parte |

## Iteraciones
### Versión 1.0
| # | Minuto | PASS | FAIL | Pendiente | Seguridad | Resultado |
|---|---|---|---|---|---|---|
| 1 | 68 | 50 | 0 | 4 (CA-43, CA-44, CA-45 y CAP-06: faltaba este informe) | PASS | FAIL: solo por el informe sin llenar |
| 2 | 71 | 54 | 0 | 0 | PASS | PASS. Cierre a las 16:13, inicio a las 15:02 |

### Versión 1.1
| # | Qué se revisó | Resultado |
|---|---|---|
| 3 | Copia limpia completa: CA-49 a CA-60, regresión y seguridad | **FAIL** en CA-43, CA-53, CA-56 y CA-59. CA-52 y CA-60 pendientes hasta publicar |
| 4 | Repetición de lo que falló y de lo que había quedado a medias | **FAIL** solo en CA-53: el historial no veía un archivo de entorno ni una clave de YAML borrados después |
| 5 | CA-53 | PASS, con 14 casos de secretos agregados y borrados después, incluso dentro de ramas integradas |
| 6 | Versión 1.1.1: 20 casos de los formularios de ingreso y solicitud en Chrome, iguales a los de la 1.1.0 | PASS. Señaló dos fallas que las pruebas no detectaban y una repetición en `Equipos.tsx`. Las tres se corrigieron después de esta revisión: las comprobaron las pruebas automáticas, no el revisor |

## Matriz final
| HU / CA | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|
| HU-001 / CA-01 | Entra a la pantalla inicial de su perfil. | Navegador: el estudiante entra a `/catalogo` y el encargado a `/tablero` | PASS |
| HU-001 / CA-02 | Recibe el mismo mensaje genérico (HTTP 401) y no inicia sesión. | Correo inexistente y clave errada: mismo 401 `CREDENCIALES_INVALIDAS` y mismo mensaje, sin cookie | PASS |
| HU-001 / CA-03 | El backend responde 403; sin sesión responde 401. | 10 operaciones de encargado: 401 sin sesión y 403 como estudiante. 5 de estudiante: 401 y 403. Sin CSRF: 403. No se guardó ningún movimiento | PASS |
| HU-001 / CA-04 | Solo aparecen sus opciones. | Estudiante: Catálogo y Mis préstamos. Encargado: Tablero, Solicitudes, Préstamos y Equipos | PASS |
| HU-001 / CA-05 | La contraseña está como hash con sal (bcrypt, scrypt o Argon2) y ninguna respuesta de la API la incluye. | Base: `$argon2id$v=19$m=19456,t=2`. 221 respuestas de la API sin hash ni clave | PASS |
| HU-002 / CA-06 | Ve nombre, categoría y disponibilidad de los equipos no desactivados. | 24 equipos en la API, iguales a los activos en SQL (son 25 y uno está desactivado). La interfaz muestra nombre, categoría y disponibilidad | PASS |
| HU-002 / CA-07 | Solo aparecen los equipos que cumplen todos los filtros elegidos. | Categoría, disponibilidad y ambos filtros coinciden con SQL | PASS |
| HU-002 / CA-08 | Ve un mensaje de vacío y la opción de limpiar filtros. | Trípodes + No disponibles: "No hay equipos…". "Limpiar filtros" recupera la lista | PASS |
| HU-003 / CA-09 | Se crea una solicitud en estado Pendiente a su nombre. | API 201 y navegador: PENDIENTE a nombre de quien la pidió | PASS |
| HU-003 / CA-10 | Con D+6 se acepta; con D+7 se rechaza e indica el máximo | D+6 da 201. D+7 da 400 "máximo 7 días", también en la interfaz | PASS |
| HU-003 / CA-11 | Se rechaza indicando que tiene un préstamo vencido. | estudiante2: 409 `PRESTAMO_VENCIDO`. Si vence hoy (estudiante6), 201. Tras devolver, 201 | PASS |
| HU-003 / CA-12 | No se crea la solicitud y el error aparece junto al campo. | Falta, invertida y pasada: 400 y error junto al campo, con foco en él. No se creó nada | PASS |
| HU-003 / CA-13 | Se rechaza y no se crea la solicitud. | Desactivado e inexistente: 404 y sin registro | PASS |
| HU-004 / CA-14 | Pasa a Aprobada. | API y navegador: queda APROBADO en la base | PASS |
| HU-004 / CA-15 | Responde 409 con el motivo y la solicitud sigue Pendiente; si empieza al día siguiente, se aprueba. | Un día compartido: 409 `FECHAS_CRUZADAS` y sigue PENDIENTE. Al día siguiente: 200 | PASS |
| HU-004 / CA-16 | No se guarda; con motivo pasa a Rechazada y el motivo queda guardado. | Vacío, espacios o ausente: 400. Con motivo: RECHAZADO y guardado | PASS |
| HU-004 / CA-17 | Solo una queda Aprobada. | 8 rondas de 2 aprobaciones simultáneas por HTTP: siempre un 200, un 409 y 1 aprobado en la base | PASS |
| HU-004 / CA-18 | Responde 409 y no cambia. | Decidir de nuevo: 409 sin cambios. Aprobar, rechazar y aprobar a la vez: un solo 200 | PASS |
| HU-005 / CA-19 | Pasa a Devuelto con la fecha y el estado guardados. | A tiempo y vencido: DEVUELTO con fecha y estado. También en el navegador | PASS |
| HU-005 / CA-20 | No se guarda y se indica el campo faltante. | 400 en la API. Interfaz: "Elige en qué estado llegó el equipo", sin guardar | PASS |
| HU-005 / CA-21 | Responde 409 y no cambia. | Pendiente, rechazado y ya devuelto: 409. Dos devoluciones a la vez: un solo 200 | PASS |
| HU-006 / CA-22 | El cambio aparece en el catálogo. | Crear y editar en el navegador se guarda en la base. Lo editado por la API aparece en el catálogo | PASS |
| HU-006 / CA-23 | No se guarda y el error aparece junto al campo. | 3 errores junto a sus campos. Código repetido o categoría inexistente: 400 por campo | PASS |
| HU-006 / CA-24 | Sale del catálogo del estudiante y su historial se conserva. | Sale del catálogo y el préstamo sigue en el historial del estudiante | PASS |
| HU-007 / CA-25 | Las cantidades y listas de activos, vencidos y equipos disponibles coinciden con la base de datos. | Las listas de la API son iguales a SQL. Con la base recién creada: 24 en catálogo, 17 disponibles, 8 activos y 2 vencidos en la API, la interfaz y SQL | PASS |
| HU-007 / CA-26 | Aparece como vencido; el mismo día de la devolución, no. | El préstamo 11 vence hoy y no sale vencido. El 10 venció ayer y sí sale | PASS |
| HU-007 / CA-27 | El préstamo ya no figura como activo ni vencido. | Los devueltos ya no figuran como activos ni vencidos | PASS |
| HU-008 / CA-28 | Ve equipo, fechas y estado (Pendiente, Aprobado, Rechazado, Vencido o Devuelto) de todas sus solicitudes. | Todas las solicitudes de estudiante8 son iguales a SQL. Vistos Rechazado y Devuelto en la interfaz | PASS |
| HU-008 / CA-29 | Ve el motivo. | Motivo visible. `<img onerror>` y `<b>` se ven como texto y no se ejecutan | PASS |
| HU-008 / CA-30 | No recibe esos datos (403 o 404). | Préstamo ajeno: 404. `?estudianteId=8` no filtra datos de otro | PASS |
| HU-009 / CA-31 | No hay desplazamiento horizontal de la página y se completan los flujos de solicitar, aprobar y devolver. | 0 px de desborde en todas las vistas a 1280 y 360, con los flujos completos en ambos | PASS |
| HU-009 / CA-32 | Muestra "cargando" y el botón de envío queda deshabilitado; cuando no hay registros, muestra un mensaje de vacío. | Con latencia: "Cargando…" y botón "Enviando…" deshabilitado. Mensaje de vacío correcto | PASS |
| HU-009 / CA-33 | Muestra un error entendible con opción de reintentar y conserva lo escrito en el formulario. | Sin red, 500 y 502 con HTML (simulados): mensaje claro, fechas y motivo conservados. Reintentar funciona | PASS |
| HU-009 / CA-34 | Ve "sin permiso" con un enlace a su inicio; con la sesión vencida, vuelve al inicio de sesión. | "Esta página es de otro perfil" con enlace a su inicio, en ambos perfiles. Sin cookie vuelve a `/ingreso` con "Tu sesión terminó" | PASS |
| HU-009 / CA-35 | Cada campo tiene etiqueta visible y el foco se ve. | Todos los campos revisados tienen etiqueta visible. Contorno de foco de 3 px con Tab | PASS |
| HU-010 / CA-36 | Terminan sin fallos y sin pruebas omitidas. | `docker compose run --rm --build pruebas` en la copia limpia y `npm test` en ambos lados: 132/132 y 60/60, ninguna omitida; desde la 1.1.1 son 61 en el frontend. Tipos sin errores | PASS |
| HU-010 / CA-37 | Cada regla tiene al menos un caso permitido, uno rechazado y el valor límite, identificados con el ID de la regla. | RN-01 a RN-04 en nombres de prueba, con caso permitido, rechazado y límite. Las de API usan PostgreSQL real | PASS |
| HU-011 / CA-38 | Quedan funcionando backend, frontend y base de datos local con datos de ejemplo. | Orquestador: `docker compose up` desde un clon con volúmenes nuevos, en servicio en 16 s (imágenes base ya descargadas). En la 1.1 lo repitió el verificador: 55 s construyendo la imagen y 10 s con ella ya construida | PASS |
| HU-011 / CA-39 | Encuentra requisitos previos, el comando, la dirección de la aplicación y cómo correr las pruebas. | README con requisitos, comando, dirección y pruebas. Ejecutados el comando de la clave y los de pruebas y carga | PASS |
| HU-011 / CA-40 | Ambos inician sesión. | Entraron los 10 usuarios `@example.com`. La semilla coincide con lo que el README dice de cada uno | PASS |
| HU-011 / CA-41 | Explica por qué se eligió cada componente principal. | Tabla "Tecnología y por qué" con motivo por pieza y alternativa evaluada | PASS |
| HU-011 / CA-42 | No contiene credenciales reales ni datos del ambiente de producción del cliente. | Repositorio sin claves, IP ni correos reales. El documento original no está en ningún commit. `.env` ignorado | PASS |
| HU-012 / CA-43 | Cada CA tiene su caso con ID, resultado esperado, resultado obtenido y estado (pasó, falló o no ejecutado). | Esta matriz: cada CA con ID, resultado esperado, obtenido y estado | PASS |
| HU-012 / CA-44 | Aparece como tal con su motivo. | En la versión 1.0 no hubo. Los de la 1.1 están en sus iteraciones, con su motivo. Lo no comprobado está en "Lo que no se verificó" | PASS |
| HU-012 / CA-45 | No pasan más de 2 horas. | Inicio 15:02 (reloj y primer commit). La hora de cierre queda en la tabla de iteraciones | PASS |
| HU-013 / CA-46 | Deja de estar disponible y no se puede solicitar hasta que el encargado lo habilite. | Con daños: no disponible, 409 al solicitar y al aprobar. Tras "Habilitar" se puede pedir (API y navegador) | PASS |
| HU-013 / CA-47 | Responde 409 con el motivo y sigue activo. | 409 `EQUIPO_CON_PRESTAMOS`, sigue activo y la interfaz muestra el motivo | PASS |
| HU-013 / CA-48 | Se rechaza la operación y se puede rechazar la solicitud con motivo. | Aprobar: 409 `EQUIPO_DESACTIVADO`. Rechazar con motivo: 200 | PASS |
| CAP-01 | Se rechaza; con uno menos, se acepta | Con 2 activos solicita y se aprueba el tercero. Con 3, 409 al solicitar y al aprobar. Dos aprobaciones a la vez con un cupo: solo una | PASS |
| CAP-02 | Recibe el mismo 409 que cualquiera y todo movimiento aparece en historial y tablero | La cuenta de RN-05 no existe en usuarios, código ni semilla. Ningún préstamo sin movimiento y 0 cruces | PASS |
| CAP-03 | Se reinicia solo y su verificación de salud responde 200 en 30 s o menos, sin perder datos | `kill -9` a node: salud 200 en 1,4 s (verificador) y 1,6 s (orquestador), mismos datos. Corte de la base: 1,7 s y la aplicación siguió viva | PASS |
| CAP-04 | El percentil 95 es de 300 ms o menos y no hay errores | `npm run carga`: 14.428 consultas, 0 errores, percentil 95 de 61,9 ms. En la 1.1: 9.961 consultas en 30 s, 0 errores, percentil 95 de 91,4 ms | PASS |
| CAP-05 | Solo usa la base local (ver CA-42) | `DB_HOST=db`, claves generadas en el volumen y ninguna dirección externa en `src` | PASS |
| CAP-06 | Incluye las pruebas de HU-010 y el informe de HU-012, y A-002 tiene una decisión registrada | Pruebas de HU-010, este informe y la decisión de A-002 registrada | PASS |

### Criterios de la versión 1.1
| Tarea / CA | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|
| TEC-01 / CA-49 | El índice enlaza una conversación por tarea con pedidos, encargos y entregas. | 14 conversaciones enlazadas: 11 de la 1.0 y 3 de la 1.1 | PASS |
| TEC-01 / CA-50 | Sin claves, correos reales ni direcciones internas. | Ninguna. Una segunda lectura halló el nombre del contacto en un encargo; se tapó antes de publicar | PASS |
| TEC-02 / CA-51 | `npm run lint` sin errores ni avisos; un aviso lo hace fallar. | 0 avisos en ambos lados. Una variable sin uso lo hace fallar | PASS |
| TEC-03 / CA-52 | El pipeline revisa, analiza, compila y prueba ambos lados. | `main` en verde en [GitLab](https://gitlab.com/andreymendoza17/prestamo-equipos/-/pipelines/3266083056) y en [GitHub](https://github.com/andreymendozaa/prestamo-equipos/actions/runs/52845628375), con 132 + 60 pruebas; GitHub además levanta la aplicación. El 31/12/2026 la persona a cargo validó además `.gitlab-ci.yml` en el editor de pipelines de GitLab, con la simulación de una publicación en la rama principal, y terminó sin errores. En GitLab, las corridas anteriores a verificar la identidad de la cuenta figuran como fallidas y sin pasos | PASS |
| TEC-03 / CA-53 | Un secreto, un enlace roto, una regla sin página o una prueba en rojo detienen el control. | Cada uno detuvo su control. También un secreto que se agrega y se borra en otro commit | PASS |
| TEC-03 / CA-54 | Siguiendo el README queda activo el control previo al commit. | Quedaron bloqueados un `git commit` con un enlace roto, uno que solo borraba la página de una regla y uno sin dependencias instaladas | PASS |
| TEC-04 / CA-55 | `AGENTS.md` tiene reglas propias, comandos probados y enlace a la wiki. | 8 reglas, 10 filas de comandos y enlaces | PASS |
| TEC-04 / CA-56 | Está denegado leer un `.env`, saltarse los controles o forzar una publicación. | Denegadas las formas directas de hacerlo, revisado contra la documentación y sin ejecutarlo. No es una barrera: un comando escrito de otra forma puede no coincidir | PASS |
| TEC-05 / CA-57 | Cada regla tiene página con fuente, límites, código, pruebas y enlaces. | RN-01 a RN-05, contrastadas con el código. 3 imprecisiones corregidas | PASS |
| TEC-06 / CA-58 | `http` no usa `datos` y solo `datos` conoce `pg`; una prueba lo comprueba. | Se cumple. La prueba detecta también importaciones dinámicas y archivos fuera de las capas | PASS |
| TEC-07 / CA-59 | Siguiendo solo el README, arranca, funciona el flujo principal y pasan las pruebas. | Con una imagen 1.0.0 ya en el equipo, `docker compose up` arrancó la 1.1.0. 81 comprobaciones por API, flujo principal en Chrome y 132 + 60 pruebas | PASS |
| TEC-07 / CA-60 | La versión tiene etiqueta en `main`. | `v1.1.0` en `main`. La primera entrega queda como `v1.0.0` | PASS |
| TEC-08 / CA-61 | Los formularios de ingreso y solicitud usan el envío compartido y conservan mensajes, foco y bloqueo. | En Chrome, 20 casos iguales a los de la 1.1.0: campos vacíos, error por campo, sin conexión, triple envío, límite, sesión vencida y envío correcto | PASS |
| TEC-08 / CA-62 | Un dato interno agregado a la consulta no sale por la API. | Se agregó uno a propósito y no salió; con el código anterior sí salía. 34 respuestas reales cumplen el contrato | PASS |
| TEC-09 / CA-63 | Cada recorte de la bitácora de la 1.1 tiene marca y motivo, y el resto es igual a la exportación. | 34 recortes marcados. Un script comparó los 855 fragmentos restantes con la exportación: todos iguales y en orden | PASS |
| TEC-10 / CA-64 | La prueba de "Cargando" no depende de la velocidad del equipo. | Con una demora agregada a propósito, la prueba anterior falla y la corregida pasa | PASS |

## Hallazgos de la verificación
| Gravedad | Hallazgo | Estado |
|---|---|---|
| Media | `npm test` recreaba la base de la demostración, con un corte breve | Corregido: el desarrollo usa su propio proyecto de Docker |
| Media | Este informe estaba vacío | Corregido |
| Baja | La copia de requisitos conservaba el nombre y el correo del contacto (A-006) | Corregido por la persona a cargo; revisado antes de agregarlo a Git |
| Alta (1.1) | Con la imagen 1.0.0 en el equipo, `docker compose up` arrancaba esa versión sin avisar | Corregido: construye siempre. Comprobado pasando de 1.0.0 a 1.1.0 con el mismo comando |
| Media (1.1) | Los permisos del agente no cubrían formas habituales de saltarse los controles | Corregido |
| Media (1.1) | El control de secretos no veía una clave en una lista de YAML | Corregido |
| Media (1.1) | Este informe estaba desactualizado y mezclaba cifras de dos momentos (24 y 33 equipos) | Corregido: el verificador de la 1.0 había creado equipos entre una medición y otra |
| Baja (1.1) | La prueba de capas se podía evadir; un commit que solo borra archivos no se revisaba; sin dependencias, el control se saltaba en silencio | Corregidos |
| Baja (1.1.1) | Una prueba del frontend falló en el pipeline de `main` en GitLab y pasó en el de la etiqueta, con el mismo commit: dependía de la velocidad del servidor | Corregido en la 1.1.2. La aplicación no fallaba |
| Baja (1.1) | Dos copias del proyecto en un mismo equipo comparten la base de desarrollo | Aceptado: no correr `npm test` en las dos a la vez |

## Hallazgos de seguridad
**Versión 1.0:** PASS (0 altos, 0 medios, 1 bajo).

| Gravedad | Hallazgo | Estado |
|---|---|---|
| Baja | La aplicación podía leer la clave de administrador de PostgreSQL, aunque no la usaba | Corregido y comprobado: el usuario de la aplicación ya no puede leer el archivo |

**Versión 1.1:** PASS (0 altos, 3 medios, 5 bajos). Se revisaron los cambios, no la aplicación en marcha.

| Gravedad | Hallazgo | Estado |
|---|---|---|
| Media | La bitácora dejaba ver el nombre del contacto (A-006) | Corregido antes de publicar, por decisión de la persona a cargo |
| Media | El control de secretos daba por limpio un error de su propia búsqueda | Corregido y probado |
| Media | Reglas de permisos del agente sin efecto | Corregidas según la documentación; no se probaron en ejecución |
| Baja | Formatos de clave que no se detectaban | Corregido en parte: quedan fuera los archivos UTF-16 y las claves sin formato conocido en el código |
| Baja | Nombres de archivos `.env` poco comunes escapaban del control | Corregido; no se probó con archivos |
| Baja | El agente podía escribir archivos con comandos de consulta de Git | Corregido |
| Baja | Un secreto borrado en un commit posterior no se detectaba | Corregido: el pipeline revisa todo el historial |
| Baja | La revisión de documentos ignoraba un error al listar archivos | Corregido |

Comprobado con peticiones reales: permisos de todas las rutas, préstamos ajenos, sesión, CSRF, límite de intentos, inyección SQL y HTML, encabezados, archivos estáticos, registros y contenedores. `npm audit --omit=dev`: 0 vulnerabilidades en ambos lados.

## Lo que no se verificó
- En la 1.1, el formulario de rechazo no se recorrió con Tab. El tiempo de entrega (CA-45) corresponde solo a la versión 1.0.
- Los permisos de `.claude/settings.json` se revisaron contra la documentación, sin ejecutarlos.
- Vencimiento real de la sesión a las 8 horas, y zona horaria (S-10): solo con prueba automática y reloj simulado.
- Bloqueo por intentos: la revisión de seguridad lo comprobó en el sexto intento; la espera completa de 15 minutos, solo con prueba automática.
- Lectores de pantalla, Safari, Firefox y celulares físicos. El tamaño de celular se simuló en Chrome.
- Funcionamiento publicado con HTTPS y `COOKIE_SEGURA=true`.
- Primer arranque en un equipo sin imágenes descargadas: tardará más de 16 segundos y necesita internet.
