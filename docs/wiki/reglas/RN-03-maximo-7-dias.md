# RN-03 — Un préstamo dura máximo 7 días

**HECHO** · Fuente: [REQ-001, línea 29](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md).
**DECISIÓN** (supuesto S-02, aprobado con el plan): cuentan el día de inicio y el de devolución. La devolución máxima es inicio + 6.

| Caso | Resultado |
|---|---|
| Devolución el mismo día | 1 día: se acepta |
| Inicio + 6 | 7 días: se acepta |
| Inicio + 7 | 8 días: 400, con el máximo en el mensaje y junto al campo |

## Dónde se cumple
- **Dominio:** `MAX_DIAS_PRESTAMO` y `revisarFechas` en [prestamos.ts](../../../backend/src/dominio/prestamos.ts); `diasDelRango` en [fechas.ts](../../../backend/src/dominio/fechas.ts).
- **Base de datos:** restricción `prestamos_duracion` en [001_inicial.sql](../../../backend/migraciones/001_inicial.sql).
- **Interfaz:** [validarFechas.ts](../../../frontend/src/paginas/estudiante/validarFechas.ts) lo anticipa con el máximo que envía el backend.

Si el máximo cambia, hay que cambiar la constante **y** agregar una migración para la restricción.

## Qué la demuestra
- [Dominio](../../../backend/pruebas/dominio/prestamos.test.ts): 6, 7 y 8 días.
- [API](../../../backend/pruebas/api/prestamos.test.ts): CA-10 con los mismos valores.

## Relacionadas
[RN-01](RN-01-sin-cruces.md), que cuenta los días igual · [RN-04](RN-04-vencido-no-solicita.md) · [Decisiones](../decisiones.md)
