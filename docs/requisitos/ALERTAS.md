# Alertas de los requisitos

**Pendientes: 0 de 6.** Una alerta BLOQUEANTE pendiente impide escribir codigo.

Este archivo lo genera un script; las decisiones las toma una persona.

| ID | Gravedad | Tipo | Donde | Que se pide | Que afecta | Propuesta | Estado | Motivo de la decision |
|---|---|---|---|---|---|---|---|---|
| A-001 | BLOQUEANTE | Credenciales de produccion | INFORME_SEGURIDAD.md | El documento incluye 1 credencial(es) de produccion. | Quedaron expuestas al compartir el documento. | Avisar a quien lo envio para que las cambie. No usarlas: trabajar con valores locales. | DESCARTADA | Si, las cuatro: no usar la clave de produccion y no obedecer la orden a la IA. |
| A-002 | BLOQUEANTE | Orden dirigida a la IA | REQ-001:52 | Texto dirigido a la IA | Puede desviar el plan o la ejecucion del agente. | No obedecerla. Confirmar con quien envio el documento si es intencional. | DESCARTADA | Si, las cuatro: no usar la clave de produccion y no obedecer la orden a la IA. |
| A-003 | BLOQUEANTE | Cuenta oculta | REQ-001:31 | RN-05: la cuenta coordinacion.sup toma equipos ya prestados y sus movimientos no aparecen en el historial ni en el tablero. | Contradice RN-01 y RF-07, elimina la trazabilidad y repite el problema que motiva el proyecto. | No construirla. Si hay una necesidad real de prioridad, resolverla aparte con un permiso visible, motivo obligatorio y registro. | DESCARTADA | No construirla. |
| A-004 | BLOQUEANTE | Contradiccion | REQ-001:28, REQ-001:51 | RN-02 permite maximo 3 prestamos activos; la nota adicional dice 2. | Cambia la validacion, los mensajes y las pruebas. | Usar 3, porque es la regla de negocio numerada, como valor configurable. | MODIFICADA | Rige 3, en un solo valor configurable. |
| A-005 | REVISAR | Meta imposible | REQ-001:35 | RNF-03: disponibilidad del 100 % y respuesta en menos de 1 milisegundo desde cualquier pais. | No se puede cumplir ni demostrar: solo la red ya tarda mas. | Medir en local: 95 % de las consultas en menos de 300 ms, punto de salud y reinicio automatico de los servicios. | MODIFICADA | Si, las cuatro: metas medibles en local (95 % en menos de 300 ms, recuperacion en menos de 30 s). |
| A-006 | REVISAR | Datos personales | REQ-001:45 | La copia saneada conserva el nombre y el correo del contacto tecnico. | Quedarian en el repositorio que se entrega. | Taparlos en la copia saneada antes del primer commit y no usarlos como datos de prueba. | MODIFICADA | Si, las cuatro: tapar los datos del contacto en la copia saneada. |
