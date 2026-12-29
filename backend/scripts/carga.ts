/**
 * CAP-04: 200 equipos y 20 usuarios simultáneos consultan el catálogo durante 30 s.
 *   npm run carga            (o: npm run carga -- 5, para una pasada de 5 s)
 * Usa la base de pruebas y el servidor real, en otro proceso y por HTTP.
 */
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { createServer, type AddressInfo } from 'node:net'
import { join } from 'node:path'
import { codificarClave } from '../src/casos/claves.ts'
import { leerConfig } from '../src/config.ts'
import { crearPool } from '../src/datos/base.ts'
import { migrar } from '../src/datos/migrador.ts'
import { crearReloj } from '../src/reloj.ts'

const EQUIPOS = 200
const USUARIOS = 20
const META_P95_MS = 300
const segundos = Number(process.argv[2] ?? 30)
if (!(segundos > 0)) throw new Error('La duración debe ser un número de segundos mayor que cero')

const config = leerConfig()
if (config.base.database !== 'prestamos_pruebas') throw new Error('La carga borra datos: solo corre en prestamos_pruebas')
const pool = crearPool(config.base)
const vaciar = () => pool.query('TRUNCATE movimientos, prestamos, equipos, categorias, sesiones, usuarios RESTART IDENTITY CASCADE')

async function puertoLibre(): Promise<number> {
  const s = createServer().listen(0, '127.0.0.1')
  await once(s, 'listening')
  const { port } = s.address() as AddressInfo
  s.close()
  await once(s, 'close')
  return port
}

async function crearDatos(clave: string) {
  const hoy = crearReloj(config.zonaHoraria).hoy()
  await vaciar()
  await pool.query("INSERT INTO usuarios (nombre, correo, hash_clave, rol) SELECT 'Carga ' || n, 'carga' || n || '@example.com', $1, 'ESTUDIANTE' FROM generate_series(1, $2::int) n", [await codificarClave(clave), USUARIOS])
  await pool.query("INSERT INTO categorias (nombre) SELECT 'Categoría ' || n FROM generate_series(1, 4) n")
  await pool.query("INSERT INTO equipos (codigo, nombre, categoria_id) SELECT 'CAR-' || n, 'Equipo de carga ' || n, 1 + n % 4 FROM generate_series(1, $1::int) n", [EQUIPOS])
  // Tres activos por estudiante y cinco devueltos por equipo, para que el catálogo tenga qué calcular.
  await pool.query("INSERT INTO prestamos (estudiante_id, equipo_id, fecha_inicio, fecha_devolucion, estado, creado_en) SELECT 1 + n % $2::int, n, $1::date + n % 5, $1::date + n % 5 + 3, 'APROBADO', $1::date - 1 FROM generate_series(1, 3 * $2::int) n", [hoy, USUARIOS])
  await pool.query("INSERT INTO prestamos (estudiante_id, equipo_id, fecha_inicio, fecha_devolucion, estado, devuelto_en, estado_equipo, creado_en) SELECT 1 + n % $2::int, n, $1::date - 10 * v, $1::date - 10 * v + 4, 'DEVUELTO', $1::date - 10 * v + 4, 'BUENO', $1::date - 10 * v - 1 FROM generate_series(1, $3::int) n, generate_series(1, 5) v", [hoy, USUARIOS, EQUIPOS])
}

async function esperarServidor(api: string, vivo: () => boolean) {
  for (let i = 0; i < 100 && vivo(); i++) {
    if (await fetch(`${api}/salud`).then((r) => r.ok, () => false)) return
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error('El servidor no arrancó')
}

async function medir(api: string, clave: string) {
  const cookies: string[] = []
  for (let n = 1; n <= USUARIOS; n++) {
    const r = await fetch(`${api}/sesion`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ correo: `carga${n}@example.com`, clave }) })
    if (!r.ok) throw new Error(`Inicio de sesión: ${r.status}`)
    cookies.push(r.headers.get('set-cookie')!.split(';')[0]!)
  }
  // Uno de cada tres pide el catálogo completo; los otros filtran.
  const consultas = [{ url: '/equipos', total: EQUIPOS }, { url: '/equipos?categoriaId=2', total: EQUIPOS / 4 }, { url: '/equipos?disponible=true', total: null }]
  const tiempos: number[] = []
  let errores = 0
  const fin = performance.now() + segundos * 1000
  await Promise.all(
    cookies.map(async (cookie, usuario) => {
      for (let i = usuario; performance.now() < fin; i++) {
        const { url, total } = consultas[i % consultas.length]!
        const inicio = performance.now()
        try {
          const r = await fetch(api + url, { headers: { cookie } })
          const lista = (await r.json()) as unknown[]
          if (r.status !== 200 || !Array.isArray(lista) || lista.length === 0 || (total !== null && lista.length !== total)) errores++
        } catch {
          errores++
        }
        tiempos.push(performance.now() - inicio)
      }
    }),
  )
  tiempos.sort((a, b) => a - b)
  const percentil = (p: number) => tiempos[Math.max(0, Math.ceil(tiempos.length * p) - 1)] ?? Infinity
  return { total: tiempos.length, errores, p50: percentil(0.5), p95: percentil(0.95), maximo: tiempos.at(-1) ?? Infinity }
}

let servidor: ReturnType<typeof spawn> | undefined
try {
  await migrar(pool)
  const clave = randomBytes(18).toString('base64url')
  await crearDatos(clave)
  const puerto = await puertoLibre()
  // Con NODE_ENV=production también se mide el costo de los registros.
  servidor = spawn(process.execPath, [join(import.meta.dirname, '..', 'src', 'servidor.ts')], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, PUERTO: String(puerto), NODE_ENV: 'production' } })
  const api = `http://127.0.0.1:${puerto}/api`
  await esperarServidor(api, () => servidor!.exitCode === null)
  const r = await medir(api, clave)
  const cumple = r.p95 <= META_P95_MS && r.errores === 0
  console.log(`CAP-04: ${EQUIPOS} equipos, ${USUARIOS} usuarios simultáneos, ${segundos} s`)
  console.log(`Consultas: ${r.total} (${Math.round(r.total / segundos)} por segundo) · Errores: ${r.errores}`)
  console.log(`p50: ${r.p50.toFixed(1)} ms · p95: ${r.p95.toFixed(1)} ms · máximo: ${r.maximo.toFixed(1)} ms · meta p95: ${META_P95_MS} ms`)
  console.log(cumple ? 'CUMPLE' : 'NO CUMPLE')
  if (!cumple) process.exitCode = 1
} finally {
  if (servidor && servidor.exitCode === null) {
    servidor.kill()
    await once(servidor, 'exit')
  }
  await vaciar()
  await pool.end()
}
