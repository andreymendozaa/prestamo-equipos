import type { InjectOptions } from 'fastify'
import { describe, expect, it } from 'vitest'
import { crearApp } from '../../src/app.ts'
import { crearPool } from '../../src/datos/base.ts'
import { montar } from './apoyo.ts'

const e = montar()
const FORMA_ERROR = ['campos', 'codigo', 'idRastreo', 'mensaje']
const protegidas = () => e.app.rutasApi.filter((r) => r.perfil !== 'PUBLICA').map((r) => ({ ...r, metodo: r.metodo as NonNullable<InjectOptions['method']>, url: r.url.replace('/api', '').replace(':id', '999999') }))

describe('CA-03: permisos de todas las rutas registradas', () => {
  it('la tabla incluye las rutas del recorrido', () => {
    const rutas = e.app.rutasApi.filter((r) => r.metodo !== 'HEAD').map((r) => `${r.metodo} ${r.url.replace('/api', '')} ${r.perfil}`)
    expect(rutas).toEqual(expect.arrayContaining([
      'GET /salud PUBLICA', 'POST /sesion PUBLICA', 'GET /sesion CUALQUIER_PERFIL', 'DELETE /sesion CUALQUIER_PERFIL', 'GET /categorias CUALQUIER_PERFIL',
      'GET /equipos ESTUDIANTE', 'GET /equipos/:id ESTUDIANTE', 'GET /prestamos ESTUDIANTE', 'GET /prestamos/:id ESTUDIANTE', 'POST /prestamos ESTUDIANTE',
      'GET /admin/prestamos ENCARGADO', 'POST /admin/prestamos/:id/aprobar ENCARGADO', 'POST /admin/prestamos/:id/rechazar ENCARGADO',
      'POST /admin/prestamos/:id/devolver ENCARGADO', 'GET /admin/tablero ENCARGADO', 'GET /admin/equipos ENCARGADO', 'POST /admin/equipos ENCARGADO',
      'PUT /admin/equipos/:id ENCARGADO', 'POST /admin/equipos/:id/desactivar ENCARGADO', 'POST /admin/equipos/:id/habilitar ENCARGADO',
    ]))
  })

  it('401 sin sesión y con una cookie inventada', async () => {
    for (const { metodo, url } of protegidas()) {
      const inventada = { id: 0, correo: '', encabezados: { cookie: 'sesion=inventada', 'x-csrf-token': 'x' } }
      expect((await e.pedir(metodo, url)).statusCode, `${metodo} ${url}`).toBe(401)
      expect((await e.pedir(metodo, url, inventada)).statusCode, `${metodo} ${url}`).toBe(401)
    }
  })

  it('403 SIN_PERMISO con el otro perfil', async () => {
    const personas = { ESTUDIANTE: await e.persona('ESTUDIANTE'), ENCARGADO: await e.persona('ENCARGADO') }
    for (const { metodo, url, perfil } of protegidas().filter((r) => r.perfil !== 'CUALQUIER_PERFIL' && r.metodo !== 'HEAD')) {
      const r = await e.pedir(metodo, url, perfil === 'ESTUDIANTE' ? personas.ENCARGADO : personas.ESTUDIANTE)
      expect([r.statusCode, r.json().codigo], `${metodo} ${url}`).toEqual([403, 'SIN_PERMISO'])
    }
  })

  it('403 CSRF_INVALIDO en toda escritura sin token o con el de otra sesión', async () => {
    const personas = { ESTUDIANTE: await e.persona('ESTUDIANTE'), ENCARGADO: await e.persona('ENCARGADO') }
    const ajeno = (await e.persona('ESTUDIANTE')).encabezados['x-csrf-token']
    const escrituras = protegidas().filter((r) => !['GET', 'HEAD'].includes(r.metodo))
    expect(escrituras.length).toBeGreaterThanOrEqual(9)
    for (const { metodo, url, perfil } of escrituras) {
      const { cookie } = personas[perfil === 'ENCARGADO' ? 'ENCARGADO' : 'ESTUDIANTE'].encabezados
      for (const headers of [{ cookie }, { cookie, 'x-csrf-token': ajeno }]) {
        const r = await e.app.inject({ method: metodo, url: `/api${url}`, headers })
        expect([r.statusCode, r.json().codigo], `${metodo} ${url}`).toEqual([403, 'CSRF_INVALIDO'])
      }
    }
  })

  it('404 con un recurso inexistente en cada ruta con id', async () => {
    const personas = { ESTUDIANTE: await e.persona('ESTUDIANTE'), ENCARGADO: await e.persona('ENCARGADO') }
    const categoriaId = await e.categoria('Prueba')
    for (const { metodo, url, perfil } of protegidas().filter((r) => r.url.includes('999999') && r.metodo !== 'HEAD')) {
      const cuerpos: Record<string, object> = { rechazar: { motivo: 'Prueba' }, devolver: { estadoEquipo: 'BUENO' }, '999999': { codigo: 'EQ-X', nombre: 'Prueba', categoriaId } }
      const cuerpo = metodo === 'GET' ? undefined : cuerpos[url.split('/').at(-1)!]
      const r = await e.pedir(metodo, url, personas[perfil as 'ESTUDIANTE'], cuerpo)
      expect([r.statusCode, r.json().codigo], `${metodo} ${url}`).toEqual([404, 'NO_ENCONTRADO'])
    }
  })

  it('una ruta de /api sin perfil declarado impide arrancar', async () => {
    const app = await crearApp({ config: e.config, reloj: e.reloj, pool: e.pool })
    expect(() => app.get('/api/olvidada', async () => 'x')).toThrow(/no declara su perfil/)
    await app.close()
  })
})

