import type { FastifyInstance, InjectOptions } from 'fastify'
import { afterAll, beforeAll, beforeEach } from 'vitest'
import { crearApp } from '../../src/app.ts'
import { codificarClave } from '../../src/casos/claves.ts'
import { crearServicioSesion } from '../../src/casos/sesion.ts'
import { leerConfig, type Config } from '../../src/config.ts'
import { crearPool, type Pool } from '../../src/datos/base.ts'
import { migrar } from '../../src/datos/migrador.ts'
import { insertarUsuario } from '../../src/datos/usuarios.ts'
import type { Rol } from '../../src/dominio/acceso.ts'
import { sumarDias } from '../../src/dominio/fechas.ts'
import type { EstadoPrestamo } from '../../src/dominio/prestamos.ts'
import { crearReloj } from '../../src/reloj.ts'

export const HOY = '2027-01-12'
export const CLAVE = 'clave-solo-de-pruebas'
export const dia = (n: number) => sumarDias(HOY, n)

export interface Persona {
  id: number
  correo: string
  encabezados: { cookie: string; 'x-csrf-token': string }
}

/** Aplicación real sobre prestamos_pruebas, vacía antes de cada prueba y con el reloj en manos de la prueba. */
export function montar(cambios: Partial<Config> = {}, salidaLog?: { write(linea: string): void }) {
  const config = { ...leerConfig(), ...cambios }
  if (config.base.database !== 'prestamos_pruebas') throw new Error('Las pruebas borran datos: solo corren en prestamos_pruebas')
  let ahora = new Date(`${HOY}T15:00:00Z`)
  const reloj = crearReloj(config.zonaHoraria, () => ahora)
  let numero = 0
  let hashClave = ''

  const e = {
    config,
    reloj,
    app: undefined as unknown as FastifyInstance,
    pool: undefined as unknown as Pool,
    sesiones: undefined as unknown as Awaited<ReturnType<typeof crearServicioSesion>>,
    avanzar(ms: number) {
      ahora = new Date(ahora.getTime() + ms)
    },
    async persona(rol: Rol, conSesion = true): Promise<Persona> {
      const correo = `persona${++numero}@example.com`
      const id = await insertarUsuario(e.pool, { nombre: `Persona ${numero}`, correo, hashClave, rol })
      if (!conSesion) return { id, correo, encabezados: { cookie: '', 'x-csrf-token': '' } }
      const { token, sesion } = await e.sesiones.abrir({ id, nombre: `Persona ${numero}`, rol })
      return { id, correo, encabezados: { cookie: `sesion=${token}`, 'x-csrf-token': sesion.csrfToken } }
    },
    async categoria(nombre: string): Promise<number> {
      return (await e.pool.query('INSERT INTO categorias (nombre) VALUES ($1) RETURNING id', [nombre])).rows[0].id
    },
    async equipo(datos: { categoriaId?: number; nombre?: string; activo?: boolean; conDanos?: boolean } = {}): Promise<number> {
      const n = ++numero
      const categoriaId = datos.categoriaId ?? (await e.categoria(`Categoría ${n}`))
      const { rows } = await e.pool.query('INSERT INTO equipos (codigo, nombre, categoria_id, activo, con_danos) VALUES ($1, $2, $3, $4, $5) RETURNING id', [
        `EQ-${n}`, datos.nombre ?? `Equipo ${n}`, categoriaId, datos.activo ?? true, datos.conDanos ?? false,
      ])
      return rows[0].id
    },
    async prestamo(estudianteId: number, equipoId: number, inicio: number, fin: number, estado: EstadoPrestamo = 'PENDIENTE'): Promise<number> {
      const { rows } = await e.pool.query(
        `INSERT INTO prestamos (estudiante_id, equipo_id, fecha_inicio, fecha_devolucion, estado, motivo_rechazo, devuelto_en, estado_equipo, creado_en)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [estudianteId, equipoId, dia(inicio), dia(fin), estado, estado === 'RECHAZADO' ? 'Motivo' : null, estado === 'DEVUELTO' ? ahora : null, estado === 'DEVUELTO' ? 'BUENO' : null, ahora],
      )
      return rows[0].id
    },
    pedir: (method: InjectOptions['method'], url: string, quien?: Persona, payload?: object) =>
      e.app.inject({ method: method!, url: `/api${url}`, ...(quien && { headers: quien.encabezados }), ...(payload && { payload }) }),
    entrar: (correo: string, clave: string) => e.app.inject({ method: 'POST', url: '/api/sesion', payload: { correo, clave } }),
    async estado(id: number): Promise<EstadoPrestamo> {
      return (await e.pool.query('SELECT estado FROM prestamos WHERE id = $1', [id])).rows[0].estado
    },
    async movimientos(prestamoId: number): Promise<{ actor: number; accion: string }[]> {
      return (await e.pool.query('SELECT actor_id AS actor, accion FROM movimientos WHERE prestamo_id = $1 ORDER BY id', [prestamoId])).rows
    },
  }

  beforeAll(async () => {
    e.pool = crearPool(config.base)
    await migrar(e.pool)
    hashClave = await codificarClave(CLAVE)
    e.sesiones = await crearServicioSesion({ config, reloj, pool: e.pool })
  })
  beforeEach(async () => {
    await e.app?.close()
    ahora = new Date(`${HOY}T15:00:00Z`)
    await e.pool.query('TRUNCATE movimientos, prestamos, equipos, categorias, sesiones, usuarios RESTART IDENTITY CASCADE')
    e.app = await crearApp({ config, reloj, pool: e.pool, ...(salidaLog && { salidaLog }) })
  })
  afterAll(async () => {
    await e.app?.close()
    await e.pool?.end()
  })
  return e
}
