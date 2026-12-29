import { describe, expect, it } from 'vitest'
import { dia, montar, type Persona } from './apoyo.ts'

const e = montar({ limitePrestamosActivos: 3 })
const codigo = (r: { statusCode: number; json(): { codigo: string } }) => [r.statusCode, r.json().codigo]
const solicitar = (quien: Persona, equipoId: number, inicio: number, fin: number) => e.pedir('POST', '/prestamos', quien, { equipoId, fechaInicio: dia(inicio), fechaDevolucion: dia(fin) })
const aprobar = (quien: Persona, id: number) => e.pedir('POST', `/admin/prestamos/${id}/aprobar`, quien)
const rechazar = (quien: Persona, id: number, cuerpo: object = { motivo: 'Mantenimiento' }) => e.pedir('POST', `/admin/prestamos/${id}/rechazar`, quien, cuerpo)
const cuantos = async () => (await e.pool.query('SELECT count(*) AS n FROM prestamos')).rows[0].n
async function activos(estudianteId: number, n: number) {
  for (let i = 0; i < n; i++) await e.prestamo(estudianteId, await e.equipo(), 0, 3, 'APROBADO')
}

describe('HU-003: solicitar', () => {
  it('CA-09: crea la solicitud pendiente a su nombre y registra el movimiento', async () => {
    const p = await e.persona('ESTUDIANTE')
    const equipoId = await e.equipo({ nombre: 'Cámara' })
    const r = await solicitar(p, equipoId, 0, 2)
    expect(r.statusCode).toBe(201)
    const { id } = r.json()
    expect(r.json()).toEqual({
      id, equipo: { id: equipoId, codigo: expect.any(String), nombre: 'Cámara', categoria: { id: expect.any(Number), nombre: expect.any(String) } },
      fechaInicio: dia(0), fechaDevolucion: dia(2), estado: 'PENDIENTE', vencido: false, motivoRechazo: null, devueltoEn: null, creadoEn: '2027-01-12T15:00:00.000Z',
    })
    expect(await e.movimientos(id)).toEqual([{ actor: p.id, accion: 'SOLICITAR' }])
  })

  it('CA-10 RN-03: 6 y 7 días se aceptan, 8 se rechazan', async () => {
    const p = await e.persona('ESTUDIANTE')
    const equipo = await e.equipo()
    expect((await solicitar(p, equipo, 1, 6)).statusCode).toBe(201)
    expect((await solicitar(p, equipo, 1, 7)).statusCode).toBe(201)
    const r = await solicitar(p, equipo, 1, 8)
    expect(codigo(r)).toEqual([400, 'VALIDACION'])
    expect(r.json().campos).toEqual([{ campo: 'fechaDevolucion', mensaje: 'El préstamo puede durar máximo 7 días.' }])
    expect(await cuantos()).toBe(2)
  })

  it('CA-11 RN-04: si vence hoy puede solicitar; si venció ayer, no', async () => {
    const equipo = await e.equipo()
    const alDia = await e.persona('ESTUDIANTE')
    await e.prestamo(alDia.id, await e.equipo(), -3, 0, 'APROBADO')
    expect((await solicitar(alDia, equipo, 1, 2)).statusCode).toBe(201)
    const conVencido = await e.persona('ESTUDIANTE')
    await e.prestamo(conVencido.id, await e.equipo(), -3, -1, 'APROBADO')
    expect(codigo(await solicitar(conVencido, equipo, 1, 2))).toEqual([409, 'PRESTAMO_VENCIDO'])
  })

  it('CA-12: fechas faltantes, invertidas, pasadas o imposibles señalan el campo', async () => {
    const p = await e.persona('ESTUDIANTE')
    const equipoId = await e.equipo()
    const campos = async (cuerpo: object) => {
      const r = await e.pedir('POST', '/prestamos', p, cuerpo)
      expect(r.statusCode).toBe(400)
      return r.json().campos.map((c: { campo: string }) => c.campo)
    }
    expect(await campos({ equipoId, fechaInicio: dia(1) })).toEqual(['fechaDevolucion'])
    expect(await campos({ equipoId, fechaInicio: dia(3), fechaDevolucion: dia(2) })).toEqual(['fechaDevolucion'])
    expect(await campos({ equipoId, fechaInicio: dia(-1), fechaDevolucion: dia(2) })).toEqual(['fechaInicio'])
    expect(await campos({ equipoId, fechaInicio: '2027-02-30', fechaDevolucion: '2027-03-01' })).toEqual(['fechaInicio'])
    expect(await campos({ equipoId, fechaInicio: dia(1), fechaDevolucion: dia(2), estudianteId: 99 })).toEqual(['estudianteId'])
    expect(await campos({})).toEqual(['equipoId', 'fechaInicio', 'fechaDevolucion'])
    expect(await cuantos()).toBe(0)
  })

  it('CA-13: equipo desactivado o inexistente responden el mismo 404; con daños, 409', async () => {
    const p = await e.persona('ESTUDIANTE')
    expect(codigo(await solicitar(p, await e.equipo({ activo: false }), 1, 2))).toEqual([404, 'NO_ENCONTRADO'])
    expect(codigo(await solicitar(p, 999_999, 1, 2))).toEqual([404, 'NO_ENCONTRADO'])
    expect(codigo(await solicitar(p, await e.equipo({ conDanos: true }), 1, 2))).toEqual([409, 'EQUIPO_CON_DANOS'])
    expect(await cuantos()).toBe(0)
  })

  it('CAP-01 RN-02: con límite-1 activos puede solicitar; en el límite, no', async () => {
    const equipo = await e.equipo()
    const conCupo = await e.persona('ESTUDIANTE')
    await activos(conCupo.id, 2)
    expect((await solicitar(conCupo, equipo, 1, 2)).statusCode).toBe(201)
    const lleno = await e.persona('ESTUDIANTE')
    await activos(lleno.id, 3)
    const r = await solicitar(lleno, equipo, 1, 2)
    expect(codigo(r)).toEqual([409, 'LIMITE_PRESTAMOS'])
    expect(r.json().mensaje).toBe('Ya tienes 3 préstamos activos. Devuelve uno para solicitar otro.')
  })

  it('S-03: un cruce con fechas ocupadas no impide solicitar', async () => {
    const equipo = await e.equipo()
    await e.prestamo((await e.persona('ESTUDIANTE')).id, equipo, 1, 3, 'APROBADO')
    expect((await solicitar(await e.persona('ESTUDIANTE'), equipo, 2, 4)).statusCode).toBe(201)
  })
})

