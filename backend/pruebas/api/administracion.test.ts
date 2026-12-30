import { describe, expect, it } from 'vitest'
import { sembrar } from '../../src/datos/semilla.ts'
import { CLAVE, dia, HOY, montar, type Persona } from './apoyo.ts'

const e = montar({ limitePrestamosActivos: 3 })
const codigo = (r: { statusCode: number; json(): { codigo: string } }) => [r.statusCode, r.json().codigo]
const ids = (lista: { id: number }[]) => lista.map((x) => x.id)
const devolver = (quien: Persona, id: number, cuerpo: object = { estadoEquipo: 'BUENO' }) => e.pedir('POST', `/admin/prestamos/${id}/devolver`, quien, cuerpo)
const aprobar = (quien: Persona, id: number) => e.pedir('POST', `/admin/prestamos/${id}/aprobar`, quien)
const desactivar = (quien: Persona, id: number) => e.pedir('POST', `/admin/equipos/${id}/desactivar`, quien)
const habilitar = (quien: Persona, id: number) => e.pedir('POST', `/admin/equipos/${id}/habilitar`, quien)
const solicitar = (quien: Persona, equipoId: number) => e.pedir('POST', '/prestamos', quien, { equipoId, fechaInicio: dia(1), fechaDevolucion: dia(2) })
const catalogo = async (quien: Persona) => ids((await e.pedir('GET', '/equipos', quien)).json())
const acciones = async (equipoId: number) => (await e.pool.query('SELECT accion FROM movimientos WHERE equipo_id = $1 ORDER BY id', [equipoId])).rows.map((m) => m.accion)

async function personas() {
  return { encargado: await e.persona('ENCARGADO'), estudiante: await e.persona('ESTUDIANTE') }
}

describe('HU-005: devolver', () => {
  it.each([['a tiempo', -2, 2], ['el día que vence', -2, 0], ['vencido', -5, -1], ['antes de empezar', 2, 4]])('CA-19: %s, guarda la fecha y el estado', async (_caso, inicio, fin) => {
    const { encargado, estudiante } = await personas()
    const id = await e.prestamo(estudiante.id, await e.equipo(), inicio, fin, 'APROBADO')
    const r = await devolver(encargado, id)
    expect(r.statusCode).toBe(200)
    expect(r.json()).toMatchObject({ id, estado: 'DEVUELTO', vencido: false, devueltoEn: '2027-01-12T15:00:00.000Z', estadoEquipo: 'BUENO', cruce: null })
    expect(await e.movimientos(id)).toEqual([{ actor: encargado.id, accion: 'DEVOLVER' }])
  })

  it('S-04: devolver antes libera los días restantes y el cupo; RN-04: devolver el vencido deja solicitar', async () => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo()
    const vencido = await e.prestamo(estudiante.id, await e.equipo(), -4, -1, 'APROBADO')
    const vigente = await e.prestamo(estudiante.id, equipo, 0, 5, 'APROBADO')
    expect(codigo(await solicitar(estudiante, equipo))).toEqual([409, 'PRESTAMO_VENCIDO'])
    await devolver(encargado, vencido)
    const nueva = await solicitar(estudiante, equipo)
    expect(nueva.statusCode).toBe(201)
    expect(codigo(await aprobar(encargado, nueva.json().id))).toEqual([409, 'FECHAS_CRUZADAS'])
    await devolver(encargado, vigente)
    expect((await aprobar(encargado, nueva.json().id)).statusCode).toBe(200)
  })

  it('CA-20: sin estado del equipo o con uno inválido no se guarda y señala el campo', async () => {
    const { encargado, estudiante } = await personas()
    const id = await e.prestamo(estudiante.id, await e.equipo(), 0, 2, 'APROBADO')
    for (const cuerpo of [{}, { estadoEquipo: '' }, { estadoEquipo: 'ROTO' }, { estadoEquipo: null }]) {
      const r = await devolver(encargado, id, cuerpo)
      expect([r.statusCode, r.json().campos.map((c: { campo: string }) => c.campo)]).toEqual([400, ['estadoEquipo']])
    }
    expect(await e.estado(id)).toBe('APROBADO')
  })

  it('CA-21: lo que no está aprobado o ya se devolvió responde 409 y no cambia', async () => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo()
    for (const estado of ['PENDIENTE', 'RECHAZADO', 'DEVUELTO'] as const) {
      const id = await e.prestamo(estudiante.id, equipo, 1, 3, estado)
      expect(codigo(await devolver(encargado, id, { estadoEquipo: 'CON_DANOS' }))).toEqual([409, 'ESTADO_NO_PERMITE'])
      expect(await e.estado(id)).toBe(estado)
    }
    expect((await e.pool.query('SELECT con_danos FROM equipos WHERE id = $1', [equipo])).rows[0].con_danos).toBe(false)
  })
})

