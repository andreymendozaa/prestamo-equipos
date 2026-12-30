# RF-05 — La devolución registra cómo llegó el equipo

**HECHO** · Fuente: [REQ-001, línea 22](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md).
**DECISIÓN** (S-06, aprobada con el plan): los estados son "Bueno" y "Con daños". Con daños no se presta hasta que el encargado lo habilite.

| Caso | Resultado |
|---|---|
| Sin estado del equipo | 400 junto al campo; no se guarda |
| A tiempo, el día que vence, vencido o antes de empezar | Pasa a DEVUELTO con fecha y estado |
| Pendiente, rechazado o ya devuelto | 409 `ESTADO_NO_PERMITE` |
| Dos devoluciones a la vez | Solo una se registra |
| "Bueno" sobre un equipo marcado con daños | No quita la marca: solo la quita "Habilitar" |

Devolver antes libera los días restantes y el cupo del estudiante (S-04).

## Dónde se cumple
- **Backend:** esquema `devolucion` en [esquemas.ts](../../../backend/src/http/esquemas.ts) y `devolver` en [casos/prestamos.ts](../../../backend/src/casos/prestamos.ts).
- **Base de datos:** restricción `prestamos_devolucion` en [001_inicial.sql](../../../backend/migraciones/001_inicial.sql).
- **Interfaz:** [Devolver.tsx](../../../frontend/src/paginas/encargado/Devolver.tsx).

## Qué la demuestra
- [administracion.test.ts](../../../backend/pruebas/api/administracion.test.ts): CA-19, CA-20, CA-21 y CA-46.
- [tablero.test.tsx](../../../frontend/pruebas/tablero.test.tsx): CA-19, CA-20 y CA-21.

## Relacionadas
[Disponibilidad](../conceptos/disponibilidad.md) · [RN-04](RN-04-vencido-no-solicita.md) · [RN-02](RN-02-limite-de-activos.md)
