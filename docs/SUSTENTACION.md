# Guion de sustentación (3 minutos)

**Antes de empezar:** `docker compose up`, la clave de prueba copiada y dos ventanas abiertas: una normal para el encargado y otra de incógnito para el estudiante.

## Recorrido

| Tiempo | Qué muestras | Qué dices |
|---|---|---|
| 0:00 a 0:20 | Inicio de sesión | "El centro prestaba equipos ya ocupados y no sabía cuáles estaban vencidos. Esta aplicación resuelve las dos cosas." |
| 0:20 a 0:55 | Entra `estudiante1`. Catálogo: filtra Cámaras. Abre Canon EOS R10, elige tres días y envía | "Cada equipo es una pista y cada préstamo un clip, como en un editor de video. Se ve qué días está libre, sin mostrar quién lo tiene." |
| 0:55 a 1:15 | Entra `estudiante2` y abre un equipo | "Tiene un préstamo vencido, así que no puede pedir otro. Lo decide el servidor, no la pantalla." |
| 1:15 a 1:50 | Entra `encargado`. Tablero | "Lo vencido va primero y las rayas son los días de atraso. Aquí veo activos, vencidos y disponibles." |
| 1:50 a 2:25 | Solicitudes: aprueba la de `estudiante1`. Luego intenta aprobar la de Emilio Cabrera, que se cruza | "El equipo ya está prestado esos días. El sistema lo impide aunque dos encargados aprueben a la vez, porque la regla también está en la base de datos." |
| 2:25 a 2:45 | Registra una devolución "Con daños" y muestra que el equipo queda fuera de préstamo | "El equipo no se vuelve a prestar hasta que alguien lo habilite." |
| 2:45 a 3:00 | Celular: reduce la ventana o muestra `docs/capturas/` | "Funciona igual en celular. Todo arranca con un solo comando y tiene pruebas automáticas de cada regla." |

La demostración cambia los datos. Para repetirla desde cero: `docker compose down -v` y `docker compose up`.

## Preguntas probables

**¿Por qué PostgreSQL?**
Tiene restricciones de exclusión por rangos de fechas. Una sola línea impide que dos préstamos aprobados del mismo equipo se crucen, aunque falle el código.

**¿Qué pasa si dos encargados aprueban a la vez?**
Uno gana y el otro recibe un 409 con el motivo. Cada operación bloquea en el mismo orden: estudiante, equipo y préstamo. Así se evitan los bloqueos mutuos. Hay pruebas con solicitudes simultáneas contra la base real.

**¿Por qué el límite de préstamos no está en la base?**
Porque es configurable. Se cuenta con la fila del estudiante bloqueada, al solicitar y otra vez al aprobar.

**¿Por qué no construiste RN-05?**
Pedía una cuenta que toma equipos ya prestados y no deja rastro. Contradice RN-01 y dejaría el tablero incompleto. Se registró como alerta y se decidió no hacerla. Si coordinación necesita prioridad, la vía es un permiso visible, con motivo y registro.

**El documento dice 3 préstamos y también 2. ¿Cuál quedó?**
3, porque es la regla de negocio numerada. Es un solo valor: `LIMITE_PRESTAMOS_ACTIVOS`.

**¿Cumple el 100 % de disponibilidad y 1 milisegundo?**
No, y nadie puede: la red entre países ya tarda más. Se acordaron metas medibles y los resultados están en `docs/VERIFICACION.md`.

**¿Cómo se guardan las contraseñas y la sesión?**
Contraseñas con Argon2id, un hash con sal que no se puede revertir. La sesión va en una cookie que JavaScript no puede leer; en la base solo queda su huella. Cada escritura exige además un token contra CSRF.

**¿Dónde están las claves?**
En ningún archivo del repositorio. Se generan al arrancar, dentro de un volumen de Docker.

**¿Qué hizo la IA y qué decidiste tú?**
La IA escribió el código, las pruebas y la documentación. Yo aprobé la tecnología, el diseño y los supuestos, y decidí las seis alertas. Está en `docs/USO_DE_IA.md`.

**¿Cómo evitas que entre un cambio malo?**
Con dos barreras. Antes de cada commit se revisan secretos, documentación, análisis estático, tipos y reglas de negocio. Al publicar, el pipeline repite todo en una máquina limpia y agrega las pruebas con PostgreSQL. Se comprobó metiendo fallas a propósito.

**¿Cómo está organizado el backend?**
En cuatro capas con un solo sentido: rutas, casos, datos y dominio. Las reglas de negocio son funciones puras. Una prueba lee las importaciones y falla si alguien se salta una capa.

**¿Qué mejorarías?**
Anular un préstamo aprobado cuando el equipo no ha vuelto, avisos por correo antes del vencimiento y administrar usuarios desde la aplicación.
