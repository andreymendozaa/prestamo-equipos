import { enTransaccion, restriccionViolada, type Conexion } from '../datos/base.ts'
import { bloquearEquipo, marcarDanos } from '../datos/equipos.ts'
import { registrarMovimiento } from '../datos/movimientos.ts'
import * as datos from '../datos/prestamos.ts'
import { bloquearUsuario } from '../datos/usuarios.ts'
import { ErrorNegocio, type CodigoError } from '../dominio/errores.ts'
import type { Rango } from '../dominio/fechas.ts'
import { calcularImpedimento, estaVencido, revisarAprobacion, revisarFechas, revisarSolicitud, type EstadoEquipo, type EstadoPrestamo } from '../dominio/prestamos.ts'
import type { Contexto } from './contexto.ts'

function comoPropio(p: datos.PrestamoGuardado, hoy: string) {
  const { id, equipo, fechaInicio, fechaDevolucion, estado, motivoRechazo, devueltoEn, creadoEn } = p
  return { id, equipo, fechaInicio, fechaDevolucion, estado, vencido: estaVencido(estado, fechaDevolucion, hoy), motivoRechazo, devueltoEn, creadoEn }
}

export function comoAdmin(p: datos.PrestamoGuardado, hoy: string) {
  const { id, estudiante, equipo, fechaInicio, fechaDevolucion, estado, motivoRechazo, devueltoEn, estadoEquipo, cruce, creadoEn } = p
  return {
    id, estudiante, equipo, fechaInicio, fechaDevolucion, estado, motivoRechazo, devueltoEn, estadoEquipo, cruce, creadoEn,
    vencido: estaVencido(estado, fechaDevolucion, hoy),
    impedimento: calcularImpedimento(p, { conDanos: p.equipoConDanos, otroSinDevolver: p.otroSinDevolver }, hoy),
  }
}

const plural = (limite: number) => `${limite} ${limite === 1 ? 'préstamo activo' : 'préstamos activos'}`

/** La base impidió dos aprobados que se cruzan (RN-01). */
const esCruceEnLaBase = (e: unknown) => restriccionViolada(e) === 'prestamos_sin_cruce'

export async function listarPropios({ pool, reloj }: Contexto, estudianteId: number) {
  const hoy = reloj.hoy()
  return (await datos.listarPrestamos(pool, hoy, { estudianteId }, 'recientes')).map((p) => comoPropio(p, hoy))
}

async function leerPropio(c: Conexion, hoy: string, estudianteId: number, id: number) {
  const [prestamo] = await datos.listarPrestamos(c, hoy, { id, estudianteId })
  if (!prestamo) throw new ErrorNegocio('NO_ENCONTRADO')
  return comoPropio(prestamo, hoy)
}

export const consultarPropio = ({ pool, reloj }: Contexto, estudianteId: number, id: number) => leerPropio(pool, reloj.hoy(), estudianteId, id)

export async function solicitar({ pool, reloj, config }: Contexto, estudianteId: number, equipoId: number, fechas: Rango) {
  const hoy = reloj.hoy()
  const campos = revisarFechas(fechas, hoy)
  if (campos.length) throw new ErrorNegocio('VALIDACION', { campos })

  return enTransaccion(pool, async (c) => {
    await bloquearUsuario(c, estudianteId)
    const equipo = await bloquearEquipo(c, equipoId)
    if (!equipo?.activo) throw new ErrorNegocio('NO_ENCONTRADO')

    const limite = config.limitePrestamosActivos
    const falla = revisarSolicitud({ aprobadosDelEstudiante: await datos.aprobadosDelEstudiante(c, estudianteId), equipoConDanos: equipo.conDanos, limite, hoy })
    if (falla === 'LIMITE_PRESTAMOS') throw new ErrorNegocio(falla, { mensaje: `Ya tienes ${plural(limite)}. Devuelve uno para solicitar otro.` })
    if (falla) throw new ErrorNegocio(falla)

    const creadoEn = reloj.ahora()
    const id = await datos.insertarSolicitud(c, { estudianteId, equipoId, fechas, creadoEn })
    await registrarMovimiento(c, { actorId: estudianteId, accion: 'SOLICITAR', prestamoId: id, creadoEn })
    return leerPropio(c, hoy, estudianteId, id)
  })
}

