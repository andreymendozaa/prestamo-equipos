# Diseño — Préstamo de equipos

**Fuente visual:** propuesta propia (el requisito no trae marca ni mockups). Muestra: [propuesta.html](diseno/propuesta.html)
**Aprobado por y fecha:** la persona a cargo, 29/12/2026

## Idea visual
**La línea de tiempo.** Como en un programa de edición de video, cada equipo es una pista y cada préstamo es un clip. Responde de un vistazo lo que hoy falla con la hoja de cálculo: qué está ocupado y qué está vencido.

- Es la misma pieza en los dos perfiles: el estudiante ve días libres y ocupados; el encargado ve quién tiene cada equipo.
- **Regla de la cinta:** el amarillo marca dónde estás y qué sigue: hoy, los días elegidos, la opción actual del menú y la acción principal. No se usa en estados ni como adorno.
- Todo lo demás es sobrio: fondo gris de tarjeta fotográfica, tinta oscura, sin degradados ni sombras en paneles.
- El estudiante nunca ve quién tiene un equipo, solo "Ocupado".

## Color (roles, no lista de colores)
Contraste calculado con la fórmula WCAG 2.x. Texto: mínimo 4.5:1; bordes de control: mínimo 3:1.

| Rol | Valor | Uso | Contraste |
|---|---|---|---|
| Tinta | `#17232B` | Texto, barra superior | 13.08 sobre fondo; 16.01 sobre blanco |
| Tinta secundaria | `#4A5A64` | Datos de apoyo, clip ocupado | 5.84 sobre fondo; 7.15 sobre blanco |
| Fondo | `#E4E9EB` | Fondo de la aplicación | — |
| Superficie | `#FFFFFF` | Pistas, campos, diálogos | — |
| Cinta | `#FFC72E` | Hoy, selección, menú actual, acción principal | 10.26 con tinta; nunca como color de texto sobre claro |
| Azul | `#1A4FA0` | Enlaces y foco | 6.42 sobre fondo; 7.87 sobre blanco |

Apoyo: borde de control `#6B7B85` (4.38 sobre blanco, 3.58 sobre fondo), línea divisoria `#C9D2D6` (decorativa), texto secundario de la barra `#C3CED4` (9.99 sobre tinta).

| Estado | Texto | Fondo | Contraste | Icono | Clip en la línea |
|---|---|---|---|---|---|
| Pendiente | `#6A3D9A` | `#F0E8F8` | 6.41 | reloj | Blanco con borde discontinuo |
| Aprobado | `#1A4FA0` | `#E1EBF8` | 6.53 | visto | Azul sólido |
| Vencido | `#A81E1E` | `#FBE4E1` | 6.02 | triángulo | Rojo sólido y rayas en los días de atraso |
| Rechazado | `#5F4538` | `#EFE6E1` | 7.13 | equis | No se dibuja |
| Devuelto | `#3F4E57` | `#DDE3E6` | 6.64 | flecha de regreso | No se dibuja |
| Disponible | `#14653A` | `#DDF1E4` | 6.02 | visto | Pista vacía |
| Dañado | `#8A4300` | `#FCE8D2` | 6.11 | llave | Pista vacía y botón deshabilitado |
| Ocupado | `#3F4E57` | `#DDE3E6` | 6.64 | candado | Gris con rayas |

Cada etiqueta lleva **icono y palabra**. "Aprobado" y "Disponible" comparten el visto, pero la palabra los distingue.

## Tipografía y espaciado
- **Títulos, cifras y días:** Saira Semi Condensed 600. Recuerda el grabado de los cuerpos de cámara y ahorra ancho.
- **Texto e interfaz:** Atkinson Hyperlegible 400 y 700. Distingue bien 0/O y 1/l en códigos como `CAM-01`.
- Paquetes `@fontsource/saira-semi-condensed` y `@fontsource/atkinson-hyperlegible` (licencia OFL-1.1, existencia comprobada en npm). Se sirven desde el proyecto.
- La muestra HTML usa fuentes locales parecidas (Bahnschrift y Segoe UI); la forma de las letras cambiará al instalar los paquetes.

