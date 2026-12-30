import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

// CA-58: las dependencias van hacia adentro (http → casos → datos → dominio).
const SRC = join(import.meta.dirname, '..', '..', 'src')
const PERMITIDO: Record<string, RegExp> = {
  dominio: /^\.\/[^/]+$/,
  datos: /^(\.\/|\.\.\/dominio\/|\.\.\/config\.ts$|pg$|node:)/,
  casos: /^(\.\/|\.\.\/(datos|dominio)\/|\.\.\/(config|reloj)\.ts$|node:|@node-rs\/argon2$)/,
  http: /^(\.\/|\.\.\/(casos|dominio)\/|node:|zod$|@?fastify)/,
}

it.each(Object.entries(PERMITIDO))('CA-58: la capa %s solo importa lo que le corresponde', (capa, permitido) => {
  const fuera = readdirSync(join(SRC, capa)).flatMap((archivo) => {
    const codigo = readFileSync(join(SRC, capa, archivo), 'utf8')
    return [...codigo.matchAll(/(?:from|import) '([^']+)'/g)].map((m) => m[1]!).filter((ruta) => !permitido.test(ruta)).map((ruta) => `${archivo}: ${ruta}`)
  })
  expect(fuera).toEqual([])
})
