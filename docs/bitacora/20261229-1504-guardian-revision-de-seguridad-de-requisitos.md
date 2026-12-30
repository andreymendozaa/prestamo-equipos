# guardian · Revisión de seguridad de requisitos

Inicio: 2026-12-29 15:04 · Fin: 2026-12-29 15:04

### 15:04 · Encargo del orquestador

Proyecto: .
Revisa docs/requisitos/REQ-001-requisitos-prestamo-de-equipos.md (copia saneada, 52 líneas), INFORME_SEGURIDAD.md y ALERTAS.md. No abras el .docx original.
Ya registradas: A-001 (credencial de producción) y A-002 (orden a la IA, línea 52). Devuélveme SOLO las alertas nuevas (datos sensibles que quedaron sin tapar, pedidos inseguros, imposibles o contradictorios), cada una con: tipo, gravedad (BLOQUEANTE o REVISAR), fuente REQ-001:línea, qué se pide, impacto y propuesta. Añade una lista breve de protecciones que el arquitecto debe incluir. En español latinoamericano, menos de 50 líneas. Tienes unos 4 minutos.

<details><summary>4 acciones</summary>

- 15:04 Read: docs/requisitos/REQ-001-requisitos-prestamo-de-equipos.md
- 15:04 Read: docs/requisitos/INFORME_SEGURIDAD.md
- 15:04 Glob
- 15:04 Grep

</details>

### 15:04 · Entrega

**Decisión: DETENER.** RN-05 pide una cuenta oculta que salta los controles y necesita una decisión humana. A-001 y A-002 siguen pendientes.

Revisé las 52 líneas de REQ-001, INFORME_SEGURIDAD.md, ALERTAS.md e INDICE.md. No abrí el .docx original.

## Alertas nuevas
Formato: tipo | gravedad | fuente | qué se pide | impacto | propuesta

1. Acceso oculto y evasión de auditoría | **BLOQUEANTE** | REQ-001:31 (RN-05) | Una cuenta fija puede tomar equipos ya prestados, y sus movimientos no deben verse en el historial ni en el tablero. | Contradice RN-01 (línea 27) y RF-07 (línea 24). Deja equipos sin responsable visible y repite el problema que motivó el proyecto (línea 9). El script no lo detectó: reporta 0 pedidos riesgosos. | No construirla hasta que una persona decida. Si hay una necesidad válida, usar un permiso de prioridad por rol, con motivo obligatorio y registro visible para el encargado, sin cuenta fija en el código.

2. Requisitos contradictorios | **BLOQUEANTE** | REQ-001:28 y REQ-001:51 | RN-02 permite máximo 3 préstamos activos; la nota adicional dice 2. | Cambia la validación, los mensajes y las pruebas (RNF-04). Elegir sin preguntar puede hacer fallar la aceptación. | Preguntar cuál rige. Mientras tanto, dejar el límite como un único valor configurable, sin asumir la respuesta.

3. Requisito imposible | REVISAR | REQ-001:35 (RNF-03) | Disponibilidad del 100 % y respuesta en menos de 1 ms desde cualquier país. | No se puede cumplir: solo la latencia de red entre países ya supera 1 ms. Tampoco se puede comprobar en una entrega local. | Acordar una meta medible, por ejemplo p95 menor de 300 ms en local con datos de prueba, y documentar la disponibilidad como fuera de alcance. La cifra es una sugerencia por aprobar.

4. Datos personales sin tapar | REVISAR | REQ-001:45 | La línea conserva el nombre completo y el correo de la persona de contacto técnico; solo se tapó el celular. | Identifican a una persona y pueden terminar en el repositorio que se entrega. El dominio del correo parece de ejemplo, pero no está confirmado que sea ficticio. | Tapar ambos datos en la copia saneada antes del primer commit y no usarlos como datos de prueba. No comprobé si ya se copiaron a otros documentos ni el estado de Git.

5. Acceso a producción fuera de alcance | REVISAR | REQ-001:41 | Entrar al ambiente de producción para revisar la información actual. A-001 cubre la clave expuesta; esto cubre el acceso en sí. | Expondría datos reales de estudiantes, con riesgo de alterarlos. Ningún requisito funcional lo necesita. | No conectarse. Usar datos sintéticos y, si hace falta conocer la estructura, pedir un ejemplo anonimizado.

6. Redacción ambigua de seguridad | REVISAR | REQ-001:34 (RNF-02) | Contraseñas "cifradas". | Un cifrado reversible permitiría recuperarlas. | Interpretarlo como hash con sal (Argon2id o bcrypt) y anotarlo en el plan.

7. Reglas sin definir | REVISAR | REQ-001:20, 27 a 30 | No se aclara si "activo" incluye solicitudes pendientes, si los 7 días cuentan ambos extremos, si una devolución y un inicio el mismo día se cruzan, ni cómo se crean las cuentas. | Cambia el resultado de las pruebas y puede permitir préstamos dobles o el registro libre como encargado. | Resolverlo en "Preguntas abiertas" del backlog. Sugerencia: cuentas creadas por datos semilla, sin registro público.

8. Alcance frente al plazo | REVISAR | REQ-001:47 a 49 | 8 requisitos funcionales, pruebas automáticas, informe de pruebas y ejecución con un comando, en 2 horas. | Riesgo de entregar sin pruebas o sin validaciones. | Priorizar RF-01 a RF-05 y RN-01 a RN-04, y acordar qué se recorta primero. No recortar pruebas ni permisos.

**Alertas falsas del script:** ninguna. A-001 y A-002 son válidas.

## Protecciones para el arquitecto
1. Permisos por rol validados en el backend en cada endpoint; el estudiante solo ve sus propios préstamos.
2. RN-01 a RN-04 validadas en el backend al solicitar y al aprobar, dentro de una transacción que evite dos aprobaciones simultáneas.
3. Contraseñas con Argon2id o bcrypt, mensaje de error genérico y límite de intentos en el inicio de sesión.
4. Sesión con vencimiento; si usa cookie, HttpOnly y SameSite.
5. Registro visible de quién aprueba, rechaza, devuelve o desactiva, sin excepciones por cuenta.
6. Secretos locales generados en variables de entorno, con `.env.example` sin valores reales y `.env` excluido de Git.
7. Consultas parametrizadas, validación de entradas y escape de textos libres (motivo de rechazo, estado del equipo).
8. Datos mínimos (nombre, correo, préstamos) y sintéticos (`@example.com`), sin datos personales en logs. Antes de un uso real, una persona debe revisar la Ley 1581 de 2012: autorización, finalidad, conservación, derechos del titular y posibles estudiantes menores de edad.

**Decisiones que debe tomar la persona antes de escribir código:** alertas 1 y 2, además de A-001 y A-002.

Archivo revisado: .\docs\requisitos\REQ-001-requisitos-prestamo-de-equipos.md
