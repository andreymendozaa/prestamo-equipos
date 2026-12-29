import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ampliarEsperas, enTransaccion, type Pool } from './base.ts'

const CARPETA = join(import.meta.dirname, '..', '..', 'migraciones')

/** Aplica en orden los .sql que falten. El bloqueo evita que dos procesos migren a la vez. */
export async function migrar(pool: Pool): Promise<string[]> {
  return enTransaccion(pool, async (c) => {
    await ampliarEsperas(c)
    await c.query('SELECT pg_advisory_xact_lock(7042026)')
    await c.query('CREATE TABLE IF NOT EXISTS migraciones (nombre text PRIMARY KEY, aplicada_en timestamptz NOT NULL DEFAULT now())')
    const { rows } = await c.query<{ nombre: string }>('SELECT nombre FROM migraciones')
    const hechas = new Set(rows.map((r) => r.nombre))
    const nuevas = readdirSync(CARPETA).filter((n) => n.endsWith('.sql') && !hechas.has(n)).sort()
    for (const nombre of nuevas) {
      await c.query(readFileSync(join(CARPETA, nombre), 'utf8'))
      await c.query('INSERT INTO migraciones (nombre) VALUES ($1)', [nombre])
    }
    return nuevas
  })
}