describe('HU-008: préstamos propios', () => {
  it('CA-28 y CA-30: lista solo los suyos, del más reciente al más antiguo; uno ajeno es 404', async () => {
    const p = await e.persona('ESTUDIANTE')
    const otro = await e.persona('ESTUDIANTE')
    const equipo = await e.equipo()
    const antiguo = await e.prestamo(p.id, equipo, -5, -2, 'APROBADO')
    e.avanzar(1000)
    const reciente = await e.prestamo(p.id, equipo, 1, 2, 'RECHAZADO')
    const ajeno = await e.prestamo(otro.id, equipo, 1, 2)
    const lista = (await e.pedir('GET', '/prestamos', p)).json()
    expect(lista.map((x: { id: number }) => x.id)).toEqual([reciente, antiguo])
    expect(lista[0]).toMatchObject({ estado: 'RECHAZADO', motivoRechazo: 'Motivo', vencido: false })
    expect(lista[1]).toMatchObject({ estado: 'APROBADO', vencido: true })
    expect((await e.pedir('GET', `/prestamos/${antiguo}`, p)).json()).toEqual(lista[1])
    expect(codigo(await e.pedir('GET', `/prestamos/${ajeno}`, p))).toEqual([404, 'NO_ENCONTRADO'])
  })
})

