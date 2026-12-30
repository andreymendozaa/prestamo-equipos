# Dominio

Préstamo de cámaras, trípodes, micrófonos y portátiles a estudiantes. Reemplaza una hoja de cálculo que permitía prestar dos veces el mismo equipo ([REQ-001, línea 9](../requisitos/REQ-001-requisitos-prestamo-de-equipos.md)).

## Actores
- **Estudiante:** consulta equipos, solicita y revisa sus préstamos (línea 14).
- **Encargado:** administra equipos, decide solicitudes y registra devoluciones (línea 15).

## Reglas
| Regla | En una línea |
|---|---|
| [RN-01](reglas/RN-01-sin-cruces.md) | Un equipo no se presta dos veces en las mismas fechas |
| [RN-02](reglas/RN-02-limite-de-activos.md) | Máximo 3 préstamos activos por estudiante |
| [RN-03](reglas/RN-03-maximo-7-dias.md) | Un préstamo dura máximo 7 días |
| [RN-04](reglas/RN-04-vencido-no-solicita.md) | Con un préstamo vencido no se solicita otro |
| [RN-05](reglas/RN-05-cuenta-oculta.md) | Cuenta oculta: no se construye |
| [RF-01](reglas/RF-01-permisos-por-perfil.md) | Cada perfil ve y ejecuta solo sus opciones |
| [RF-04](reglas/RF-04-rechazo-con-motivo.md) | El rechazo lleva motivo |
| [RF-05](reglas/RF-05-devolucion-con-estado.md) | La devolución registra el estado del equipo |

## Conceptos
- [Estados del préstamo](conceptos/estados-del-prestamo.md): transiciones, activo y vencido.
- [Disponibilidad](conceptos/disponibilidad.md): cuándo un equipo está libre, cruce e impedimento.
