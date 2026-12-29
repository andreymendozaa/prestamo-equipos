/**
 * Ejecuta un comando contra la base de Docker sin copiar claves a mano.
 *   node scripts/con-base.ts <base> <comando> [argumentos]
 * Si ya hay carpeta de secretos (dentro de un contenedor), usa esa.
 */
import { execFileSync, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const [base, comando, ...argumentos] = process.argv.slice(2)
if (!base || !comando) throw new Error('Uso: con-base.ts <base> <comando> [argumentos]')

const env: NodeJS.ProcessEnv = { ...process.env, DB_NOMBRE: base }
if (!existsSync('/secretos/clave_app')) {
  const raiz = join(import.meta.dirname, '..', '..')
  // Proyecto aparte: así las pruebas nunca recrean la base de la demostración.
  const compose = ['compose', '-p', 'prestamo-equipos-dev', '-f', 'compose.yml', '-f', 'compose.dev.yml']
  execFileSync('docker', [...compose, 'up', '-d', '--wait', 'db'], { cwd: raiz, stdio: ['ignore', 'ignore', 'inherit'] })
  const leer = (nombre: string) => execFileSync('docker', [...compose, 'exec', '-T', 'db', 'cat', `/secretos/${nombre}`], { cwd: raiz, encoding: 'utf8' }).trim()
  Object.assign(env, { DB_HOST: '127.0.0.1', DB_PUERTO: '55432', DB_CLAVE: leer('clave_app'), CLAVE_DEMO: leer('clave_demo') })
}

// En Windows los ejecutables de npm son .cmd y necesitan consola.
const usaConsola = process.platform === 'win32' && comando !== 'node'
const hijo = spawn(comando, argumentos, { stdio: 'inherit', env, shell: usaConsola })
hijo.on('exit', (codigo) => process.exit(codigo ?? 1))
