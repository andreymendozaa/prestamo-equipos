# Lecciones

Fallas reales de este proyecto. Cada una dice cómo se vio, por qué pasó y qué hacer.

| Síntoma | Causa | Qué hacer |
|---|---|---|
| Un corte de la base cerraba toda la aplicación | `pool.on('error')` solo cubre las conexiones libres; las prestadas emiten su propio `error` | Atender el error de cada conexión, como en [base.ts](../../backend/src/datos/base.ts) |
| La consola mostraba un 401 en cada visita sin sesión | `GET /sesion` trataba "nadie ha entrado" como error | Responde 204 sin cookie, y 401 solo con una cookie vencida o inventada |
| `npm test` recreaba la base de la demostración | Las pruebas usaban el mismo proyecto de Docker | Las pruebas usan `prestamo-equipos-dev`; ver [con-base.ts](../../backend/scripts/con-base.ts) |
| La aplicación podía leer la clave de administrador de la base | El volumen de claves daba lectura a todos los usuarios | Cada clave la lee solo quien la necesita: [generar-secretos.sh](../../db/generar-secretos.sh) |
| Una ruta consultaba la base sin pasar por los casos | Nada revisaba las dependencias entre capas | [capas.test.ts](../../backend/pruebas/dominio/capas.test.ts) falla si vuelve a pasar |
| El análisis de código existía, pero tenía avisos sin atender | Nadie lo ejecutaba | Corre en cada commit y un aviso lo hace fallar |
| El control de secretos daba por limpio un error de su propia búsqueda | Un `\|\| true` igualaba "no encontró nada" con "falló" | Un control distingue los dos casos y ante un error se detiene. Se prueba metiendo la falla: [revisar-secretos.sh](../../scripts/revisar-secretos.sh) |
| `docker compose up` arrancaba la versión anterior sin avisar | La imagen tiene un nombre fijo y Docker reutiliza la que ya existe | `pull_policy: build` en [compose.yml](../../compose.yml). Al verificar, comprobar qué versión corre, no solo que responda |

Contexto: [arquitectura](arquitectura.md) · [riesgos](riesgos.md)
