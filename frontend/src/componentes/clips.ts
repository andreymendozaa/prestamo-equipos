import type { Fecha, PrestamoPropio, RangoFechas } from '../api/tipos.ts'
import { sumarDias } from '../util/fechas.ts'

export interface Clip extends RangoFechas {
  tipo: 'aprobado' | 'vencido' | 'atraso' | 'pendiente' | 'ocupado'
  texto?: string
}

/** Los clips de un préstamo: si está vencido, los días de atraso van aparte y con rayas. */
export function clipsDe(p: Pick<PrestamoPropio, 'estado' | 'vencido' | 'fechaInicio' | 'fechaDevolucion'>, hoy: Fecha, texto?: string): Clip[] {
  const base = { desde: p.fechaInicio, hasta: p.fechaDevolucion, texto }
  if (p.estado === 'PENDIENTE') return [{ ...base, tipo: 'pendiente' }]
  if (p.estado !== 'APROBADO') return []
  if (!p.vencido) return [{ ...base, tipo: 'aprobado' }]
  return [{ ...base, tipo: 'vencido' }, { tipo: 'atraso', desde: sumarDias(p.fechaDevolucion, 1), hasta: hoy }]
}