describe('HU-006: administrar equipos', () => {
  it('CA-22: crear y editar se ven en el catálogo; el código queda en mayúsculas', async () => {
    const { encargado, estudiante } = await personas()
    const camaras = await e.categoria('Cámaras')
    const tripodes = await e.categoria('Trípodes')
    const r = await e.pedir('POST', '/admin/equipos', encargado, { codigo: ' cam-90 ', nombre: ' Cámara nueva ', categoriaId: camaras })
    expect(r.statusCode).toBe(201)
    const { id } = r.json()
    expect(r.json()).toEqual({ id, codigo: 'CAM-90', nombre: 'Cámara nueva', categoria: { id: camaras, nombre: 'Cámaras' }, activo: true, conDanos: false, disponible: true })
    expect(await catalogo(estudiante)).toEqual([id])

    const cambio = { codigo: 'TRI-90', nombre: 'Trípode', categoriaId: tripodes }
    const editado = await e.pedir('PUT', `/admin/equipos/${id}`, encargado, cambio)
    expect(editado.json()).toMatchObject({ id, codigo: 'TRI-90', nombre: 'Trípode', categoria: { id: tripodes, nombre: 'Trípodes' } })
    expect((await e.pedir('GET', `/equipos/${id}`, estudiante)).json()).toMatchObject({ codigo: 'TRI-90', nombre: 'Trípode' })
    // Guardar lo mismo no es un cambio.
    expect((await e.pedir('PUT', `/admin/equipos/${id}`, encargado, cambio)).statusCode).toBe(200)
    expect(await acciones(id)).toEqual(['CREAR', 'EDITAR'])
  })

  it('CA-23: los datos inválidos señalan su campo y no se guardan', async () => {
    const { encargado } = await personas()
    const categoriaId = await e.categoria('Cámaras')
    const equipo = await e.equipo({ categoriaId })
    const bueno = { codigo: 'CAM-91', nombre: 'Cámara', categoriaId }
    const casos: [object, string[]][] = [
      [{}, ['codigo', 'nombre', 'categoriaId']],
      [{ ...bueno, nombre: '   ' }, ['nombre']],
      [{ ...bueno, nombre: 'x'.repeat(121) }, ['nombre']],
      [{ ...bueno, codigo: 'A' }, ['codigo']],
      [{ ...bueno, codigo: 'CÁM 1' }, ['codigo']],
      [{ ...bueno, codigo: 'A'.repeat(21) }, ['codigo']],
      [{ ...bueno, categoriaId: 999_999 }, ['categoriaId']],
      [{ ...bueno, categoriaId: 3_000_000_000 }, ['categoriaId']],
      [{ ...bueno, activo: false }, ['activo']],
    ]
    for (const [cuerpo, campos] of casos) {
      for (const [metodo, url] of [['POST', '/admin/equipos'], ['PUT', `/admin/equipos/${equipo}`]] as const) {
        const r = await e.pedir(metodo, url, encargado, cuerpo)
        expect([r.statusCode, r.json().campos.map((c: { campo: string }) => c.campo)], `${metodo} ${JSON.stringify(cuerpo)}`).toEqual([400, campos])
      }
    }
    expect((await e.pedir('GET', '/admin/equipos', encargado)).json()).toHaveLength(1)
  })

  it('T-05: un código repetido, aun en minúsculas, señala el campo al crear y al editar', async () => {
    const { encargado } = await personas()
    const categoriaId = await e.categoria('Cámaras')
    const datos = { codigo: 'CAM-92', nombre: 'Cámara', categoriaId }
    await e.pedir('POST', '/admin/equipos', encargado, datos)
    const otro = await e.equipo({ categoriaId })
    for (const r of [await e.pedir('POST', '/admin/equipos', encargado, { ...datos, codigo: 'cam-92' }), await e.pedir('PUT', `/admin/equipos/${otro}`, encargado, datos)]) {
      expect(codigo(r)).toEqual([400, 'VALIDACION'])
      expect(r.json().campos).toEqual([{ campo: 'codigo', mensaje: 'Ya hay un equipo con este código.' }])
    }
  })

  it('CA-24: desactivar lo saca del catálogo, conserva el historial y repetirlo no cambia nada', async () => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo()
    const devuelto = await e.prestamo(estudiante.id, equipo, -5, -3, 'DEVUELTO')
    for (let i = 0; i < 2; i++) {
      const r = await desactivar(encargado, equipo)
      expect([r.statusCode, r.json().activo, r.json().disponible]).toEqual([200, false, false])
    }
    expect(await acciones(equipo)).toEqual(['DESACTIVAR'])
    expect(await catalogo(estudiante)).toEqual([])
    expect(ids((await e.pedir('GET', '/admin/equipos', encargado)).json())).toEqual([equipo])
    expect(ids((await e.pedir('GET', '/prestamos', estudiante)).json())).toEqual([devuelto])
  })
})