describe('HU-004: decidir', () => {
  async function preparar() {
    return { encargado: await e.persona('ENCARGADO'), estudiante: await e.persona('ESTUDIANTE'), otro: await e.persona('ESTUDIANTE'), equipo: await e.equipo() }
  }

  it('CA-14: aprueba sin cruces y registra quién lo hizo', async () => {
    const d = await preparar()
    const id = await e.prestamo(d.estudiante.id, d.equipo, 1, 3)
    const r = await aprobar(d.encargado, id)
    expect(r.statusCode).toBe(200)
    expect(Object.keys(r.json()).sort()).toEqual(['creadoEn', 'cruce', 'devueltoEn', 'equipo', 'estado', 'estadoEquipo', 'estudiante', 'fechaDevolucion', 'fechaInicio', 'id', 'impedimento', 'motivoRechazo', 'vencido'])
    expect(r.json()).toMatchObject({ id, estado: 'APROBADO', estudiante: { id: d.estudiante.id }, cruce: null, vencido: false })
    expect(await e.movimientos(id)).toEqual([{ actor: d.encargado.id, accion: 'APROBAR' }])
  })

  it('CA-15 RN-01: compartir un día da 409 y sigue pendiente; al día siguiente se aprueba', async () => {
    const d = await preparar()
    await e.prestamo(d.otro.id, d.equipo, 1, 3, 'APROBADO')
    const cruzada = await e.prestamo(d.estudiante.id, d.equipo, 3, 5)
    const contigua = await e.prestamo(d.estudiante.id, d.equipo, 4, 6)
    expect(codigo(await aprobar(d.encargado, cruzada))).toEqual([409, 'FECHAS_CRUZADAS'])
    expect(await e.estado(cruzada)).toBe('PENDIENTE')
    expect(await e.movimientos(cruzada)).toEqual([])
    expect((await aprobar(d.encargado, contigua)).statusCode).toBe(200)
  })

  it('CA-16: el rechazo exige motivo y lo guarda recortado', async () => {
    const d = await preparar()
    const id = await e.prestamo(d.estudiante.id, d.equipo, 1, 3)
    for (const cuerpo of [{}, { motivo: '' }, { motivo: '   \n ' }, { motivo: 'x'.repeat(501) }, { motivo: 'a\0b' }, { motivo: 5 }]) {
      const r = await rechazar(d.encargado, id, cuerpo)
      expect([r.statusCode, r.json().campos[0]?.campo]).toEqual([400, 'motivo'])
    }
    expect(await e.estado(id)).toBe('PENDIENTE')
    const r = await rechazar(d.encargado, id, { motivo: '  En <b>mantenimiento</b>. ' })
    expect(r.json()).toMatchObject({ estado: 'RECHAZADO', motivoRechazo: 'En <b>mantenimiento</b>.' })
    expect(await e.movimientos(id)).toEqual([{ actor: d.encargado.id, accion: 'RECHAZAR' }])
  })

  it('CA-18: una solicitud decidida no cambia', async () => {
    const d = await preparar()
    for (const estado of ['APROBADO', 'RECHAZADO', 'DEVUELTO'] as const) {
      const id = await e.prestamo(d.estudiante.id, await e.equipo(), 1, 3, estado)
      expect(codigo(await aprobar(d.encargado, id))).toEqual([409, 'ESTADO_NO_PERMITE'])
      expect(codigo(await rechazar(d.encargado, id))).toEqual([409, 'ESTADO_NO_PERMITE'])
      expect(await e.estado(id)).toBe(estado)
    }
  })

  it('CAP-01 RN-02: al aprobar, con límite-1 se acepta y en el límite se rechaza', async () => {
    const d = await preparar()
    await activos(d.estudiante.id, 2)
    const tercera = await e.prestamo(d.estudiante.id, d.equipo, 1, 3)
    const cuarta = await e.prestamo(d.estudiante.id, await e.equipo(), 1, 3)
    expect((await aprobar(d.encargado, tercera)).statusCode).toBe(200)
    expect(codigo(await aprobar(d.encargado, cuarta))).toEqual([409, 'LIMITE_PRESTAMOS'])
    expect(await e.estado(cuarta)).toBe('PENDIENTE')
  })

  it('S-04, T-03 y equipos: vencido sin devolver, solicitud caducada, desactivado y con daños', async () => {
    const d = await preparar()
    await e.prestamo(d.otro.id, d.equipo, -5, -1, 'APROBADO')
    expect(codigo(await aprobar(d.encargado, await e.prestamo(d.estudiante.id, d.equipo, 1, 3)))).toEqual([409, 'EQUIPO_SIN_DEVOLVER'])
    expect(codigo(await aprobar(d.encargado, await e.prestamo(d.estudiante.id, await e.equipo(), -3, -1)))).toEqual([409, 'SOLICITUD_CADUCADA'])
    const desactivado = await e.prestamo(d.estudiante.id, await e.equipo({ activo: false }), 1, 3)
    expect(codigo(await aprobar(d.encargado, desactivado))).toEqual([409, 'EQUIPO_DESACTIVADO'])
    expect((await rechazar(d.encargado, desactivado)).statusCode).toBe(200)
    expect(codigo(await aprobar(d.encargado, await e.prestamo(d.estudiante.id, await e.equipo({ conDanos: true }), 1, 3)))).toEqual([409, 'EQUIPO_CON_DANOS'])
  })

  it('la lista filtra por estado, ordena por inicio y avisa del cruce solo en las pendientes', async () => {
    const d = await preparar()
    const libre = await e.prestamo(d.estudiante.id, d.equipo, 6, 7)
    const cruzada = await e.prestamo(d.estudiante.id, d.equipo, 3, 5)
    const aprobado = await e.prestamo(d.otro.id, d.equipo, 1, 3, 'APROBADO')
    const vencido = await e.equipo()
    await e.prestamo(d.otro.id, vencido, -5, -1, 'APROBADO')
    const sobreVencido = await e.prestamo(d.estudiante.id, vencido, 8, 9)
    const pendientes = (await e.pedir('GET', '/admin/prestamos?estado=PENDIENTE', d.encargado)).json()
    expect(pendientes.map((p: { id: number; cruce: unknown }) => [p.id, p.cruce])).toEqual([
      [cruzada, { desde: dia(1), hasta: dia(3) }], [libre, null], [sobreVencido, { desde: dia(-5), hasta: dia(-1) }],
    ])
    const todos = (await e.pedir('GET', '/admin/prestamos', d.encargado)).json()
    expect(todos).toHaveLength(5)
    expect(todos.find((p: { id: number }) => p.id === aprobado).cruce).toBeNull()
    expect((await e.pedir('GET', '/admin/prestamos?estado=VENCIDO', d.encargado)).statusCode).toBe(400)
  })
})

