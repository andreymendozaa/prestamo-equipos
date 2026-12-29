import { createHash, timingSafeEqual } from 'node:crypto'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { ServicioSesion } from '../casos/sesion.ts'
import type { SesionGuardada } from '../datos/sesiones.ts'
import type { Rol } from '../datos/usuarios.ts'
import { ErrorNegocio } from '../dominio/errores.ts'

export const COOKIE = 'sesion'
export type Perfil = Rol | 'PUBLICA' | 'CUALQUIER_PERFIL'

declare module 'fastify' {
  interface FastifyContextConfig {
    perfil?: Perfil
  }
  interface FastifyRequest {
    sesion: SesionGuardada | null
  }
  interface FastifyInstance {
    /** Rutas de /api con su perfil. Las pruebas la recorren completa. */
    rutasApi: { metodo: string; url: string; perfil: Perfil }[]
  }
}

export const permitir = (perfil: Perfil) => ({ config: { perfil } })

export const esRutaApi = (url: string) => /^\/api(?:[/?]|$)/.test(url)

const LECTURA = new Set(['GET', 'HEAD', 'OPTIONS'])
const resumen = (texto: string) => createHash('sha256').update(texto).digest()

/** Una ruta de /api sin perfil declarado impide arrancar la aplicación. */
export function exigirPerfilDeclarado(app: FastifyInstance): void {
  app.decorate('rutasApi', [])
  app.addHook('onRoute', (ruta) => {
    if (!esRutaApi(ruta.url)) return
    const perfil = ruta.config?.perfil
    if (!perfil) throw new Error(`La ruta ${ruta.method} ${ruta.url} no declara su perfil`)
    for (const metodo of [ruta.method].flat()) app.rutasApi.push({ metodo, url: ruta.url, perfil })
  })
}

/** Orden del contrato: sesión (401), CSRF (403), perfil (403). Corre antes de leer el cuerpo. */
export function protegerRutas(api: FastifyInstance, sesiones: ServicioSesion): void {
  api.decorateRequest('sesion', null)
  api.addHook('onRequest', async (req) => {
    const perfil = req.routeOptions.config.perfil
    if (perfil === 'PUBLICA') return
    const token = req.cookies[COOKIE]
    const sesion = token ? await sesiones.consultar(token) : null
    if (!sesion) throw new ErrorNegocio('NO_AUTENTICADO')
    if (!LECTURA.has(req.method)) {
      const recibido = req.headers['x-csrf-token']
      if (typeof recibido !== 'string' || !timingSafeEqual(resumen(recibido), resumen(sesion.csrfToken))) throw new ErrorNegocio('CSRF_INVALIDO')
    }
    if (perfil !== 'CUALQUIER_PERFIL' && perfil !== sesion.usuario.rol) throw new ErrorNegocio('SIN_PERMISO')
    req.sesion = sesion
  })
}

export function sesionDe(req: FastifyRequest): SesionGuardada {
  if (!req.sesion) throw new Error('Ruta sin sesión')
  return req.sesion
}