describe('HU-013: daños y desactivación con préstamos', () => {
  it('CA-46: con daños deja de estar disponible hasta habilitarlo', async () => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo()
    const pendiente = await e.prestamo(estudiante.id, equipo, 3, 4)
    const r = await devolver(encargado, await e.prestamo(estudiante.id, equipo, -1, 1, 'APROBADO'), { estadoEquipo: 'CON_DANOS' })
    expect(r.json().estadoEquipo).toBe('CON_DANOS')
    const ver = async () => (await e.pedir('GET', `/equipos/${equipo}`, estudiante)).json()
    expect(await ver()).toMatchObject({ disponible: false, conDanos: true })
    expect(codigo(await solicitar(estudiante, equipo))).toEqual([409, 'EQUIPO_CON_DANOS'])
    expect(codigo(await aprobar(encargado, pendiente))).toEqual([409, 'EQUIPO_CON_DANOS'])
    for (let i = 0; i < 2; i++) expect((await habilitar(encargado, equipo)).json()).toMatchObject({ conDanos: false, disponible: true })
    expect(await acciones(equipo)).toEqual(['HABILITAR'])
    expect(await ver()).toMatchObject({ disponible: true, conDanos: false })
    expect((await solicitar(estudiante, equipo)).statusCode).toBe(201)
    expect((await aprobar(encargado, pendiente)).statusCode).toBe(200)
  })

  it('una devolución "Bueno" no quita una marca de daños anterior, y habilitar no reactiva', async () => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo({ conDanos: true })
    await devolver(encargado, await e.prestamo(estudiante.id, equipo, -1, 1, 'APROBADO'))
    expect((await e.pedir('GET', '/admin/equipos', encargado)).json()[0].conDanos).toBe(true)
    await desactivar(encargado, equipo)
    expect((await habilitar(encargado, equipo)).json()).toMatchObject({ activo: false, conDanos: false, disponible: false })
  })

  it.each([['vigente', -1, 1], ['futuro', 3, 5], ['vencido', -4, -1]])('CA-47: con un préstamo %s sin devolver no se desactiva', async (_caso, inicio, fin) => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo()
    const id = await e.prestamo(estudiante.id, equipo, inicio, fin, 'APROBADO')
    expect(codigo(await desactivar(encargado, equipo))).toEqual([409, 'EQUIPO_CON_PRESTAMOS'])
    expect(await catalogo(estudiante)).toEqual([equipo])
    await devolver(encargado, id)
    expect((await desactivar(encargado, equipo)).statusCode).toBe(200)
  })

  it('CA-48: con solicitudes pendientes se desactiva; aprobarlas da 409 y se pueden rechazar', async () => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo()
    const id = await e.prestamo(estudiante.id, equipo, 1, 3)
    expect((await desactivar(encargado, equipo)).statusCode).toBe(200)
    expect(codigo(await aprobar(encargado, id))).toEqual([409, 'EQUIPO_DESACTIVADO'])
    const r = await e.pedir('POST', `/admin/prestamos/${id}/rechazar`, encargado, { motivo: 'El equipo salió de servicio.' })
    expect(r.json()).toMatchObject({ estado: 'RECHAZADO', motivoRechazo: 'El equipo salió de servicio.' })
  })
})

