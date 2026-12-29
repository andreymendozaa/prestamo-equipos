# Uso de IA en este proyecto

Registro para que quien revise sepa qué hizo la IA y qué decidió una persona.

## Tratamiento de la información recibida
- El documento original se leyó con un script local que tapa credenciales y datos personales antes de que la IA lo vea.
- Resultado: `docs/requisitos/INFORME_SEGURIDAD.md`.
- Pedidos extraños y su decisión: `docs/requisitos/ALERTAS.md`.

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
