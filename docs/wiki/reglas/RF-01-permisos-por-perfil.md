# RF-01 — Cada perfil ve y ejecuta solo sus opciones

**HECHO** · Fuente: [REQ-001, líneas 14, 15 y 18](../../requisitos/REQ-001-requisitos-prestamo-de-equipos.md).

Hay dos perfiles, estudiante y encargado. **El permiso lo decide el backend**; ocultar una opción en la interfaz es una ayuda, no el control.

| Caso | Resultado |
|---|---|
| Sin sesión | 401 |
| Con el otro perfil | 403 `SIN_PERMISO` |
| Escritura sin el token CSRF | 403 `CSRF_INVALIDO` |
| Préstamo de otro estudiante | 404, igual que si no existiera |
| Ruta nueva sin perfil declarado | La aplicación no arranca |

## Dónde se cumple
- **Backend:** `permitir`, `protegerRutas` y `exigirPerfilDeclarado` en [acceso.ts](../../../backend/src/http/acceso.ts).
- **Interfaz:** rutas por perfil en [App.tsx](../../../frontend/src/App.tsx) y menú en [Marco.tsx](../../../frontend/src/componentes/Marco.tsx).

## Qué la demuestra
- [permisos.test.ts](../../../backend/pruebas/api/permisos.test.ts): recorre todas las rutas registradas (CA-03).
- [sesion.test.tsx](../../../frontend/pruebas/sesion.test.tsx): CA-04 y CA-34.

## Relacionadas
[RN-05](RN-05-cuenta-oculta.md) · [Seguridad](../arquitectura.md)