it('impedimento: avisa en un aprobado no vencido si el equipo no ha vuelto o tiene daños', async () => {
  const { encargado, estudiante } = await personas()
  const equipo = await e.equipo()
  const vencido = await e.prestamo(estudiante.id, equipo, -4, -1, 'APROBADO')
  const futuro = await e.prestamo(estudiante.id, equipo, 2, 3, 'APROBADO')
  const pendiente = await e.prestamo(estudiante.id, equipo, 5, 6)
  const ver = async () => Object.fromEntries((await e.pedir('GET', '/admin/prestamos', encargado)).json().map((p: { id: number; impedimento: string | null }) => [p.id, p.impedimento]))
  expect(await ver()).toEqual({ [vencido]: null, [futuro]: 'EQUIPO_SIN_DEVOLVER', [pendiente]: null })
  await devolver(encargado, vencido, { estadoEquipo: 'CON_DANOS' })
  expect(await ver()).toEqual({ [vencido]: null, [futuro]: 'EQUIPO_CON_DANOS', [pendiente]: null })
  expect((await e.pedir('GET', '/admin/tablero', encargado)).json().activos).toMatchObject([{ id: futuro, impedimento: 'EQUIPO_CON_DANOS' }])
  await habilitar(encargado, equipo)
  expect(await ver()).toEqual({ [vencido]: null, [futuro]: null, [pendiente]: null })
})

describe('HU-007: tablero', () => {
  const ver = async (quien: Persona) => (await e.pedir('GET', '/admin/tablero', quien)).json()

  it('CA-25: con los datos de ejemplo coincide con una consulta independiente a la base', async () => {
    await sembrar(e.pool, { claveDemo: CLAVE, hoy: HOY, codificar: async () => 'hash-de-prueba' })
    const t = await ver(await e.persona('ENCARGADO'))
    const base = async (sql: string) => ids((await e.pool.query(sql, [HOY])).rows).sort((a, b) => a - b)
    const orden = (lista: { id: number }[]) => ids(lista).sort((a, b) => a - b)
    expect(t.hoy).toBe(HOY)
    expect(orden(t.activos)).toEqual(await base("SELECT id FROM prestamos WHERE estado = 'APROBADO' AND $1::date IS NOT NULL"))
    expect(orden(t.vencidos)).toEqual(await base("SELECT id FROM prestamos WHERE estado = 'APROBADO' AND fecha_devolucion < $1::date"))
    expect(orden(t.disponibles)).toEqual(await base(`SELECT id FROM equipos WHERE activo AND NOT con_danos AND id NOT IN
      (SELECT equipo_id FROM prestamos WHERE estado = 'APROBADO' AND fecha_inicio <= $1::date)`))
    // 25 equipos menos 1 desactivado, 1 con daños y 6 prestados hoy; los 2 préstamos futuros no ocupan hoy.
    expect([t.activos.length, t.vencidos.length, t.disponibles.length]).toEqual([8, 2, 17])
    expect(Object.keys(t.disponibles[0]).sort()).toEqual(['categoria', 'codigo', 'id', 'nombre'])
  })

  it('CA-26: el día de la devolución no está vencido; al día siguiente, sí', async () => {
    const { encargado, estudiante } = await personas()
    const id = await e.prestamo(estudiante.id, await e.equipo(), -2, 0, 'APROBADO')
    expect(await ver(encargado)).toMatchObject({ activos: [{ id, vencido: false }], vencidos: [], disponibles: [] })
    // Un minuto antes y uno después de la medianoche de Bogotá, con la sesión renovada.
    e.avanzar((13 * 60 + 59) * 60_000)
    expect((await ver(await e.persona('ENCARGADO'))).vencidos).toEqual([])
    e.avanzar(2 * 60_000)
    expect(await ver(await e.persona('ENCARGADO'))).toMatchObject({ hoy: dia(1), activos: [{ id, vencido: true }], vencidos: [{ id }], disponibles: [] })
  })

  it('CA-27: al devolver sale de activos y vencidos, y el equipo vuelve a estar disponible', async () => {
    const { encargado, estudiante } = await personas()
    const equipo = await e.equipo()
    await devolver(encargado, await e.prestamo(estudiante.id, equipo, -4, -1, 'APROBADO'))
    expect(await ver(encargado)).toMatchObject({ activos: [], vencidos: [], disponibles: [{ id: equipo }] })
  })
})

