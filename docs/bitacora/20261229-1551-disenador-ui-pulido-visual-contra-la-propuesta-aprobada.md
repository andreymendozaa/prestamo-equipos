# disenador-ui · Pulido visual contra la propuesta aprobada

Inicio: 2026-12-29 15:51 · Fin: 2026-12-29 15:59

### 15:51 · Encargo del orquestador

Modo RECONCILIAR. Proyecto: .
Diseño aprobado: docs/DISENO.md y docs/diseno/propuesta.html. Edita SOLO `frontend/`, sin cambiar lógica, llamadas, textos de reglas ni contrato. Carga la habilidad `frontend-design:frontend-design` con Skill.

La interfaz ya calca bien la propuesta: afina, no rehagas. Lo que vi en las capturas (míralas, están en ~\AppData\Local\Temp\claude\s\775480908430\scratchpad\cap\, con sufijo -pc y -cel):
1. Las fechas que cruzan de año se vuelven larguísimas: "30 de diciembre de 2026 al 2 de enero de 2027". Omite el año cuando la fecha está a menos de 6 meses de hoy (`reglas.hoy`): "30 de diciembre al 2 de enero". Un solo lugar: src/util/fechas.ts, con prueba.
2. Calendario de "Solicitar": los números de los días salen con una letra de aspecto monoespaciado; deben ir en Saira Semi Condensed 600, como la línea de tiempo.
3. Equipos en celular: 25 tarjetas con un botón rojo "Desactivar" cada una pesan demasiado. Deja "Desactivar" como acción secundaria discreta en la lista y el rojo solo en la confirmación.
4. Tablero en computador: las filas son altas porque el nombre del estudiante se repite en el clip y bajo el equipo; compacta sin perder el dato en los clips cortos y vencidos. Revisa que la fila se acerque a los 68 px del diseño.
5. Revisa tú: foco visible por teclado (en barra oscura, cinta), estados hover y deshabilitado, diálogos anclados abajo en celular, 360 px sin desborde, y anchos medios (768 y 1100 px).

Herramienta para capturas: Chrome sin ventana, con `import { abrir, clave } from 'file:///~/AppData/Local/Temp/claude/s/775480908430/scratchpad/nav.mjs'` (lee nav.mjs y el ejemplo recorrido.mjs de esa carpeta; escribe tus guiones ahí, con prefijo `ui-`). `clave()` entrega la clave local de prueba: no la imprimas. Usa BASE_URL=http://127.0.0.1:5173 con `npm run dev` en frontend/ y pon el backend: la aplicación de Docker responde en el 8080, así que arranca Vite con un proxy hacia ahí sin guardar ese cambio (por ejemplo un vite.config temporal en la carpeta de guiones o `--config`). NO toques los contenedores ni los datos: no apruebes, rechaces, devuelvas ni crees nada. Otro agente prueba seguridad a la vez. No uses las herramientas de Chrome con extensión. Muy poca RAM: máximo dos navegadores a la vez; cierra todo lo tuyo al terminar.

Se acepta cuando: una acción principal clara por pantalla, sin desbordes ni textos cortados, contraste de 4.5:1 o más, foco visible, sin errores en consola. Al final: `npm run typecheck`, `npm test` y `npm run build` en verde. No hagas commits.
Minutos disponibles: 13. Respuesta final: menos de 25 líneas: qué cambió por pantalla, qué comprobaste con captura y qué quedó igual a propósito.

<details><summary>40 acciones</summary>

