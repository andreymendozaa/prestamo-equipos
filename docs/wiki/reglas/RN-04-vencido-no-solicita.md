# RN-04 — Con un préstamo vencido no se solicita otro equipo

**HECHO** · Fuente: [REQ-001, línea 30](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md).
**DECISIÓN** (S-10 y T-04, aprobados con el plan): vence al día siguiente de la fecha pactada, con la hora de `America/Bogota`. Se revisa al solicitar, no al aprobar.

| Caso | Resultado |
|---|---|
| Debía devolver hoy | Puede solicitar |
| Debía devolver ayer | 409 `PRESTAMO_VENCIDO` |
| Registra la devolución del vencido | Puede solicitar de nuevo |
| Vencido y además en el límite | Se informa el vencido, que es lo que debe resolver primero |

## Dónde se cumple
- **Dominio:** `estaVencido` y `revisarSolicitud` en [prestamos.ts](../../../backend/src/dominio/prestamos.ts).
- **Hoy:** lo da [reloj.ts](../../../backend/src/reloj.ts); ninguna consulta usa la fecha del servidor de base de datos.
- **Interfaz:** [Solicitar.tsx](../../../frontend/src/paginas/estudiante/Solicitar.tsx) lo advierte antes de enviar.

## Qué la demuestra
- [Dominio](../../../backend/pruebas/dominio/prestamos.test.ts): vence hoy y venció ayer.
- [API](../../../backend/pruebas/api/prestamos.test.ts): CA-11. [Devolver y volver a solicitar](../../../backend/pruebas/api/administracion.test.ts): S-04.

## Relacionadas
[Estados del préstamo](../conceptos/estados-del-prestamo.md) · [RN-02](RN-02-limite-de-activos.md) · [RF-05](RF-05-devolucion-con-estado.md) · [Decisiones](../decisiones.md)