describe('operaciones simultáneas de administración', () => {
  const VUELTAS = 8

  it('CA-47 y CA-48: aprobar mientras se desactiva nunca deja un préstamo aprobado de un equipo desactivado', async () => {
    const { encargado } = await personas()
    for (let i = 0; i < VUELTAS; i++) {
      const equipo = await e.equipo()
      const id = await e.prestamo((await e.persona('ESTUDIANTE', false)).id, equipo, 1, 3)
      const orden = i % 2 ? [aprobar(encargado, id), desactivar(encargado, equipo)] : [desactivar(encargado, equipo), aprobar(encargado, id)]
      const r = await Promise.all(orden)
      expect(r.map((x) => x.statusCode).sort()).toEqual([200, 409])
      expect(['EQUIPO_CON_PRESTAMOS', 'EQUIPO_DESACTIVADO']).toContain(r.find((x) => x.statusCode === 409)!.json().codigo)
    }
  })

  it('RN-01: aprobar mientras se devuelve el préstamo que se cruza da 200 o 409, sin dos aprobados a la vez', async () => {
    const { encargado, estudiante } = await personas()
    for (let i = 0; i < VUELTAS; i++) {
      const equipo = await e.equipo()
      const vigente = await e.prestamo(estudiante.id, equipo, 1, 3, 'APROBADO')
      const solicitud = await e.prestamo((await e.persona('ESTUDIANTE', false)).id, equipo, 2, 4)
      const orden = [() => aprobar(encargado, solicitud), () => devolver(encargado, vigente)]
      if (i % 2) orden.reverse()
      const r = await Promise.all(orden.map((f) => f()))
      const [aprobacion, devolucion] = i % 2 ? [r[1]!, r[0]!] : [r[0]!, r[1]!]
      expect(devolucion.statusCode).toBe(200)
      expect([200, 409]).toContain(aprobacion.statusCode)
      expect(aprobacion.json().codigo).toBe(aprobacion.statusCode === 409 ? 'FECHAS_CRUZADAS' : undefined)
      expect(await e.estado(vigente)).toBe('DEVUELTO')
      expect(await e.estado(solicitud)).toBe(aprobacion.statusCode === 200 ? 'APROBADO' : 'PENDIENTE')
    }
  })

  it('CA-21: de dos devoluciones del mismo préstamo, solo una se registra', async () => {
    const { encargado, estudiante } = await personas()
    for (let i = 0; i < VUELTAS; i++) {
      const id = await e.prestamo(estudiante.id, await e.equipo(), 0, 1, 'APROBADO')
      const r = await Promise.all([devolver(encargado, id), devolver(encargado, id, { estadoEquipo: 'CON_DANOS' })])
      expect(r.map((x) => x.statusCode).sort()).toEqual([200, 409])
      expect(await e.movimientos(id)).toHaveLength(1)
    }
  })

  it('T-05: de dos equipos creados a la vez con el mismo código, solo uno queda', async () => {
    const { encargado } = await personas()
    const categoriaId = await e.categoria('Cámaras')
    for (let i = 0; i < VUELTAS; i++) {
      const crear = () => e.pedir('POST', '/admin/equipos', encargado, { codigo: `NUE-${i}`, nombre: 'Nuevo', categoriaId })
      const r = await Promise.all([crear(), crear()])
      expect(r.map((x) => x.statusCode).sort()).toEqual([201, 400])
      expect(r.find((x) => x.statusCode === 400)!.json().campos[0].campo).toBe('codigo')
    }
  })
})
