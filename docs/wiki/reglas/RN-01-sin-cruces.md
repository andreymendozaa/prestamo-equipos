# RN-01 — Un equipo no se presta dos veces en las mismas fechas

**HECHO** · Fuente: [REQ-001, línea 27](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md). Es el problema que originó el proyecto (línea 9).

Dos préstamos **aprobados** del mismo equipo no pueden compartir ningún día. Las solicitudes pendientes sí pueden cruzarse: el choque se resuelve al aprobar (supuesto S-03 del [backlog](../../scrum/BACKLOG.md)).

| Caso | Resultado |
|---|---|
| El segundo empieza el día que termina el primero | 409 `FECHAS_CRUZADAS`; sigue pendiente |
| El segundo empieza al día siguiente | Se aprueba |
| Dos aprobaciones a la vez | Solo una queda aprobada |
| El equipo tiene un préstamo vencido sin devolver | 409 `EQUIPO_SIN_DEVOLVER` (S-04), aunque las fechas no se crucen |

## Dónde se cumple
- **Dominio:** `seCruzan` en [fechas.ts](../../../backend/src/dominio/fechas.ts) y `revisarAprobacion` en [prestamos.ts](../../../backend/src/dominio/prestamos.ts).
- **Base de datos:** restricción de exclusión `prestamos_sin_cruce` en [001_inicial.sql](../../../backend/migraciones/001_inicial.sql). Funciona aunque el backend tenga un error.
- **Interfaz:** aviso de cruce en [Solicitudes.tsx](../../../frontend/src/paginas/encargado/Solicitudes.tsx).

## Qué la demuestra
- [fechas.test.ts](../../../backend/pruebas/dominio/fechas.test.ts): tabla de cruces con el día compartido.
- [prestamos.test.ts](../../../backend/pruebas/api/prestamos.test.ts): CA-15, CA-17 (simultáneas) y "la base sola impide dos aprobados".
- [administracion.test.ts](../../../backend/pruebas/api/administracion.test.ts): aprobar mientras se devuelve.

## Relacionadas
[Disponibilidad](../conceptos/disponibilidad.md) · [RF-04](RF-04-rechazo-con-motivo.md) · [RN-05](RN-05-cuenta-oculta.md), que la contradecía · [Elección de PostgreSQL](../decisiones.md)