export async function listarTodos({ pool, reloj }: Contexto, estado: EstadoPrestamo | undefined) {
  const hoy = reloj.hoy()
  return (await datos.listarPrestamos(pool, hoy, estado ? { estado } : {})).map((p) => comoAdmin(p, hoy))
}

interface Decision {
  estudianteId: number
  equipoId: number
  equipo: { activo: boolean; conDanos: boolean }
  prestamo: { estado: EstadoPrestamo } & Rango
}

/**
 * Bloquea en el orden único estudiante, equipo, préstamo y entrega el estado ya bloqueado.
 * Toda operación que decide sobre un préstamo pasa por aquí.
 */
async function decidir<T>(ctx: Contexto, id: number, trabajo: (c: Conexion, d: Decision) => Promise<T>): Promise<T> {
  return enTransaccion(ctx.pool, async (c) => {
    const partes = await datos.buscarPartes(c, id)
    if (!partes) throw new ErrorNegocio('NO_ENCONTRADO')
    await bloquearUsuario(c, partes.estudianteId)
    const equipo = (await bloquearEquipo(c, partes.equipoId))!
    return trabajo(c, { ...partes, equipo, prestamo: await datos.bloquearPrestamo(c, id) })
  })
}

async function leerAdmin(c: Conexion, hoy: string, id: number) {
  const [prestamo] = await datos.listarPrestamos(c, hoy, { id })
  return comoAdmin(prestamo!, hoy)
}

export async function aprobar(ctx: Contexto, encargadoId: number, id: number) {
  const { reloj, config } = ctx
  const limite = config.limitePrestamosActivos
  const fallar = (codigo: CodigoError): never => {
    throw new ErrorNegocio(codigo, codigo === 'LIMITE_PRESTAMOS' ? { mensaje: `El estudiante ya tiene ${plural(limite)}. Debe devolver uno antes de aprobarle otro.` } : {})
  }
  try {
    return await decidir(ctx, id, async (c, { estudianteId, equipoId, equipo, prestamo }) => {
      const hoy = reloj.hoy()
      const falla = revisarAprobacion({
        estado: prestamo.estado,
        fechas: prestamo,
        equipo,
        aprobadosDelEquipo: await datos.aprobadosDelEquipo(c, equipoId),
        aprobadosDelEstudiante: await datos.aprobadosDelEstudiante(c, estudianteId),
        limite,
        hoy,
      })
      if (falla) fallar(falla)
      await datos.marcarAprobado(c, id)
      await registrarMovimiento(c, { actorId: encargadoId, accion: 'APROBAR', prestamoId: id, creadoEn: reloj.ahora() })
      return leerAdmin(c, hoy, id)
    })
  } catch (e) {
    if (esCruceEnLaBase(e)) return fallar('FECHAS_CRUZADAS')
    throw e
  }
}

export function rechazar(ctx: Contexto, encargadoId: number, id: number, motivo: string) {
  return decidir(ctx, id, async (c, { prestamo }) => {
    if (prestamo.estado !== 'PENDIENTE') throw new ErrorNegocio('ESTADO_NO_PERMITE')
    await datos.marcarRechazado(c, id, motivo)
    await registrarMovimiento(c, { actorId: encargadoId, accion: 'RECHAZAR', prestamoId: id, creadoEn: ctx.reloj.ahora() })
    return leerAdmin(c, ctx.reloj.hoy(), id)
  })
}

/** Sirve para un préstamo a tiempo, vencido o que aún no empieza: devolver libera los días restantes (S-04). */
export function devolver(ctx: Contexto, encargadoId: number, id: number, estadoEquipo: EstadoEquipo) {
  return decidir(ctx, id, async (c, { equipoId, prestamo }) => {
    if (prestamo.estado !== 'APROBADO') throw new ErrorNegocio('ESTADO_NO_PERMITE')
    const ahora = ctx.reloj.ahora()
    await datos.marcarDevuelto(c, id, estadoEquipo, ahora)
    // "Bueno" no quita una marca anterior: eso lo hace el encargado al habilitar (S-06).
    if (estadoEquipo === 'CON_DANOS') await marcarDanos(c, equipoId, true)
    await registrarMovimiento(c, { actorId: encargadoId, accion: 'DEVOLVER', prestamoId: id, creadoEn: ahora })
    return leerAdmin(c, ctx.reloj.hoy(), id)
  })
}
