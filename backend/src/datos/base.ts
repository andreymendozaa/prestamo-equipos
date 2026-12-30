import pg from 'pg'
import type { Config } from '../config.ts'

// `date` se lee como texto: convertirlo a Date puede correrlo un día según la zona.
pg.types.setTypeParser(1082, (v) => v)
// count(*) es bigint; aquí nunca pasa de lo que cabe en un number.
pg.types.setTypeParser(20, Number)

export type Pool = pg.Pool
export type Conexion = pg.Pool | pg.PoolClient

export function crearPool(base: Config['base']): Pool {
  const pool = new pg.Pool({
    ...base,
    max: 10,
    connectionTimeoutMillis: 5_000,
    // Nada espera sin fin: una fila bloqueada, una consulta lenta o una transacción abandonada.
    lock_timeout: 5_000,
    statement_timeout: 10_000,
    idle_in_transaction_session_timeout: 10_000,
  })
  // Un corte de la base emite 'error' en cada conexión y, sin manejador, Node termina.
  // pool.on('error') solo cubre las conexiones libres: las prestadas necesitan el suyo.
  pool.on('connect', (c) => c.on('error', (e) => console.error('Conexión con la base interrumpida:', e.message)))
  pool.on('error', () => {})
  return pool
}

/** Para migrar y sembrar, que pueden tardar más que una petición. Dura hasta el fin de la transacción. */
export async function ampliarEsperas(c: pg.PoolClient): Promise<void> {
  await c.query("SET LOCAL lock_timeout = '2min'; SET LOCAL statement_timeout = '5min'; SET LOCAL idle_in_transaction_session_timeout = '2min'")
}

/** Nombre de la restricción que rechazó el cambio (clase 23 de SQLSTATE), o null si el error es otro. */
export function restriccionViolada(e: unknown): string | null {
  return e instanceof pg.DatabaseError && e.code?.startsWith('23') ? (e.constraint ?? null) : null
}

const esInterbloqueo = (e: unknown) => (e as { code?: unknown } | null)?.code === '40P01'

/**
 * Ejecuta el trabajo en una transacción. Ante un interbloqueo, PostgreSQL ya deshizo todo,
 * así que se repite una vez: el trabajo solo debe tener efectos en la base.
 */
export async function enTransaccion<T>(pool: Pool, trabajo: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  try {
    return await intentar(pool, trabajo)
  } catch (e) {
    if (!esInterbloqueo(e)) throw e
    return intentar(pool, trabajo)
  }
}

async function intentar<T>(pool: Pool, trabajo: (c: pg.PoolClient) => Promise<T>): Promise<T> {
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
