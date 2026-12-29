import pg from 'pg'
import type { Config } from '../config.ts'

// `date` se lee como texto: convertirlo a Date puede correrlo un día según la zona.
pg.types.setTypeParser(1082, (v) => v)
// count(*) es bigint; aquí nunca pasa de lo que cabe en un number.
pg.types.setTypeParser(20, Number)

export type Pool = pg.Pool
export type Conexion = pg.Pool | pg.PoolClient

export function crearPool(base: Config['base']): Pool {
  const pool = new pg.Pool({ ...base, max: 10, connectionTimeoutMillis: 5_000 })
  // Sin este manejador, un corte de la base tumba el proceso.
  pool.on('error', (e) => console.error('Conexión con la base interrumpida:', e.message))
  return pool
}

export async function enTransaccion<T>(pool: Pool, trabajo: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  const c = await pool.connect()
  let roto: Error | undefined
  try {
    await c.query('BEGIN')
    const resultado = await trabajo(c)
    await c.query('COMMIT')
    return resultado
  } catch (e) {
    try {
      await c.query('ROLLBACK')
    } catch (fallo) {
      roto = fallo as Error
    }
    throw e
  } finally {
    c.release(roto)
  }
}