| Nivel | Tamaño / interlínea | Peso | En celular |
|---|---|---|---|
| Cifra del tablero | 40 / 40 px | 600 | 34 px |
| Título de pantalla | 32 / 37 px | 600 | 26 px |
| Título de sección | 20 / 25 px | 600 | 20 px |
| Nombre de equipo | 18 / 23 px | 600 | 18 px |
| Texto y campos | 16 / 24 px | 400 o 700 | 16 px (evita el zoom al enfocar) |
| Apoyo y etiquetas | 14 / 20 px | 400 o 700 | 14 px |
| Mínimo, solo días y menú inferior | 12 y 13 px | 400 | 12 y 13 px |

- Inicio de sesión: título de 40 px, 32 px en celular.
- **Espaciado:** 4, 8, 12, 16, 20, 24, 32, 48 px. Margen de página: 32 px; 16 px en celular.
- **Radios según función:** 3 px clip y etiqueta, 5 px control, 8 px panel. **Sombra:** solo en diálogos.
- **Densidad:** fila de 68 px; controles de 44 px o más. Líneas de texto de hasta 75 caracteres. Sin mayúsculas sostenidas.

### Tokens
```css
:root {
  /* base */
  --tinta: #17232B;
  --tinta-2: #4A5A64;
  --fondo: #E4E9EB;
  --superficie: #FFFFFF;
  --cinta: #FFC72E;
  --cinta-hover: #FFD562;
  --cinta-suave: #FFF3CC; /* columna de hoy */
  --azul: #1A4FA0;
  --linea: #C9D2D6;
  --borde: #6B7B85;
  --nav-2: #C3CED4;
  --desh-fondo: #D3DADD;
  --desh-texto: #4A5861;
  /* estados: texto y fondo */
  --pendiente: #6A3D9A;  --pendiente-f: #F0E8F8;
  --aprobado: #1A4FA0;   --aprobado-f: #E1EBF8;
  --vencido: #A81E1E;    --vencido-f: #FBE4E1;
  --rechazado: #5F4538;  --rechazado-f: #EFE6E1;
  --devuelto: #3F4E57;   --devuelto-f: #DDE3E6;
  --disponible: #14653A; --disponible-f: #DDF1E4;
  --danado: #8A4300;     --danado-f: #FCE8D2;
  --error: #A81E1E;
  /* tipografía */
  --titulos: "Saira Semi Condensed", "Bahnschrift", "Arial Narrow", sans-serif;
  --texto: "Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif;
  --t-cifra: 600 2.5rem/1 var(--titulos);
  --t-pantalla: 600 2rem/1.15 var(--titulos);
  --t-seccion: 600 1.25rem/1.25 var(--titulos);
  --t-equipo: 600 1.125rem/1.25 var(--titulos);
  --t-base: 400 1rem/1.5 var(--texto);
  --t-apoyo: 400 .875rem/1.43 var(--texto);
  /* espacio, forma y movimiento */
  --e-1: 4px; --e-2: 8px; --e-3: 12px; --e-4: 16px;
  --e-5: 20px; --e-6: 24px; --e-8: 32px; --e-12: 48px;
  --r-clip: 3px; --r-control: 5px; --r-panel: 8px;
  --sombra-dialogo: 0 12px 32px rgba(23, 35, 43, .22);
  --control: 44px;
  --mov: 160ms ease-out;
}
```

## Pantallas
Todas muestran también cargando, error con "Reintentar" y sesión vencida (vuelve al inicio de sesión).

