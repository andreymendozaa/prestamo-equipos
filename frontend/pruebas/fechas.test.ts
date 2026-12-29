import { describe, expect, it } from 'vitest'
import { delAl, diaCompleto, diaDeMarca, diasDesde, diferencia, lunesDe, rango, seCruzan, sumarDias } from '../src/util/fechas.ts'
import { validarFechas } from '../src/paginas/estudiante/Solicitar.tsx'
import { HOY } from './ejemplos.ts'

describe('fechas', () => {
  it('suma días sin moverse por la zona horaria, el fin de mes ni el año bisiesto', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29')
    expect(sumarDias('2027-03-01', -1)).toBe('2027-02-28')
    expect(diferencia('2027-01-15', '2027-01-21')).toBe(6)
  })
  it('encuentra el lunes de la semana, también en domingo y en lunes', () => {
    expect(lunesDe('2027-01-12')).toBe('2027-01-11')
    expect(lunesDe('2027-01-17')).toBe('2027-01-11')
    expect(lunesDe('2027-01-11')).toBe('2027-01-11')
    expect(diasDesde(lunesDe(HOY))).toHaveLength(14)
  })
  it('escribe rangos en español', () => {
    expect(delAl({ desde: '2026-10-19', hasta: '2026-10-23' })).toBe('del 19 al 23 de octubre')
    expect(rango({ desde: '2026-10-28', hasta: '2026-11-03' })).toBe('28 de octubre al 3 de noviembre')
    expect(rango({ desde: '2026-12-30', hasta: '2027-01-02' })).toBe('30 de diciembre de 2026 al 2 de enero de 2027')
    expect(rango({ desde: '2026-10-19', hasta: '2026-10-19' })).toBe('19 de octubre')
    expect(diaCompleto('2026-10-18')).toBe('domingo 18 de octubre')
  })
  it('compartir un solo día es cruzarse; el día siguiente, no', () => {
    expect(seCruzan({ desde: '2027-01-01', hasta: '2027-01-05' }, { desde: '2027-01-05', hasta: '2027-01-06' })).toBe(true)
    expect(seCruzan({ desde: '2027-01-01', hasta: '2027-01-05' }, { desde: '2027-01-06', hasta: '2027-01-07' })).toBe(false)
  })
  it('pasa las marcas UTC al día de Bogotá', () => expect(diaDeMarca('2027-01-06T02:30:00Z')).toBe('2027-01-05'))
})

describe('validarFechas (CA-10, CA-12)', () => {
  const reglas = { hoy: HOY, maxDiasPrestamo: 7, maxPrestamosActivos: 3 }
  it('acepta D+6 y rechaza D+7 diciendo hasta cuándo', () => {
    expect(validarFechas('2027-01-15', '2027-01-21', reglas)).toEqual({})
    expect(validarFechas('2027-01-15', '2027-01-22', reglas).fechaDevolucion).toBe('El préstamo dura máximo 7 días. Elige hasta el 21 de enero.')
  })
  it('marca fechas faltantes, pasadas o al revés', () => {
    expect(Object.keys(validarFechas('', '', reglas))).toEqual(['fechaInicio', 'fechaDevolucion'])
    expect(validarFechas('2027-01-11', '2027-01-12', reglas).fechaInicio).toMatch(/pasado/)
    expect(validarFechas('2027-01-15', '2027-01-14', reglas).fechaDevolucion).toMatch(/antes del inicio/)
    expect(validarFechas(HOY, HOY, reglas)).toEqual({})
  })
})
