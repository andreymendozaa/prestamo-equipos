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

/** Todas las importaciones de un archivo: normales, de solo tipos, dinámicas y con require. */
function importaciones(archivo: string): string[] {
  const codigo = readFileSync(archivo, 'utf8')
  return [...codigo.matchAll(/\b(?:from|import|require)\s*\(?\s*['"`]([^'"`]+)['"`]/g)].map((m) => m[1]!)
}

it.each(Object.entries(PERMITIDO))('CA-58: la capa %s solo importa lo que le corresponde', (capa, permitido) => {
  const fuera = readdirSync(join(SRC, capa)).flatMap((archivo) =>
    importaciones(join(SRC, capa, archivo)).filter((ruta) => !permitido.test(ruta)).map((ruta) => `${archivo}: ${ruta}`),
  )
  expect(fuera).toEqual([])
})

it('CA-58: fuera de datos nadie importa el conector de PostgreSQL', () => {
  const archivos = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((a) => a.endsWith('.ts') && !/^datos[\\/]/.test(a))
  expect(archivos.length).toBeGreaterThan(10)
  expect(archivos.filter((a) => importaciones(join(SRC, a)).some((ruta) => ruta === 'pg'))).toEqual([])
})
