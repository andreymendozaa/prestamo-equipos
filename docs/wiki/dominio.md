# Dominio

## Actores
- **Estudiante:** consulta equipos, solicita y revisa sus préstamos (REQ-001:14).
- **Encargado:** administra equipos, decide solicitudes y registra devoluciones (REQ-001:15).

## Reglas de negocio
- HECHO · RN-01 (REQ-001:27): sin dos préstamos aprobados del mismo equipo que compartan un día.
- DECISIÓN · RN-02 (REQ-001:28, A-004): máximo 3 préstamos activos; configurable.
- HECHO · RN-03 (REQ-001:29): máximo 7 días. DECISIÓN · S-02: cuentan inicio y devolución.
- HECHO · RN-04 (REQ-001:30): con un préstamo vencido no se solicita otro.
- DECISIÓN · RN-05 (REQ-001:31, A-003): no se construye.

## Estados y transiciones
- PENDIENTE pasa a APROBADO o RECHAZADO (con motivo). APROBADO pasa a DEVUELTO (con el estado del equipo). No hay más.
- "Vencido" no se guarda: es un APROBADO cuya fecha de devolución ya pasó.

## Vocabulario
- **Activo:** aprobado sin devolver, incluidos futuros y vencidos.
- **Disponible:** equipo activo, sin daños, sin préstamo que incluya hoy y sin préstamo vencido por devolver.
- **Cruce:** aviso en una solicitud pendiente que comparte días con un aprobado.
- **Impedimento:** aviso en un aprobado cuyo equipo no ha vuelto o volvió con daños.
