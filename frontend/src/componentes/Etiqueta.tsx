import { Ban, Check, Clock, Lock, TriangleAlert, Undo2, Wrench, X } from 'lucide-react'
import type { PrestamoPropio } from '../api/tipos.ts'
import './etiqueta.css'

const ICONOS = { disponible: Check, ocupado: Lock, vencido: TriangleAlert, pendiente: Clock, aprobado: Check, rechazado: X, devuelto: Undo2, danado: Wrench, desactivado: Ban }
export type TipoEstado = keyof typeof ICONOS

export function Etiqueta({ tipo, children }: { tipo: TipoEstado; children: string }) {
  const Icono = ICONOS[tipo]
  return <span className={`est ${tipo}`}><Icono size={14} strokeWidth={2.4} aria-hidden="true" />{children}</span>
}

const DE_PRESTAMO = { PENDIENTE: ['pendiente', 'Pendiente'], APROBADO: ['aprobado', 'Aprobado'], RECHAZADO: ['rechazado', 'Rechazado'], DEVUELTO: ['devuelto', 'Devuelto'] } as const

export function EtiquetaPrestamo({ prestamo }: { prestamo: Pick<PrestamoPropio, 'estado' | 'vencido'> }) {
  if (prestamo.vencido) return <Etiqueta tipo="vencido">Vencido</Etiqueta>
  const [tipo, texto] = DE_PRESTAMO[prestamo.estado]
  return <Etiqueta tipo={tipo}>{texto}</Etiqueta>
}