| Pantalla | Rol | Acción principal | Estados que debe mostrar |
|---|---|---|---|
| Inicio de sesión | Todos | Iniciar sesión | Normal, campos vacíos, credenciales incorrectas (mismo mensaje genérico), enviando, sin conexión |
| Catálogo | Estudiante | Solicitar (abre el equipo; al abrirse, la cinta pasa a "Enviar solicitud") | Con datos, filtrado, sin resultados con "Limpiar filtros", ocupado, dañado |
| Solicitar préstamo | Estudiante | Enviar solicitud | Días ocupados visibles, rango elegido, más de 7 días, fecha pasada o faltante, bloqueado por préstamo vencido, enviando, enviada |
| Mis préstamos | Estudiante | Devolución más próxima; si no hay préstamos, "Buscar un equipo" | Pendiente, aprobado, vencido (primero), rechazado con motivo visible, devuelto, vacío |
| Tablero | Encargado | Registrar devolución | Con vencidos, sin vencidos, sin préstamos activos |
| Solicitudes | Encargado | Aprobar (en la solicitud abierta) | Por decidir, con cruce, rechazo con motivo obligatorio, ya decidida por otra persona (409), vacío |
| Préstamos y devoluciones | Encargado | Registrar devolución | Activos, vencidos, futuros, devueltos, estado del equipo faltante, ya devuelto (409) |
| Equipos | Encargado | Crear equipo | Activo, dañado, desactivado, campo faltante, no se puede desactivar (409), vacío |
| Sin permiso | Todos | Ir a mi inicio | Único |

Jerarquía por pantalla:
- **Inicio de sesión:** formulario a la izquierda; a la derecha, la línea de tiempo como ilustración. Sin registro ni recuperación de contraseña (S-09).
- **Catálogo:** filtros, luego una fila por equipo con estado de hoy y sus 14 días sobre un eje común. Permite comparar equipos por fecha.
- **Solicitar:** se abre bajo el equipo. Calendario de dos semanas y campos de fecha enlazados; se puede usar solo el teclado. El resumen dice los días y la fecha límite. Para fechas posteriores se avanza de a 14 días.
- **Mis préstamos:** lista por urgencia: vencido, aprobado, pendiente y cerrados. El motivo del rechazo se lee sin abrir nada.
- **Tablero:** cifras en una línea (son filtros), línea de tiempo con vencidos arriba y, al lado, solicitudes por decidir y disponibles por categoría.
- **Solicitudes:** cada una muestra la pista del equipo con el clip pendiente. Si hay cruce, se dice con quién y qué días, y "Rechazar" pide el motivo.
- **Préstamos:** tabla densa con buscador por persona, equipo o código. La devolución se registra en un diálogo: estado "Bueno" o "Con daños", sin valor preseleccionado.
- **Equipos:** tabla con código, nombre, categoría y estado. "Desactivar" es secundario y pide confirmación.
- **Sin permiso:** "Esta página es de otro perfil" y el enlace al inicio propio.

## Componentes compartidos
Foco en todos: contorno de 3 px `--azul` con separación de 2 px; `--cinta` sobre la barra oscura.

