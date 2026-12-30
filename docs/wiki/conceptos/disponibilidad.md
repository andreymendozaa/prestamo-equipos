# Disponibilidad de un equipo

**DECISIÓN** (S-07, aprobada con el plan) · Fuentes: [REQ-001, líneas 19 y 24](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md), que piden filtrar y contar "disponibles" sin definirlos.

Un equipo está **disponible hoy** si cumple todo esto:
1. está activo (no desactivado);
2. no está marcado con daños ([RF-05](../reglas/RF-05-devolucion-con-estado.md));
3. ningún préstamo aprobado incluye hoy ([RN-01](../reglas/RN-01-sin-cruces.md));
4. ningún préstamo vencido está por devolver.

Un equipo no disponible hoy **sí se puede pedir** para otras fechas, salvo que esté desactivado o con daños.

- **Cruce:** aviso en una solicitud pendiente que comparte días con un aprobado, o cuyo equipo tiene un préstamo vencido sin devolver.
- **Impedimento:** aviso en un aprobado cuyo equipo no ha vuelto o volvió con daños. No cambia ninguna regla.

Código: `calcularDisponibilidad` y `calcularImpedimento` en [prestamos.ts](../../../backend/src/dominio/prestamos.ts) · Pruebas: S-07 en [prestamos.test.ts](../../../backend/pruebas/dominio/prestamos.test.ts), e impedimento en [administracion.test.ts](../../../backend/pruebas/api/administracion.test.ts) · Ver también [estados del préstamo](estados-del-prestamo.md)
