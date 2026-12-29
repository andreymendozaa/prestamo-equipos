# Riesgos y deuda

| Riesgo | Impacto | Mitigación | Estado |
|---|---|---|---|
| Un préstamo aprobado no se puede anular | Si el equipo no vuelve o vuelve dañado, el siguiente estudiante sigue con su préstamo aprobado | El encargado ve un aviso (impedimento). Falta decidir si se agrega la anulación | Abierto |
| El límite de intentos vive en memoria y usa la IP directa | Se reinicia con la aplicación; detrás de un proxy todos comparten origen | Una sola instancia. Al publicar, configurar `trustProxy` y guardar el contador en la base | Aceptado en local |
| Cookie sin `Secure` por defecto | En una red sin HTTPS la sesión se podría interceptar | Solo publica en 127.0.0.1. Al publicar, HTTPS y `COOKIE_SEGURA=true` | Aceptado en local |
| Los usuarios de prueba comparten clave | Riesgo si se usa la semilla en un ambiente real | La clave es aleatoria en cada instalación. No sembrar en producción | Aceptado en local |
| La clave de producción venía en el documento | Quien tenga el documento puede entrar al sistema del cliente | No se usó. Avisar al cliente para que la cambie | Abierto: lo hace la persona |
| Datos personales de estudiantes (Ley 1581 de 2012) | Incumplimiento si se usan datos reales sin autorización | Solo datos sintéticos. Requiere revisión jurídica antes de un uso real | Abierto |
