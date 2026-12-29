import { readFileSync } from 'node:fs'

export interface Config {
  puerto: number
  limitePrestamosActivos: number
  zonaHoraria: string
  cookieSegura: boolean
  carpetaPublica: string | null
  claveDemo: string | null
  base: { host: string; port: number; database: string; user: string; password: string }
}

function entero(nombre: string, porDefecto: number, minimo: number): number {
  const texto = process.env[nombre]
  if (texto === undefined || texto === '') return porDefecto
  const valor = Number(texto)
  if (!Number.isInteger(valor) || valor < minimo) throw new Error(`${nombre} debe ser un entero mayor o igual a ${minimo}`)
  return valor
}

/** Lee una clave desde su archivo. En desarrollo, scripts/con-base.ts la entrega por variable. */
function secreto(archivo: string, variable: string): string | null {
  const directo = process.env[variable]
  if (directo) return directo
  try {
    return readFileSync(`${process.env.CARPETA_SECRETOS ?? '/secretos'}/${archivo}`, 'utf8').trim() || null
  } catch {
    return null
  }
}

export function leerConfig(): Config {
  const claveBase = secreto('clave_app', 'DB_CLAVE')
  if (!claveBase) throw new Error('No se encontró la clave de la base de datos')
  return {
    puerto: entero('PUERTO', 3000, 1),
    limitePrestamosActivos: entero('LIMITE_PRESTAMOS_ACTIVOS', 3, 1),
    zonaHoraria: process.env.ZONA_HORARIA || 'America/Bogota',
    cookieSegura: process.env.COOKIE_SEGURA === 'true',
    carpetaPublica: process.env.CARPETA_PUBLICA || null,
    claveDemo: secreto('clave_demo', 'CLAVE_DEMO'),
    base: {
      host: process.env.DB_HOST || '127.0.0.1',
      port: entero('DB_PUERTO', 5432, 1),
      database: process.env.DB_NOMBRE || 'prestamos',
      user: 'prestamos_app',
      password: claveBase,
    },
  }
}