| Componente | Normal | Hover | Deshabilitado | Error o caso especial |
|---|---|---|---|---|
| Botón principal | Cinta, borde y texto tinta, 44 px | `--cinta-hover` | `--desh-fondo` y `--desh-texto`; al enviar dice "Enviando…" | Vuelve a normal y el aviso explica qué pasó |
| Botón secundario | Blanco, borde `--borde` | Fondo `--fondo`, borde tinta | Igual al principal | Destructivo: texto y borde `--vencido` |
| Campo | Etiqueta visible arriba, borde 1.5 px, 46 px | Borde tinta | `--desh-fondo` | Borde de 2 px `--vencido` y mensaje debajo, enlazado con `aria-describedby` |
| Selector | Igual al campo, `select` nativo | Borde tinta | Igual al campo | Igual al campo |
| Fecha | Campo nativo y calendario de 14 días | Borde tinta | Días pasados en gris y bloqueados. Ocupados con rayas y la palabra "Ocupado": se pueden elegir, con aviso (S-03, T-02) | "El préstamo dura máximo 7 días. Elige hasta el 22 de octubre." |
| Tabla | Cabecera de 14 px, divisor `--linea`, filas de 56 px | Fila `#F4F7F8` | Fila desactivada con etiqueta, no solo atenuada | Cargando: filas grises; vacío: mensaje dentro de la tabla |
| Etiqueta de estado | Icono y palabra, 24 px de alto | No aplica | No aplica | No recibe foco: no es un botón |
| Línea de tiempo | 14 días, columna de hoy en `--cinta-suave` | Sin efecto | Equipo dañado: pista vacía | Cruce: segundo carril. Texto equivalente en `aria-label` |
| Diálogo | Blanco, 8 px, máximo 480 px, `--sombra-dialogo` | No aplica | Botones bloqueados al enviar | El error queda dentro y conserva lo escrito. Atrapa el foco, cierra con Escape y lo devuelve |
| Aviso | Blanco con borde izquierdo de 4 px según el estado | No aplica | No aplica | Error: `role="alert"`; éxito: `role="status"`. No desaparece si pide una acción |
| Navegación | Barra tinta, texto `--nav-2` | Texto blanco | No aplica | Actual: negrita, línea de cinta y `aria-current="page"` |
| Tarjeta de equipo | Fila: icono, nombre, código, estado, pista y botón | Solo cambia el botón | Dañado: "Solicitar" deshabilitado y etiqueta | Abierta: fondo `#F4F7F8` y `aria-expanded` |
| Vacío | Qué pasa y qué hacer, con un botón | Según el botón | No aplica | "Ningún portátil está disponible hoy." |
| Error | Qué falló y cómo seguir | Según el botón | No aplica | "No se pudo cargar el catálogo." y "Reintentar" |
| Cargando | Barras grises con la forma del contenido y texto | No aplica | Envío bloqueado | Sin animación si se pide menos movimiento |

**Textos:** la acción conserva su nombre hasta el final ("Enviar solicitud" y luego "Solicitud enviada"). Fechas como "18 de octubre"; numéricas `dd/mm/aaaa`.

## Comportamiento en móvil
Una columna por debajo de 760 px. Debe funcionar desde 360 px sin desplazamiento horizontal de la página.

- **Navegación:** la barra superior deja la marca y "Salir"; las opciones bajan a una barra inferior fija (2 para estudiante, 4 para encargado).
- **Filas y tablas:** pasan a tarjetas: equipo, persona o dato clave, sus 14 días, estado y acción. Se quita el texto de los clips y se escribe arriba.
- **Tablas de equipos y préstamos:** cada celda conserva su etiqueta; los datos secundarios van en una línea de apoyo.
- **Tablero:** cifras en tres columnas, vencidos primero con "Registrar devolución" a todo el ancho; luego solicitudes y disponibles.
- **Calendario:** 7 columnas y días de 52 px de alto. A 360 px cada día mide cerca de 40 px de ancho; los campos de fecha son la alternativa de tamaño completo.
- **Diálogos:** ocupan el ancho y se anclan abajo.

## Accesibilidad
- Contrastes de las tablas anteriores: todo texto supera 4.5:1.
- El estado siempre combina palabra e icono; los clips suman patrón (sólido, rayas, discontinuo).
- Cada línea de tiempo tiene un texto equivalente: "Ocupado del 19 al 23 de octubre".
- Etiquetas visibles, errores junto al campo y foco en el primer campo con error.
- Un `h1` por pantalla, listas y tablas reales, enlace "Saltar al contenido".
- Controles de 44 px o más (excepción: ancho de los días a 360 px, indicada arriba).
- Solo hay movimiento al abrir o confirmar, 160 ms; se anula con `prefers-reduced-motion`.

## Decisiones aplicadas
- Límite de 3 préstamos activos (A-004): se muestra en el catálogo y en "Mis préstamos" como "Tienes 1 de 3 préstamos activos", con el valor que envía el backend.
- RN-05 (A-003) no se construye.
