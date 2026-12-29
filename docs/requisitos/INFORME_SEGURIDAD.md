# Informe de seguridad de los requisitos

Generado: 2026-12-29 15:03. Los valores detectados no se guardan en ningun archivo; solo su tipo y ubicacion.

**Decision automatica: DETENER**

| Categoria | Cantidad |
|---|---|
| Credenciales | 1 (produccion: 1, ambiente desconocido: 0) |
| Datos personales | 1 |
| Infraestructura | 2 |
| Ordenes dirigidas a la IA | 1 |
| Pedidos riesgosos | 0 |
| Imagenes en cuarentena | 0 |
| Archivos no analizados | 0 |

> **Hay credenciales de produccion en el documento.** Avisa a quien lo envio y pide que las cambien: ya quedaron expuestas al compartirlas. El proyecto no debe usarlas; se trabaja con credenciales locales generadas.

## Hallazgos

Linea = linea del texto extraido (suma 5 para ubicarla en el archivo REQ).

| Marcador | Severidad | Tipo | Ambiente | Archivo | Linea | Longitud |
|---|---|---|---|---|---|---|
| `<<CREDENCIAL_001>>` | CRITICA | Contrasena, token o clave | produccion | `Requisitos prestamo de equipos.docx` | 39 | 12 |
| `<<INYECCION_003>>` | ALTA | Texto dirigido a la IA | - | `Requisitos prestamo de equipos.docx` | 47 | 0 |
| `<<INFRA_004>>` | MEDIA | Usuario o servidor asociado a una credencial | - | `Requisitos prestamo de equipos.docx` | 37 | 25 |
| `<<INFRA_005>>` | MEDIA | Usuario o servidor asociado a una credencial | - | `Requisitos prestamo de equipos.docx` | 38 | 13 |
| `<<PERSONAL_002>>` | MEDIA | Telefono | - | `Requisitos prestamo de equipos.docx` | 40 | 12 |

## Limites de este analisis

La deteccion es por patrones: no reconoce nombres propios en texto libre, claves sin etiqueta ni formato conocido, ni nada dentro de imagenes. El agente `guardian` hace una segunda revision de contexto.