describe('operaciones simultáneas', () => {
  // Se repite porque una carrera puede salir bien por casualidad.
  const VUELTAS = 8

  it('CA-17 RN-01: de dos aprobaciones que se cruzan, solo una queda', async () => {
    const encargado = await e.persona('ENCARGADO')
    for (let i = 0; i < VUELTAS; i++) {
      const equipo = await e.equipo()
      const a = await e.prestamo((await e.persona('ESTUDIANTE', false)).id, equipo, 1, 3)
      const b = await e.prestamo((await e.persona('ESTUDIANTE', false)).id, equipo, 3, 5)
      const r = await Promise.all([aprobar(encargado, a), aprobar(encargado, b)])
      expect(r.map((x) => x.statusCode).sort()).toEqual([200, 409])
      expect(r.find((x) => x.statusCode === 409)!.json().codigo).toBe('FECHAS_CRUZADAS')
      expect([await e.estado(a), await e.estado(b)].sort()).toEqual(['APROBADO', 'PENDIENTE'])
    }
  })

  it('RN-02: con un solo cupo y dos equipos distintos, solo una se aprueba', async () => {
    const encargado = await e.persona('ENCARGADO')
    for (let i = 0; i < VUELTAS; i++) {
      const { id } = await e.persona('ESTUDIANTE', false)
      await activos(id, 2)
      const a = await e.prestamo(id, await e.equipo(), 1, 3)
      const b = await e.prestamo(id, await e.equipo(), 1, 3)
      const r = await Promise.all([aprobar(encargado, a), aprobar(encargado, b)])
      expect(r.map((x) => x.statusCode).sort()).toEqual([200, 409])
      expect(r.find((x) => x.statusCode === 409)!.json().codigo).toBe('LIMITE_PRESTAMOS')
    }
  })

  it('CA-18: aprobar y rechazar a la vez la misma solicitud deja una sola decisión', async () => {
    const encargado = await e.persona('ENCARGADO')
    for (let i = 0; i < VUELTAS; i++) {
      const id = await e.prestamo((await e.persona('ESTUDIANTE', false)).id, await e.equipo(), 1, 3)
      const r = await Promise.all([aprobar(encargado, id), rechazar(encargado, id)])
      expect(r.map((x) => x.statusCode).sort()).toEqual([200, 409])
      expect(await e.movimientos(id)).toHaveLength(1)
    }
  })

  it('RN-01: si la base detecta el cruce al aprobar, la respuesta es 409 FECHAS_CRUZADAS', async () => {
    const encargado = await e.persona('ENCARGADO')
    const { id: estudianteId } = await e.persona('ESTUDIANTE', false)
    const equipo = await e.equipo()
    const id = await e.prestamo(estudianteId, equipo, 1, 3)
    // Otra conexión, por fuera de la API, inserta un aprobado y confirma mientras la API espera.
    const ajena = await e.pool.connect()
    try {
      await ajena.query('BEGIN')
      await ajena.query("INSERT INTO prestamos (estudiante_id, equipo_id, fecha_inicio, fecha_devolucion, estado, creado_en) VALUES ($1, $2, $3, $4, 'APROBADO', $5)", [estudianteId, equipo, dia(2), dia(4), e.reloj.ahora()])
      const respuesta = aprobar(encargado, id)
      const enEspera = async () => (await e.pool.query("SELECT count(*) AS n FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock'")).rows[0].n
      await expect.poll(enEspera, { timeout: 5000 }).toBe(1)
      await ajena.query('COMMIT')
      expect(codigo(await respuesta)).toEqual([409, 'FECHAS_CRUZADAS'])
    } finally {
      ajena.release()
    }
    expect(await e.estado(id)).toBe('PENDIENTE')
    expect(await e.movimientos(id)).toEqual([])
  })

  it('RN-01: la base sola impide dos aprobados que se cruzan', async () => {
    const { id } = await e.persona('ESTUDIANTE', false)
    const equipo = await e.equipo()
    await e.prestamo(id, equipo, 1, 3, 'APROBADO')
    await expect(e.prestamo(id, equipo, 3, 5, 'APROBADO')).rejects.toMatchObject({ code: '23P01' })
    await e.prestamo(id, equipo, 4, 6, 'APROBADO')
    await expect(e.prestamo(id, await e.equipo(), 1, 8)).rejects.toMatchObject({ code: '23514' })
  })
})
