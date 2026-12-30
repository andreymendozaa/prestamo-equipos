import { expect, it } from 'vitest'
import { enTransaccion } from '../../src/datos/base.ts'
import { registrarMovimiento } from '../../src/datos/movimientos.ts'
import { montar } from './apoyo.ts'

const e = montar()

it('un corte de la base en plena transacción rechaza la operación y el servicio sigue', async () => {
  let pid = 0
  const cortada = enTransaccion(e.pool, async (c) => {
    pid = (await c.query('SELECT pg_backend_pid() AS pid')).rows[0].pid
    await e.pool.query('SELECT pg_terminate_backend($1)', [pid])
    // La conexión está prestada y sin consulta en curso: es el caso que tumbaba el proceso.
    await new Promise((r) => setTimeout(r, 200))
    await c.query('SELECT 1')
  })
  await expect(cortada).rejects.toThrow()
  const pids = await Promise.all(Array.from({ length: 10 }, async () => (await e.pool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid))
  expect(pids).not.toContain(pid)
  expect((await e.app.inject({ url: '/api/salud' })).statusCode).toBe(200)
})

it('un interbloqueo real se reintenta y ambas transacciones terminan', async () => {
  const [a, b] = [(await e.persona('ESTUDIANTE', false)).id, (await e.persona('ESTUDIANTE', false)).id]
  let intentos = 0
  let listas = 0
  // Barrera: nadie pide la segunda fila hasta que ambas transacciones tengan la primera.
  const ambas = Promise.withResolvers<void>()
  const cruzar = (primero: number, segundo: number) =>
    enTransaccion(e.pool, async (c) => {
      intentos++
      await c.query('UPDATE usuarios SET nombre = nombre WHERE id = $1', [primero])
      if (++listas === 2) ambas.resolve()
      await ambas.promise
      await c.query('UPDATE usuarios SET nombre = nombre WHERE id = $1', [segundo])
    })
  await Promise.all([cruzar(a, b), cruzar(b, a)])
  expect(intentos).toBe(3)
})

it('solo se reintenta una vez, y solo ante un interbloqueo', async () => {
  for (const [code, esperados] of [['40P01', 2], ['55P03', 1]] as const) {
    let intentos = 0
    const falla = Object.assign(new Error('fallo'), { code })
    await expect(enTransaccion(e.pool, async () => { intentos++; throw falla })).rejects.toBe(falla)
    expect(intentos).toBe(esperados)
  }
})

it('una fila bloqueada más de 5 s responde el 500 genérico', async () => {
  const encargado = await e.persona('ENCARGADO')
  const equipo = await e.equipo()
  const ajena = await e.pool.connect()
  try {
    await ajena.query('BEGIN')
    await ajena.query('SELECT 1 FROM equipos WHERE id = $1 FOR UPDATE', [equipo])
    const r = await e.pedir('POST', `/admin/equipos/${equipo}/desactivar`, encargado)
    expect(r.statusCode).toBe(500)
    expect(r.json()).toMatchObject({ codigo: 'ERROR_INTERNO', mensaje: 'Algo falló de nuestro lado. Inténtalo de nuevo.', campos: [] })
  } finally {
    await ajena.query('ROLLBACK')
    ajena.release()
  }
})

it('la base rechaza cambiar o borrar movimientos', async () => {
  const { id } = await e.persona('ENCARGADO', false)
  await registrarMovimiento(e.pool, { actorId: id, accion: 'CREAR', equipoId: await e.equipo(), creadoEn: e.reloj.ahora() })
  await expect(e.pool.query("UPDATE movimientos SET accion = 'EDITAR'")).rejects.toMatchObject({ code: '23001' })
  await expect(e.pool.query('DELETE FROM movimientos')).rejects.toMatchObject({ code: '23001' })
  expect((await e.pool.query('SELECT accion FROM movimientos')).rows).toEqual([{ accion: 'CREAR' }])
})
