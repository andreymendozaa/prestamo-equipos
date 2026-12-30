# disenador-ui · Dirección visual y propuesta HTML

Inicio: 2026-12-29 15:06 · Fin: 2026-12-29 15:11

### 15:06 · Encargo del orquestador

Modo DEFINIR. Proyecto: .
Entregas: docs/DISENO.md (completa la plantilla) y docs/diseno/propuesta.html. Máximo 8 minutos. No toques otros archivos ni tomes capturas; el orquestador la abre en el navegador.

Primero carga la habilidad `frontend-design:frontend-design` con la herramienta Skill y aplícala también en este modo. Lee docs/scrum/BACKLOG.md (historias y CA; HU-009 sobre todo) y REQ-001:6-36 en docs/requisitos/REQ-001-requisitos-prestamo-de-equipos.md.

Producto: préstamo de cámaras, trípodes, micrófonos y portátiles del Centro de Medios Horizonte (centro educativo). Estudiante: busca un equipo, lo pide por fechas y revisa sus préstamos, muchas veces desde el celular. Encargado: trabaja tras un mostrador, decide solicitudes, registra devoluciones, administra equipos y vigila los vencidos. No hay marca ni mockups: la dirección visual es propuesta propia y parte del tema real (equipo audiovisual, mostrador de préstamo), sin aspecto de plantilla ni de tablero genérico. Debe sentirse profesional y ser fácil de sustentar.

docs/DISENO.md con valores exactos:
- 4 a 6 colores con su función (más los de estado: pendiente, aprobado, vencido, rechazado, devuelto, disponible, dañado) y su contraste comprobado de 4.5:1 o más para texto; el estado nunca se comunica solo con color.
- Tipografías libres disponibles como paquete @fontsource (se sirven desde el proyecto), escala, espaciado, radios, sombras.
- Tokens como variables CSS listas para copiar.
- Estados de cada componente compartido (botón, campo, selector, fecha, tabla, etiqueta de estado, diálogo, aviso, navegación, tarjeta de equipo, vacío, error, cargando): normal, hover, foco, deshabilitado, error.
- Pantallas con rol, acción principal única y estados: inicio de sesión, catálogo, solicitar préstamo (con fechas ocupadas visibles), mis préstamos, tablero, solicitudes, préstamos/devoluciones, equipos, sin permiso.
- Comportamiento en celular (tablas que pasan a tarjetas, navegación), desde 360 px, y accesibilidad.

docs/diseno/propuesta.html (autorizado): un solo archivo estático, sin NINGUNA conexión externa (fuentes con pila local parecida, iconos SVG en línea, sin imágenes remotas). Muestra la pantalla principal de cada perfil, catálogo del estudiante y tablero del encargado, más el inicio de sesión, cada una en computador (1440 px) y en celular (marco de 390 px), con secciones ancladas y rotuladas. Usa contenedores o container queries para que el celular se vea bien dentro de su marco. Datos sintéticos creíbles, en español latinoamericano, sin nombres del documento de requisitos. No repliques la cuenta de RN-05.

Respuesta final: menos de 20 líneas: idea visual, colores, tipografías y qué debe mirar la persona para aprobar.

<details><summary>5 acciones</summary>

- 15:06 Skill: frontend-design:frontend-design
- 15:06 Bash: Lee requisitos, backlog y plantilla de diseño
- 15:08 Bash: Calcula contrastes y comprueba nombres y paquetes de fuentes
- 15:09 Write: docs/diseno/propuesta.html
- 15:11 Bash: Escribe el documento de diseño y valida la propuesta sin abrirla

</details>

### 15:11 · Entrega

El diseño quedó definido y la propuesta lista para revisar. No la vi en el navegador ni tomé capturas: solo comprobé el código (6 pantallas generadas, etiquetas HTML balanceadas, 0 referencias externas).

**Idea visual:** una línea de tiempo de edición de video. Cada equipo es una pista, cada préstamo es un clip y "hoy" es una columna de cinta amarilla. Los dos perfiles usan la misma pieza: el estudiante ve días libres u ocupados, sin nombres; el encargado ve quién tiene cada equipo, los atrasos y los cruces.

**Colores:** tinta #17232B, tinta secundaria #4A5A64, fondo #E4E9EB, blanco, cinta #FFC72E (hoy, selección, menú actual y acción principal) y azul #1A4FA0 (enlaces y foco). Todo el texto pasa de 4.5:1 según cálculo; el mínimo es 5.19. Cada estado lleva icono y palabra.

**Tipografías:** Saira Semi Condensed (títulos) y Atkinson Hyperlegible (texto). Ambos paquetes @fontsource existen en npm, con licencia OFL-1.1. La muestra usa fuentes locales parecidas, así que las letras cambiarán al instalarlos.

**Qué mirar para aprobar:**
1. Si la línea de tiempo se entiende sin explicación, en catálogo y tablero.
2. Catálogo: equipo abierto con días ocupados y "Enviar solicitud".
3. Tablero: vencidos arriba y "Registrar devolución" como acción principal. Sony ZV-E10 muestra un cruce.
4. Celular: tarjetas, menú inferior y que nada se desborde a 390 px.

**Por tener en cuenta:** a 360 px los días del calendario miden cerca de 40 px de ancho, no 44; los campos de fecha son la alternativa. Las demás pantallas están definidas solo por escrito. El límite de préstamos (CAP-01) y RN-05 (CAP-02) no aparecen. La aprobación quedó como pendiente en el documento.

Archivos:
- .\docs\DISENO.md
- .\docs\diseno\propuesta.html
