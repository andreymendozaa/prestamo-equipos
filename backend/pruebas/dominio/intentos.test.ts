import { expect, it } from 'vitest'
import { crearLimiteIntentos } from '../../src/casos/intentos.ts'

it('la memoria de intentos tiene tope y descarta la llave más antigua', () => {
  const limite = crearLimiteIntentos(3)
  for (let i = 0; i < 50; i++) limite.reservar(`llave-${i}`, 1000 + i)
  expect(limite.cantidad).toBe(3)
})

it('un intento que no se pudo comprobar no cuenta', () => {
  const limite = crearLimiteIntentos()
  for (let i = 0; i < 20; i++) {
    limite.reservar('a', i)
    limite.descontar('a', i)
  }
  expect(limite.cantidad).toBe(0)
})
