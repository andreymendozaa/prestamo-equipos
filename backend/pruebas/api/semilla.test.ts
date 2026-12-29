import { describe, expect, it } from 'vitest'
import { codificarClave } from '../../src/casos/claves.ts'
import { sembrar } from '../../src/datos/semilla.ts'
import { CLAVE, HOY, montar } from './apoyo.ts'

const e = montar({ limitePrestamosActivos: 3 })
const cargar = (claveDemo: string | null = CLAVE) => sembrar(e.pool, { claveDemo, hoy: HOY, codificar: codificarClave })
const contar = async (tabla: string, condicion = 'true') => (await e.pool.query(`SELECT count(*) AS n FROM ${tabla} WHERE ${condicion}`)).rows[0].n

async function entrarComo(correo: string) {
  const r = await e.entrar(correo, CLAVE)
  expect(r.statusCode, correo).toBe(200)
  return { id: r.json().usuario.id, correo, encabezados: { cookie: `sesion=${r.cookies[0]!.value}`, 'x-csrf-token': r.json().csrfToken } }
}

describe('CA-40: datos de ejemplo', () => {
  it('carga una sola vez y solo con la base vacía', async () => {
    expect(await cargar()).toBe(true)
    expect(await cargar()).toBe(false)
    expect([await contar('usuarios'), await contar('equipos'), await contar('equipos', 'NOT activo'), await contar('equipos', 'con_danos')]).toEqual([10, 25, 1, 1])
  })

  it('sin la clave de demostración falla con un mensaje claro y no deja nada a medias', async () => {
    await expect(cargar(null)).rejects.toThrow(/clave_demo/)
    expect(await contar('usuarios')).toBe(0)
  })

  it('los usuarios entran de verdad y ven lo que se prometió', async () => {
    await cargar()
    const encargado = await entrarComo('encargado@example.com')
    const lista = (await e.pedir('GET', '/admin/prestamos', encargado)).json() as { estado: string; vencido: boolean; cruce: unknown; motivoRechazo: string | null }[]
    const cuantos = (estado: string) => lista.filter((p) => p.estado === estado)
    expect(cuantos('APROBADO')).toHaveLength(8)
    expect(lista.filter((p) => p.vencido)).toHaveLength(2)
    expect(cuantos('PENDIENTE')).toHaveLength(3)
    expect(cuantos('PENDIENTE').filter((p) => p.cruce)).toHaveLength(1)
    expect(cuantos('DEVUELTO').length).toBeGreaterThanOrEqual(3)
    expect(cuantos('RECHAZADO').every((p) => p.motivoRechazo)).toBe(true)

    const pedir = async (correo: string) => {
      const p = await entrarComo(correo)
      const libre = (await e.pedir('GET', '/equipos?disponible=true', p)).json()[0]
      return e.pedir('POST', '/prestamos', p, { equipoId: libre.id, fechaInicio: HOY, fechaDevolucion: HOY })
    }
    expect((await e.pedir('GET', '/prestamos', await entrarComo('estudiante1@example.com'))).json()).toEqual([])
    expect((await pedir('estudiante1@example.com')).statusCode).toBe(201)
    expect((await pedir('estudiante2@example.com')).json().codigo).toBe('PRESTAMO_VENCIDO')
    expect((await pedir('estudiante3@example.com')).json().codigo).toBe('LIMITE_PRESTAMOS')
  })

  it('los movimientos explican el estado de cada préstamo, en orden y sin fechas futuras', async () => {
    await cargar()
    const { rows } = await e.pool.query(`SELECT p.estado, array_agg(m.accion ORDER BY m.id) AS acciones, bool_and(m.creado_en <= $1) AS pasado
      FROM prestamos p JOIN movimientos m ON m.prestamo_id = p.id GROUP BY p.id`, [e.reloj.ahora()])
    const esperado: Record<string, string[]> = { PENDIENTE: ['SOLICITAR'], APROBADO: ['SOLICITAR', 'APROBAR'], RECHAZADO: ['SOLICITAR', 'RECHAZAR'], DEVUELTO: ['SOLICITAR', 'APROBAR', 'DEVOLVER'] }
    expect(rows).toHaveLength(await contar('prestamos'))
    for (const r of rows) expect([r.acciones, r.pasado]).toEqual([esperado[r.estado], true])
    expect(await contar('movimientos', "accion = 'CREAR'")).toBe(25)
  })
})