describe('formato único de error', () => {
  it.each([
    ['ruta de /api inexistente', { url: '/api/no-existe' }, 404, 'NO_ENCONTRADO'],
    ['método inexistente', { method: 'PATCH', url: '/api/sesion' }, 404, 'NO_ENCONTRADO'],
    ['JSON mal formado', { method: 'POST', url: '/api/sesion', headers: { 'content-type': 'application/json' }, payload: '{"correo":' }, 400, 'VALIDACION'],
    ['otro tipo de contenido', { method: 'POST', url: '/api/sesion', headers: { 'content-type': 'text/plain' }, payload: '{}' }, 400, 'VALIDACION'],
    ['formulario HTML', { method: 'POST', url: '/api/sesion', headers: { 'content-type': 'application/x-www-form-urlencoded' }, payload: 'correo=a' }, 400, 'VALIDACION'],
    ['sin cuerpo', { method: 'POST', url: '/api/sesion' }, 400, 'VALIDACION'],
    ['una lista en lugar de un objeto', { method: 'POST', url: '/api/sesion', payload: [] }, 400, 'VALIDACION'],
    ['cuerpo muy grande', { method: 'POST', url: '/api/sesion', payload: { correo: 'a'.repeat(70_000) } }, 400, 'VALIDACION'],
    ['URL mal codificada', { url: '/api/equipos/%zz' }, 400, 'VALIDACION'],
  ] as [string, InjectOptions, number, string][])('%s', async (_caso, peticion, estado, codigo) => {
    const r = await e.app.inject(peticion)
    expect([r.statusCode, r.json().codigo]).toEqual([estado, codigo])
    expect(Object.keys(r.json()).sort()).toEqual(FORMA_ERROR)
  })

  it('un fallo de la base responde 500 sin detalles, y /salud 503', async () => {
    const pool = crearPool({ ...e.config.base, port: 1 })
    const app = await crearApp({ config: e.config, reloj: e.reloj, pool })
    const r = await app.inject({ url: '/api/prestamos', headers: { cookie: 'sesion=x' } })
    expect(r.statusCode).toBe(500)
    expect({ ...r.json(), idRastreo: '' }).toEqual({ codigo: 'ERROR_INTERNO', mensaje: 'Algo falló de nuestro lado. Inténtalo de nuevo.', campos: [], idRastreo: '' })
    const salud = await app.inject({ url: '/api/salud' })
    expect([salud.statusCode, salud.json()]).toEqual([503, { estado: 'sin_base' }])
    await app.close()
    await pool.end()
  })
})
