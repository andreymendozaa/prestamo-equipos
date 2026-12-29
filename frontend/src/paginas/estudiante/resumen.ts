import type { PrestamoPropio } from '../../api/tipos.ts'

/** Lo que la interfaz anticipa sobre los préstamos propios. La decisión siempre es del backend. */
export function resumir(prestamos: PrestamoPropio[], maximo: number) {
  const activos = prestamos.filter((p) => p.estado === 'APROBADO')
  return {
    activos: activos.length,
    maximo,
    enLimite: activos.length >= maximo,
    vencidos: activos.filter((p) => p.vencido),
    pendientes: prestamos.filter((p) => p.estado === 'PENDIENTE'),
  }
}
export type Resumen = ReturnType<typeof resumir>

export const textoActivos = ({ activos, maximo }: Resumen) => `Tienes ${activos} de ${maximo} préstamos activos`
export const textoLimite = ({ maximo }: Resumen) => `Llegaste al límite de ${maximo} préstamos activos. Devuelve uno para solicitar otro.`
