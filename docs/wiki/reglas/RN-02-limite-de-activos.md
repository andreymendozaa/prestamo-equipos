# RN-02 — Máximo 3 préstamos activos por estudiante

**DECISIÓN** de la persona a cargo, 29/12/2026 (alerta [A-004](../../requisitos/ALERTAS.md)) · Fuentes: [REQ-001, líneas 28 y 51](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md).

El documento se contradice: la regla numerada dice 3 y la nota final dice 2. Rige **3**, por ser la regla numerada, en un solo valor configurable: `LIMITE_PRESTAMOS_ACTIVOS`.

"Activo" es [aprobado sin devolver](../conceptos/estados-del-prestamo.md), incluidos los futuros y los vencidos. Las pendientes no cuentan.

| Caso (límite 3) | Resultado |
|---|---|
| Tiene 2 activos y solicita | Se crea |
| Tiene 3 activos y solicita | 409 `LIMITE_PRESTAMOS` |
| Tenía 2 al solicitar y 3 al aprobarle | 409 al aprobar: se cuenta de nuevo |
| Dos aprobaciones a la vez con un solo cupo | Solo una se aprueba |

## Dónde se cumple
- **Dominio:** `revisarSolicitud` y `revisarAprobacion` en [prestamos.ts](../../../backend/src/dominio/prestamos.ts).
- **Transacción:** se bloquea la fila del estudiante antes de contar, en [casos/prestamos.ts](../../../backend/src/casos/prestamos.ts).
- **Valor:** [config.ts](../../../backend/src/config.ts) y `compose.yml`. No hay restricción en la base porque el límite puede cambiar.
- **Interfaz:** [Solicitar.tsx](../../../frontend/src/paginas/estudiante/Solicitar.tsx) avisa con el límite que envía el backend.

## Qué la demuestra
- [Dominio](../../../backend/pruebas/dominio/prestamos.test.ts): límite menos uno, en el límite y límite configurado en 2.
- [API](../../../backend/pruebas/api/prestamos.test.ts): CAP-01 al solicitar y al aprobar, y las dos aprobaciones simultáneas.

## Relacionadas
[RN-04](RN-04-vencido-no-solicita.md), que se revisa antes · [Decisiones](../decisiones.md) · [Dónde chocan dos personas](../arquitectura.md)
