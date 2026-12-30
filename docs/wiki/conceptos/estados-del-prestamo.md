# Estados del préstamo

Una solicitud y su préstamo son la misma fila; cambia el estado.

```mermaid
stateDiagram-v2
  [*] --> PENDIENTE: el estudiante solicita
  PENDIENTE --> APROBADO: el encargado aprueba
  PENDIENTE --> RECHAZADO: el encargado rechaza con motivo
  APROBADO --> DEVUELTO: el encargado registra la devolución
```

No hay más transiciones. En particular, un aprobado no se puede anular: está en [riesgos](../riesgos.md).

- **Activo** (S-01): aprobado y sin devolver, incluidos los futuros y los vencidos. Es lo que cuenta [RN-02](../reglas/RN-02-limite-de-activos.md).
- **Vencido** (S-10): un activo cuya fecha de devolución ya pasó. **No se guarda, se calcula** con el "hoy" del backend, para que nadie tenga que actualizarlo. Lo usa [RN-04](../reglas/RN-04-vencido-no-solicita.md).

Fuentes: [REQ-001, líneas 21, 22, 24 y 25](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md) · Código: [prestamos.ts](../../../backend/src/dominio/prestamos.ts) · Reglas de cada paso: [RF-04](../reglas/RF-04-rechazo-con-motivo.md) y [RF-05](../reglas/RF-05-devolucion-con-estado.md)
