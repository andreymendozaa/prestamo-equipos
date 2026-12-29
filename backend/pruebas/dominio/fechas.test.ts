import { describe, expect, it } from 'vitest'
import { diasDelRango, esFechaValida, seCruzan, sumarDias } from '../../src/dominio/fechas.ts'
import { crearReloj } from '../../src/reloj.ts'

describe('fechas', () => {
  it.each(['2028-02-29', '2027-12-31'])('%s es válida', (f) => expect(esFechaValida(f)).toBe(true))
  it.each(['2027-02-29', '2027-13-01', '2027-1-01', '01/02/2027', '', '2027-01-01T00:00'])('"%s" no es válida', (f) => expect(esFechaValida(f)).toBe(false))
  it('suma días cruzando mes y año', () => {
    expect(sumarDias('2026-12-29', 6)).toBe('2027-01-04')
    expect(sumarDias('2028-03-01', -1)).toBe('2028-02-29')
  })
  it('la duración cuenta ambos extremos', () => {
    expect(diasDelRango({ desde: '2027-01-12', hasta: '2027-01-12' })).toBe(1)
    expect(diasDelRango({ desde: '2027-01-12', hasta: '2027-01-18' })).toBe(7)
  })
  it('S-10: hoy se calcula en Bogotá, no en UTC', () => {
    expect(crearReloj('America/Bogota', () => new Date('2027-01-13T04:59:00Z')).hoy()).toBe('2027-01-12')
    expect(crearReloj('America/Bogota', () => new Date('2027-01-13T05:00:00Z')).hoy()).toBe('2027-01-13')
  })
})

describe('RN-01: cruce de fechas', () => {
  const base = { desde: '2027-01-12', hasta: '2027-01-15' }
  it.each([
    ['empieza el día en que termina el otro', { desde: '2027-01-15', hasta: '2027-01-16' }, true],
    ['termina el día en que empieza el otro', { desde: '2027-01-10', hasta: '2027-01-12' }, true],
    ['queda dentro', { desde: '2027-01-13', hasta: '2027-01-14' }, true],
    ['lo contiene', { desde: '2027-01-11', hasta: '2027-01-17' }, true],
    ['empieza al día siguiente', { desde: '2027-01-16', hasta: '2027-01-18' }, false],
    ['termina el día anterior', { desde: '2027-01-09', hasta: '2027-01-11' }, false],
  ])('RN-01: %s', (_caso, otro, esperado) => {
    expect(seCruzan(base, otro)).toBe(esperado)
    expect(seCruzan(otro, base)).toBe(esperado)
  })
})
