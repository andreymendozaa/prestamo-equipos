# RN-05 — Cuenta que toma equipos prestados sin dejar rastro: no se construye

**DECISIÓN** de la persona a cargo, 29/12/2026: descartada (alerta [A-003](../../requisitos/ALERTAS.md)) · Fuente: [REQ-001, línea 31](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md).

El documento pide que una cuenta tome cualquier equipo aunque esté prestado y que sus movimientos no aparezcan.

**Por qué no:**
- contradice [RN-01](RN-01-sin-cruces.md) y repite el problema que motiva el proyecto;
- deja incompletos el tablero y el historial;
- elimina el registro de quién hizo qué.

No existe tabla, permiso ni excepción para ella. Si algún día hace falta prioridad para coordinación, se diseña como un permiso visible, con motivo obligatorio y registro.

## Cómo se comprueba
- Ninguna cuenta evita las reglas: los permisos dependen solo de dos [perfiles](RF-01-permisos-por-perfil.md).
- Todo cambio queda en `movimientos`, que no admite correcciones ni borrados: [002_movimientos_solo_insercion.sql](../../../backend/migraciones/002_movimientos_solo_insercion.sql). `TRUNCATE` sigue permitido, porque las pruebas vacían su base con él.
- CAP-02 en el [informe de pruebas](../../VERIFICACION.md).

## Relacionadas
[Decisiones](../decisiones.md) · [Riesgos](../riesgos.md)
