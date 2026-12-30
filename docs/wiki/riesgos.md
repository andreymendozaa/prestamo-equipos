# Riesgos y deuda

Relacionado: [arquitectura](arquitectura.md), [lecciones](lecciones.md) y [estados del préstamo](conceptos/estados-del-prestamo.md).

| Riesgo | Impacto | Mitigación | Estado |
|---|---|---|---|
| Un préstamo aprobado no se puede anular | Si el equipo no vuelve o vuelve dañado, el siguiente estudiante sigue con su préstamo aprobado | El encargado ve un aviso (impedimento). Falta decidir si se agrega la anulación | Abierto |
| El límite de intentos vive en memoria y usa la IP directa | Se reinicia con la aplicación; detrás de un proxy todos comparten origen | Una sola instancia. Al publicar, configurar `trustProxy` y guardar el contador en la base | Aceptado en local |
| Cookie sin `Secure` por defecto | En una red sin HTTPS la sesión se podría interceptar | Solo publica en 127.0.0.1. Al publicar, HTTPS y `COOKIE_SEGURA=true` | Aceptado en local |
| Los usuarios de prueba comparten clave | Riesgo si se usa la semilla en un ambiente real | La clave es aleatoria en cada instalación. No sembrar en producción | Aceptado en local |
| La clave de producción venía en el documento | Quien tenga el documento puede entrar al sistema del cliente | No se usó. La persona a cargo confirmó que el documento es inventado | Cerrado el 29/12/2026 |
| Datos personales de estudiantes (Ley 1581 de 2012) | Incumplimiento si se usan datos reales sin autorización | Solo datos sintéticos. Requiere revisión jurídica antes de un uso real | Abierto |
