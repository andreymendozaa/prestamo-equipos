import type { Fecha, Reglas } from '../../api/tipos.ts'
import { diaMes, diferencia, sumarDias } from '../../util/fechas.ts'

export type Errores = Partial<Record<'fechaInicio' | 'fechaDevolucion', string>>

/** Anticipa los errores de fecha junto al campo. El backend vuelve a validar todo. */
export function validarFechas(inicio: Fecha, devolucion: Fecha, { hoy, maxDiasPrestamo }: Reglas): Errores {
  const e: Errores = {}
  if (!inicio) e.fechaInicio = 'Elige la fecha de inicio.'
  else if (inicio < hoy) e.fechaInicio = `El inicio no puede ser en el pasado. Elige desde hoy, ${diaMes(hoy)}.`
  if (!devolucion) e.fechaDevolucion = 'Elige la fecha de devolución.'
  else if (inicio && devolucion < inicio) e.fechaDevolucion = `La devolución no puede ser antes del inicio. Elige desde el ${diaMes(inicio)}.`
  else if (inicio && inicio >= hoy && diferencia(inicio, devolucion) >= maxDiasPrestamo) {
    e.fechaDevolucion = `El préstamo dura máximo ${maxDiasPrestamo} días. Elige hasta el ${diaMes(sumarDias(inicio, maxDiasPrestamo - 1))}.`
  }
  return e
}
