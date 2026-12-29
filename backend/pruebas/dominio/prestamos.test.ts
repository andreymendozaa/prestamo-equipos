import { describe, expect, it } from 'vitest'
import { sumarDias, type Rango } from '../../src/dominio/fechas.ts'
import { calcularDisponibilidad, estaVencido, revisarAprobacion, revisarFechas, revisarSolicitud } from '../../src/dominio/prestamos.ts'

const HOY = '2027-01-12'
const rango = (inicio: number, fin: number): Rango => ({ desde: sumarDias(HOY, inicio), hasta: sumarDias(HOY, fin) })

describe('RN-03: duración', () => {
  it.each([[6, 5], [7, 6]])('RN-03: %i días se aceptan', (_dias, fin) => expect(revisarFechas(rango(0, fin), HOY)).toEqual([]))
  it('RN-03: 8 días se rechazan e indica el máximo', () => {
    expect(revisarFechas(rango(0, 7), HOY)).toEqual([{ campo: 'fechaDevolucion', mensaje: 'El préstamo puede durar máximo 7 días.' }])
  })
  it('un inicio pasado y una devolución anterior señalan su campo', () => {
    expect(revisarFechas(rango(-1, 2), HOY).map((c) => c.campo)).toEqual(['fechaInicio'])
    expect(revisarFechas(rango(2, 1), HOY).map((c) => c.campo)).toEqual(['fechaDevolucion'])
  })
})

describe('RN-04: vencidos', () => {
  const solicitud = (aprobados: Rango[]) => revisarSolicitud({ aprobadosDelEstudiante: aprobados, equipoConDanos: false, limite: 3, hoy: HOY })
  it('RN-04: si vence hoy, puede solicitar', () => expect(solicitud([rango(-3, 0)])).toBeNull())
  it('RN-04: si venció ayer, no puede', () => expect(solicitud([rango(-3, -1)])).toBe('PRESTAMO_VENCIDO'))
  it('solo un APROBADO puede estar vencido', () => {
    expect(estaVencido('APROBADO', sumarDias(HOY, -1), HOY)).toBe(true)
    expect(estaVencido('DEVUELTO', sumarDias(HOY, -1), HOY)).toBe(false)
    expect(estaVencido('PENDIENTE', sumarDias(HOY, -1), HOY)).toBe(false)
  })
})

describe('RN-02: límite de activos', () => {
  const activos = (n: number) => Array.from({ length: n }, () => rango(0, 3))
  const solicitud = (n: number, limite: number) => revisarSolicitud({ aprobadosDelEstudiante: activos(n), equipoConDanos: false, limite, hoy: HOY })
  it('RN-02: con límite-1 puede solicitar', () => expect(solicitud(2, 3)).toBeNull())
  it('RN-02: en el límite no puede', () => expect(solicitud(3, 3)).toBe('LIMITE_PRESTAMOS'))
  it('RN-02: el límite sale de la configuración', () => expect(solicitud(2, 2)).toBe('LIMITE_PRESTAMOS'))
  it('el vencido se informa antes que el límite, y el límite antes que los daños', () => {
    expect(revisarSolicitud({ aprobadosDelEstudiante: [...activos(2), rango(-3, -1)], equipoConDanos: true, limite: 3, hoy: HOY })).toBe('PRESTAMO_VENCIDO')
    expect(revisarSolicitud({ aprobadosDelEstudiante: activos(3), equipoConDanos: true, limite: 3, hoy: HOY })).toBe('LIMITE_PRESTAMOS')
    expect(revisarSolicitud({ aprobadosDelEstudiante: [], equipoConDanos: true, limite: 3, hoy: HOY })).toBe('EQUIPO_CON_DANOS')
  })
})

describe('aprobación: orden de las reglas del contrato', () => {
  const bueno = {
    estado: 'PENDIENTE' as const,
    fechas: rango(1, 4),
    equipo: { activo: true, conDanos: false },
    aprobadosDelEquipo: [] as Rango[],
    aprobadosDelEstudiante: [] as Rango[],
    limite: 3,
    hoy: HOY,
  }
  // Cada paso quita la primera falla de una solicitud que las tiene todas.
  const pasos = [
    ['ESTADO_NO_PERMITE', {}],
    ['SOLICITUD_CADUCADA', { estado: 'PENDIENTE' as const }],
    ['EQUIPO_DESACTIVADO', { fechas: rango(1, 4) }],
    ['EQUIPO_CON_DANOS', { equipo: { activo: true, conDanos: true } }],
    ['EQUIPO_SIN_DEVOLVER', { equipo: { activo: true, conDanos: false } }],
    ['FECHAS_CRUZADAS', { aprobadosDelEquipo: [rango(4, 6)] }],
    ['LIMITE_PRESTAMOS', { aprobadosDelEquipo: [rango(5, 6)] }],
    [null, { aprobadosDelEstudiante: [rango(0, 1), rango(0, 1)] }],
  ] as const
  it('avanza de una regla a la siguiente', () => {
    let datos: Parameters<typeof revisarAprobacion>[0] = {
      ...bueno,
      estado: 'RECHAZADO',
      fechas: rango(-4, -1),
      equipo: { activo: false, conDanos: true },
      aprobadosDelEquipo: [rango(-6, -1), rango(1, 2)],
      aprobadosDelEstudiante: [rango(0, 1), rango(0, 1), rango(0, 1)],
    }
    for (const [esperado, cambio] of pasos) {
      datos = { ...datos, ...cambio } as typeof datos
      expect(revisarAprobacion(datos)).toBe(esperado)
    }
  })
  it('se puede aprobar si la devolución es hoy', () => expect(revisarAprobacion({ ...bueno, fechas: rango(-2, 0) })).toBeNull())
})

describe('S-07: disponibilidad', () => {
  const equipo = { activo: true, conDanos: false }
  it('libre, ocupado hoy y ocupado después', () => {
    expect(calcularDisponibilidad(equipo, [], HOY).disponible).toBe(true)
    expect(calcularDisponibilidad(equipo, [rango(-2, 0)], HOY).disponible).toBe(false)
    expect(calcularDisponibilidad(equipo, [rango(1, 3)], HOY).disponible).toBe(true)
  })
  it('con daños o desactivado no está disponible', () => {
    expect(calcularDisponibilidad({ activo: true, conDanos: true }, [], HOY).disponible).toBe(false)
    expect(calcularDisponibilidad({ activo: false, conDanos: false }, [], HOY).disponible).toBe(false)
  })
  it('un vencido lo ocupa hasta hoy', () => {
    expect(calcularDisponibilidad(equipo, [rango(-5, -2)], HOY)).toEqual({ disponible: false, pendientePorDevolver: true, fechasOcupadas: [rango(-5, 0)] })
  })
})
