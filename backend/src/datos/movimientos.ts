import type { Conexion } from './base.ts'

export type AccionPrestamo = 'SOLICITAR' | 'APROBAR' | 'RECHAZAR' | 'DEVOLVER'
export type AccionEquipo = 'CREAR' | 'EDITAR' | 'DESACTIVAR' | 'HABILITAR'

export type Movimiento = { actorId: number; creadoEn: Date } & (
  | { accion: AccionPrestamo; prestamoId: number }
  | { accion: AccionEquipo; equipoId: number }
)

/** Se llama siempre dentro de la transacción que cambia el dato. */
export async function registrarMovimiento(c: Conexion, m: Movimiento): Promise<void> {
  await c.query('INSERT INTO movimientos (actor_id, accion, prestamo_id, equipo_id, creado_en) VALUES ($1, $2, $3, $4, $5)', [
    m.actorId,
    m.accion,
    'prestamoId' in m ? m.prestamoId : null,
    'equipoId' in m ? m.equipoId : null,
    m.creadoEn,
  ])
}
