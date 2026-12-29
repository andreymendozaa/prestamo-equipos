import { enTransaccion } from '../datos/base.ts'
import { listarEquipos } from '../datos/equipos.ts'
import { listarPrestamos } from '../datos/prestamos.ts'
import { calcularDisponibilidad } from '../dominio/prestamos.ts'
import type { Contexto } from './contexto.ts'
import { comoAdmin } from './prestamos.ts'

export async function consultarTablero({ pool, reloj }: Contexto) {
  const hoy = reloj.hoy()
  return enTransaccion(pool, async (c) => {
    // Las dos consultas ven la misma foto: un equipo no sale prestado y disponible a la vez.
    await c.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY')
    const activos = (await listarPrestamos(c, hoy, { estado: 'APROBADO' })).map((p) => comoAdmin(p, hoy))
    const equipos = await listarEquipos(c, { soloActivos: true })
    return {
      hoy,
      activos,
      vencidos: activos.filter((p) => p.vencido),
      disponibles: equipos.filter((e) => calcularDisponibilidad(e, e.aprobados, hoy).disponible).map(({ id, codigo, nombre, categoria }) => ({ id, codigo, nombre, categoria })),
    }
  })
}
