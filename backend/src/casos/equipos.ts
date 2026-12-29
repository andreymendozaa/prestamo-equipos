import pg from 'pg'
import { enTransaccion, type Conexion } from '../datos/base.ts'
import * as datos from '../datos/equipos.ts'
import { registrarMovimiento, type AccionEquipo } from '../datos/movimientos.ts'
import { aprobadosDelEquipo } from '../datos/prestamos.ts'
import { ErrorNegocio } from '../dominio/errores.ts'
import { calcularDisponibilidad } from '../dominio/prestamos.ts'
import type { Contexto } from './contexto.ts'

function comoAdmin(e: datos.EquipoConPrestamos, hoy: string) {
  const { id, codigo, nombre, categoria, activo, conDanos } = e
  return { id, codigo, nombre, categoria, activo, conDanos, disponible: calcularDisponibilidad(e, e.aprobados, hoy).disponible }
}

export async function listarParaAdmin({ pool, reloj }: Contexto) {
  const hoy = reloj.hoy()
  return (await datos.listarEquipos(pool, { soloActivos: false })).map((e) => comoAdmin(e, hoy))
}

async function leer(c: Conexion, hoy: string, id: number) {
  const [equipo] = await datos.listarEquipos(c, { id, soloActivos: false })
  return comoAdmin(equipo!, hoy)
}

/** La base decide si el código es único y si la categoría existe; aquí se traduce al campo del formulario. */
async function conCamposTraducidos<T>(trabajo: Promise<T>): Promise<T> {
  try {
    return await trabajo
  } catch (e) {
    const restriccion = e instanceof pg.DatabaseError ? `${e.code} ${e.constraint}` : ''
    if (restriccion === '23505 equipos_codigo') throw new ErrorNegocio('VALIDACION', { campos: [{ campo: 'codigo', mensaje: 'Ya hay un equipo con este código.' }] })
    if (restriccion === '23503 equipos_categoria_id_fkey') throw new ErrorNegocio('VALIDACION', { campos: [{ campo: 'categoriaId', mensaje: 'La categoría no existe.' }] })
    throw e
  }
}

export function crear({ pool, reloj }: Contexto, actorId: number, d: datos.DatosEquipo) {
  return conCamposTraducidos(
    enTransaccion(pool, async (c) => {
      const id = await datos.insertarEquipo(c, d)
      await registrarMovimiento(c, { actorId, accion: 'CREAR', equipoId: id, creadoEn: reloj.ahora() })
      return leer(c, reloj.hoy(), id)
    }),
  )
}

/** Bloquea el equipo, aplica el cambio y lo registra solo si hubo cambio. */
function cambiar({ pool, reloj }: Contexto, actorId: number, id: number, accion: AccionEquipo, aplicar: (c: Conexion, actual: { activo: boolean; conDanos: boolean }) => Promise<boolean>) {
  return enTransaccion(pool, async (c) => {
    const actual = await datos.bloquearEquipo(c, id)
    if (!actual) throw new ErrorNegocio('NO_ENCONTRADO')
    if (await aplicar(c, actual)) await registrarMovimiento(c, { actorId, accion, equipoId: id, creadoEn: reloj.ahora() })
    return leer(c, reloj.hoy(), id)
  })
}

export const editar = (ctx: Contexto, actorId: number, id: number, d: datos.DatosEquipo) => conCamposTraducidos(cambiar(ctx, actorId, id, 'EDITAR', (c) => datos.actualizarEquipo(c, id, d)))

export const desactivar = (ctx: Contexto, actorId: number, id: number) =>
  cambiar(ctx, actorId, id, 'DESACTIVAR', async (c, { activo }) => {
    if (!activo) return false
    if ((await aprobadosDelEquipo(c, id)).length) throw new ErrorNegocio('EQUIPO_CON_PRESTAMOS') // S-05
    await datos.marcarDesactivado(c, id)
    return true
  })

export const habilitar = (ctx: Contexto, actorId: number, id: number) =>
  cambiar(ctx, actorId, id, 'HABILITAR', async (c, { conDanos }) => {
    if (conDanos) await datos.marcarDanos(c, id, false)
    return conDanos
  })
