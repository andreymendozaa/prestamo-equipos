# Decisiones

Quién propuso y quién decidió está en [USO_DE_IA](../USO_DE_IA.md). Las alertas citadas están en [ALERTAS](../requisitos/ALERTAS.md).

| Fecha | Decisión | Motivo | Alternativa descartada | Aprobó |
|---|---|---|---|---|
| 2026-12-29 | TypeScript con Fastify, React y PostgreSQL 17 | Node ya instalado, poca memoria y restricción de exclusión para [RN-01](reglas/RN-01-sin-cruces.md) | Java con Spring Boot | Persona a cargo |
| 2026-12-29 | No construir [RN-05](reglas/RN-05-cuenta-oculta.md) (A-003) | Contradice RN-01 y RF-07 y elimina la trazabilidad | Permiso de prioridad visible | Persona a cargo |
| 2026-12-29 | Límite de 3 préstamos activos (A-004), configurable | Es la regla numerada [RN-02](reglas/RN-02-limite-de-activos.md) | 2, según la nota final | Persona a cargo |
| 2026-12-29 | Metas medibles en lugar de RNF-03 (A-005) | 100 % y 1 ms mundial no se pueden cumplir ni demostrar | Dejar la meta original | Persona a cargo |
| 2026-12-29 | Diseño de línea de tiempo | Muestra ocupación, atrasos y cruces de un vistazo | — | Persona a cargo |
| 2026-12-29 | Clave de los usuarios de prueba generada al arrancar | No queda en el repositorio | Clave fija en el README | Persona a cargo |
| 2026-12-29 | Los 7 días incluyen inicio y devolución (S-02) | Evita dos interpretaciones de la misma regla | Contar 7 días después del inicio, en [RN-03](reglas/RN-03-maximo-7-dias.md) | Persona a cargo, con el plan |
| 2026-12-29 | Vence al día siguiente y se revisa al solicitar (S-10, T-04) | El día pactado todavía puede devolver a tiempo | Revisarlo también al aprobar, en [RN-04](reglas/RN-04-vencido-no-solicita.md) | Persona a cargo, con el plan |
| 2026-12-29 | Repositorios públicos | El documento es inventado, para practicar | Privados, como proponía la IA | Persona a cargo |
| 2026-12-30 | Versión 1.1: controles y trazabilidad, sin funciones nuevas | La revisión de la 1.0 halló que nada bloqueaba un cambio malo | Reescribir la aplicación desde cero | La persona a cargo pidió la mejora; la IA eligió conservar el código ya verificado |
