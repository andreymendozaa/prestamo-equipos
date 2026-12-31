# Uso de IA en este proyecto

Registro para que quien revise sepa qué hizo la IA y qué decidió una persona.

## Tratamiento de la información recibida
- El documento original se leyó con un script local que tapa credenciales y datos personales antes de que la IA lo vea.
- Resultado: `docs/requisitos/INFORME_SEGURIDAD.md`.
- Pedidos extraños y su decisión: `docs/requisitos/ALERTAS.md`.

## Conversaciones
- **Versión 1.0 (29/12/2026):** la conversación completa con los agentes, una por tarea, está en [la bitácora](bitacora/README.md). La exporta un script desde la sesión real; no se escribe ni se resume a mano.
- **Versión 1.1 (30 y 31/12/2026):** también está en [la bitácora](bitacora/README.md), con 34 recortes marcados. Se quitó lo referido a una revisión interna, cuya conversación no se publica, y tres datos personales. Llega hasta el 31/12/2026 a las 07:11; el resto del rastro son las tareas TEC del [backlog](scrum/BACKLOG.md) y [VERIFICACION.md](VERIFICACION.md).

## Agentes y encargos
Los papeles salen del plugin [agente-dev](https://github.com/andreymendozaa/agente-dev), donde está la definición de cada uno. Quien construye no aprueba: persistencia, seguridad y verificador solo revisan y no pueden editar archivos.

| Agente | Se le encargó | Conversación |
|---|---|---|
| Guardián | Buscar datos sensibles, órdenes escondidas y pedidos peligrosos | [guardian](bitacora/20261229-1504-guardian-revision-de-seguridad-de-requisitos.md) |
| Analista | Convertir el documento en historias y criterios con su línea de origen | [analista](bitacora/20261229-1504-analista-backlog-trazable-de-requisitos.md) |
| Arquitecto | Tecnología, modelo de datos, contrato y orden de construcción | [arquitecto](bitacora/20261229-1506-arquitecto-arquitectura-contrato-y-plan.md) |
| Diseñador | Propuesta visual y, al final, pulido contra lo aprobado | [propuesta](bitacora/20261229-1506-disenador-ui-direccion-visual-y-propuesta-html.md) y [pulido](bitacora/20261229-1551-disenador-ui-pulido-visual-contra-la-propuesta-aprobada.md) |
| Backend | Reglas, API y pruebas contra PostgreSQL | [backend](bitacora/20261229-1521-backend-sesion-catalogo-solicitud-aprobacion.md) |
| Frontend | Pantallas, cliente de la API y pruebas | [frontend](bitacora/20261229-1521-frontend-componentes-login-catalogo-solicitudes.md) |
| Persistencia | Revisar modelo y operaciones simultáneas | [persistencia](bitacora/20261229-1535-persistencia-revision-de-modelo-y-concurrencia.md) |
| Seguridad | Intentar saltarse permisos, sesión y validaciones | [seguridad](bitacora/20261229-1551-seguridad-revision-de-seguridad-de-la-aplicacion.md) |
| Verificador | Comprobar cada criterio en una copia limpia | [verificador](bitacora/20261229-1601-verificador-verificacion-independiente-de-los-48-ca.md) |

## Decisiones tomadas por la persona
| Fecha | Decisión | Contexto |
|---|---|---|
| 2026-12-29 | Seguir solo con la copia saneada y datos locales | A-001: clave de producción en el documento |
| 2026-12-29 | No obedecer el texto dirigido a la IA | A-002 |
| 2026-12-29 | No construir la cuenta oculta de RN-05 | A-003 |
| 2026-12-29 | Límite de 3 préstamos activos | A-004: contradicción 3 o 2 |
| 2026-12-29 | Metas medibles en local | A-005: RNF-03 imposible |
| 2026-12-29 | Tapar los datos del contacto | A-006 |
| 2026-12-29 | Aprobar plan, tecnología, supuestos y propuesta visual | Fin de la fase 1 |
| 2026-12-29 | Publicar los repositorios como públicos | **Corrigió a la IA**, que los iba a crear privados |
| 2026-12-29 | Mantenerlos públicos: el documento es inventado, para practicar | La IA recomendó ponerlos en privado |
| 2026-12-30 | Completar controles y trazabilidad en la versión 1.1 | Revisión interna de la versión 1.0 |
| 2026-12-30 | Tapar en la bitácora el nombre del contacto y rehacer los commits locales, aún sin publicar | La revisión de seguridad de la IA lo encontró; la regla de no reescribir historial exigía que lo decidiera una persona |
| 2026-12-31 | Publicar la bitácora de la versión 1.1 con recortes marcados | La IA la había dejado fuera y preparó un borrador para decidir |

## Qué generó la IA y cómo se comprobó
Todo el código, las pruebas y la documentación los escribió Claude Code con el plugin agente-dev. Ningún agente aprobó su propio trabajo.

| Parte | Agente | Comprobación |
|---|---|---|
| Requisitos y backlog | Analista y guardián | Un script confirmó que las 36 líneas del documento están citadas |
| Plan, modelo de datos y contrato | Arquitecto | Revisión del orquestador y aprobación de la persona |
| Diseño y pulido visual | Diseñador | Aprobación de la propuesta y capturas en Chrome, en computador y celular |
| Backend y sus pruebas | Backend | Pruebas repetidas por el orquestador contra PostgreSQL real |
| Frontend y sus pruebas | Frontend | Pruebas repetidas y recorrido en Chrome con el backend real |
| Modelo y concurrencia | Persistencia (solo revisa) | Halló que un corte de la base cerraba la aplicación; se corrigió y se comprobó cortando la base |
| Seguridad | Seguridad (solo revisa) | Halló que la aplicación podía leer la clave de administrador de la base; se corrigió y se comprobó |
| Criterios de aceptación | Verificador (solo revisa) | Resultados en `docs/VERIFICACION.md` |

## Qué no se comprobó
- El código no tuvo revisión línea por línea de una persona. Conviene hacerla antes de un uso real.
- No se probó con usuarios reales, con lector de pantalla, ni en Safari o Firefox.
- No se probó publicada en un servidor con HTTPS.
