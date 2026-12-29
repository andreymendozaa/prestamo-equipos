import { TriangleAlert } from 'lucide-react'
import type { Impedimento as Tipo } from '../api/tipos.ts'
import './impedimento.css'

const TEXTOS: Record<Tipo, string> = {
  EQUIPO_SIN_DEVOLVER: 'El equipo no ha vuelto de otro préstamo',
  EQUIPO_CON_DANOS: 'El equipo volvió con daños',
}

/** Aviso corto junto a un préstamo aprobado cuyo equipo no se puede entregar. No es un estado del préstamo. */
export function Impedimento({ tipo }: { tipo: Tipo | null }) {
  if (!tipo) return null
  return <div className="impedimento"><TriangleAlert size={16} strokeWidth={2} aria-hidden="true" /><span>{TEXTOS[tipo]}</span></div>
}