- 15:51 Skill: frontend-design:frontend-design
- 15:51 Bash
- 15:51 Bash
- 15:51 Bash
- 15:51 Bash
- 15:51 Read: archivo fuera del proyecto
- 15:51 Read: archivo fuera del proyecto
- 15:51 Bash
- 15:51 Bash
- 15:51 Bash
- 15:52 Bash
- 15:52 Read: archivo fuera del proyecto
- 15:53 Bash
- 15:53 Bash
- 15:53 Bash
- 15:53 Bash
- 15:54 Bash
- 15:55 Bash
- 15:55 Read: archivo fuera del proyecto
- 15:55 Read: archivo fuera del proyecto
- 15:55 Read: archivo fuera del proyecto
- 15:55 Read: archivo fuera del proyecto
- 15:55 Read: archivo fuera del proyecto
- 15:55 Bash
- 15:56 Bash
- 15:56 Read: archivo fuera del proyecto
- 15:56 Read: archivo fuera del proyecto
- 15:56 Bash
- 15:56 Read: archivo fuera del proyecto
- 15:57 Bash
- 15:57 Read: archivo fuera del proyecto
- 15:57 Read: archivo fuera del proyecto
- 15:57 Bash
- 15:57 Read: archivo fuera del proyecto
- 15:58 Bash
- 15:58 ToolSearch
- 15:59 TaskStop
- 15:59 Read: archivo fuera del proyecto
- 15:59 Bash
- 15:59 PowerShell

</details>

### 15:59 · Entrega

La interfaz quedó afinada en `frontend/`. `npm run typecheck`, `npm test` (60 de 60) y `npm run build` pasan. Sin commits.

**Qué cambió**
- **Fechas (`src/util/fechas.ts`):** `rango` y `delAl` reciben `hoy` y omiten el año a menos de 6 meses ("30 de diciembre al 2 de enero"). Desde 6 meses lo muestran siempre, también dentro de un mismo año. Cambié la expectativa de una prueba existente y agregué otra con los límites. Las pantallas solo pasan `hoy`.
- **Solicitar:** los números de los días van en Saira Semi Condensed 600.
- **Equipos:** "Desactivar" es texto subrayado gris (variante `discreto`), también en computador. El rojo queda solo en la confirmación. En tableta ya no se parten "POR-04" ni "Micrófonos".
- **Tablero (computador):** las filas pasan de 107-130 px a 69-73 px; una de nombre largo y dos carriles queda en 97.
  - El código va junto al nombre. La categoría queda visible solo en el icono; el texto sigue para lectores de pantalla.
  - El nombre del estudiante se lee siempre bajo el equipo. Los clips de un día ya no muestran "I…".
  - Los paneles laterales bajan desde 1300 px (antes 1240).
- **Tableta (761-1000 px), Catálogo y Solicitudes:** los números del eje se encimaban; ahora la pista ocupa todo el ancho bajo los datos.
- **Barra superior:** la marca ya no se parte. El nombre de la persona se oculta hasta 1120 px (antes 1000).

**Qué comprobé en Chrome**
- Pantallas a 1440, 1100, 768, 390 y 360 px: sin desborde, sin contraste menor de 4.5:1 en lo medible (no cubre textos sobre rayas) y sin errores en consola.
- Foco por teclado: cinta en la barra oscura, azul en el resto; vuelve al botón al cerrar "Registrar devolución" con Escape. En celular los diálogos se anclan abajo.
- Hover y deshabilitado los revisé en el CSS; no capturé el hover.

**Igual a propósito**
- Tarjetas de Equipos en celular, con sus etiquetas. Botón "Rechazar" en rojo, como pide el diseño.
- Los nombres se recortan con "…" en clips de 2 a 6 días según el ancho; el nombre completo de quien tiene o pide el equipo está en la fila. En el Tablero, el de una solicitud pendiente está en el panel de solicitudes, que lista las 5 primeras.

**Por mejorar:** a 768 px, las filas del Tablero miden 73-129 px, y las fechas de Préstamos ocupan hasta 4 líneas.

**Aviso:** durante las pruebas apareció una solicitud de Camila Restrepo Ossa (POR-04, 1 al 5 de enero) y luego figuró aprobada. Mis guiones no envían ni aprueban nada; posiblemente fue el agente de seguridad. Cerré Vite y mis navegadores.

Capturas: `~\AppData\Local\Temp\claude\s\775480908430\scratchpad\ui-cap\`
