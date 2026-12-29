import type { CampoInvalido, CodigoError } from './errores.ts'
import { diasDelRango, seCruzan, type Rango } from './fechas.ts'

/** RN-03: contando el día de inicio y el de devolución. */
export const MAX_DIAS_PRESTAMO = 7

export type EstadoPrestamo = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | 'DEVUELTO'
export type EstadoEquipo = 'BUENO' | 'CON_DANOS'

/** Un préstamo aprobado vence al día siguiente de su devolución pactada (S-10). */
export function estaVencido(estado: EstadoPrestamo, fechaDevolucion: string, hoy: string): boolean {
  return estado === 'APROBADO' && fechaDevolucion < hoy
}

const hayVencido = (aprobados: Rango[], hoy: string) => aprobados.some((p) => estaVencido('APROBADO', p.hasta, hoy))

export function revisarFechas(fechas: Rango, hoy: string): CampoInvalido[] {
  const campos: CampoInvalido[] = []
  if (fechas.desde < hoy) campos.push({ campo: 'fechaInicio', mensaje: 'El préstamo no puede empezar antes de hoy.' })
  if (fechas.hasta < fechas.desde) {
    campos.push({ campo: 'fechaDevolucion', mensaje: 'La devolución no puede ser anterior al inicio.' })
  } else if (diasDelRango(fechas) > MAX_DIAS_PRESTAMO) {
    campos.push({ campo: 'fechaDevolucion', mensaje: `El préstamo puede durar máximo ${MAX_DIAS_PRESTAMO} días.` })
  }
  return campos
}

/** Primera regla que impide solicitar, en el orden del contrato, o null. */
export function revisarSolicitud(d: {
  aprobadosDelEstudiante: Rango[]
  equipoConDanos: boolean
  limite: number
  hoy: string
}): CodigoError | null {
  if (hayVencido(d.aprobadosDelEstudiante, d.hoy)) return 'PRESTAMO_VENCIDO' // RN-04
  if (d.aprobadosDelEstudiante.length >= d.limite) return 'LIMITE_PRESTAMOS' // RN-02
  if (d.equipoConDanos) return 'EQUIPO_CON_DANOS'
  return null
}

/** Primera regla que impide aprobar, en el orden del contrato, o null. */
export function revisarAprobacion(d: {
  estado: EstadoPrestamo
  fechas: Rango
  equipo: { activo: boolean; conDanos: boolean }
  aprobadosDelEquipo: Rango[]
  aprobadosDelEstudiante: Rango[]
  limite: number
  hoy: string
}): CodigoError | null {
  if (d.estado !== 'PENDIENTE') return 'ESTADO_NO_PERMITE'
  if (d.fechas.hasta < d.hoy) return 'SOLICITUD_CADUCADA'
  if (!d.equipo.activo) return 'EQUIPO_DESACTIVADO'
  if (d.equipo.conDanos) return 'EQUIPO_CON_DANOS'
  if (hayVencido(d.aprobadosDelEquipo, d.hoy)) return 'EQUIPO_SIN_DEVOLVER' // S-04
  if (d.aprobadosDelEquipo.some((p) => seCruzan(p, d.fechas))) return 'FECHAS_CRUZADAS' // RN-01
  if (d.aprobadosDelEstudiante.length >= d.limite) return 'LIMITE_PRESTAMOS' // RN-02
  return null
}

/** Aviso para el encargado: por qué no podrá entregar un préstamo ya aprobado. No cambia las reglas. */
export function calcularImpedimento(
  p: { estado: EstadoPrestamo; fechaDevolucion: string },
  equipo: { conDanos: boolean; otroSinDevolver: boolean },
  hoy: string,
): 'EQUIPO_SIN_DEVOLVER' | 'EQUIPO_CON_DANOS' | null {
  if (p.estado !== 'APROBADO' || estaVencido(p.estado, p.fechaDevolucion, hoy)) return null
  if (equipo.otroSinDevolver) return 'EQUIPO_SIN_DEVOLVER'
  return equipo.conDanos ? 'EQUIPO_CON_DANOS' : null
}

export interface Disponibilidad {
  disponible: boolean
  pendientePorDevolver: boolean
  fechasOcupadas: Rango[]
}

/** Situación de un equipo hoy, según sus préstamos aprobados sin devolver (S-07). */
export function calcularDisponibilidad(equipo: { activo: boolean; conDanos: boolean }, aprobados: Rango[], hoy: string): Disponibilidad {
  const pendientePorDevolver = hayVencido(aprobados, hoy)
  const ocupadoHoy = aprobados.some((p) => seCruzan(p, { desde: hoy, hasta: hoy }))
  return {
    disponible: equipo.activo && !equipo.conDanos && !pendientePorDevolver && !ocupadoHoy,
    pendientePorDevolver,
    // Un vencido sigue ocupando el equipo, al menos hasta hoy.
    fechasOcupadas: aprobados.map((p) => ({ desde: p.desde, hasta: p.hasta < hoy ? hoy : p.hasta })),
  }
}
