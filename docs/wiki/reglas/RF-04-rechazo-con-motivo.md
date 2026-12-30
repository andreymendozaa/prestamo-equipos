# RF-04 — El encargado aprueba o rechaza, y el rechazo lleva motivo

**HECHO** · Fuente: [REQ-001, línea 21](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md).

| Caso | Resultado |
|---|---|
| Motivo vacío, ausente o solo espacios | 400 junto al campo; no se guarda |
| Motivo de hasta 500 caracteres | Pasa a RECHAZADO; el estudiante lo ve en su historial |
| La solicitud ya fue decidida | 409 `ESTADO_NO_PERMITE`; no cambia |
| Aprobar y rechazar a la vez | Queda una sola decisión |
| La fecha de devolución pedida ya pasó | No se aprueba (T-03): se rechaza con motivo |

## Dónde se cumple
- **Backend:** esquema `rechazo` en [esquemas.ts](../../../backend/src/http/esquemas.ts); `aprobar` y `rechazar` en [casos/prestamos.ts](../../../backend/src/casos/prestamos.ts).
- **Base de datos:** restricción `prestamos_rechazo` en [001_inicial.sql](../../../backend/migraciones/001_inicial.sql).
- **Interfaz:** [Solicitudes.tsx](../../../frontend/src/paginas/encargado/Solicitudes.tsx) y [MisPrestamos.tsx](../../../frontend/src/paginas/estudiante/MisPrestamos.tsx).

## Qué la demuestra
- [prestamos.test.ts](../../../backend/pruebas/api/prestamos.test.ts): CA-14, CA-16 y CA-18.
- [encargado.test.tsx](../../../frontend/pruebas/encargado.test.tsx) y [estudiante.test.tsx](../../../frontend/pruebas/estudiante.test.tsx): CA-16 y CA-29.

## Relacionadas
[RN-01](RN-01-sin-cruces.md) · [RN-02](RN-02-limite-de-activos.md) · [Estados del préstamo](../conceptos/estados-del-prestamo.md)
