import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import cookie from '@fastify/cookie'
import helmet from '@fastify/helmet'
import estaticos from '@fastify/static'
import Fastify, { type FastifyInstance } from 'fastify'
import type { Contexto } from './casos/contexto.ts'
import { crearServicioSesion } from './casos/sesion.ts'
import { ErrorNegocio } from './dominio/errores.ts'
import { esRutaApi, exigirPerfilDeclarado, permitir, protegerRutas } from './http/acceso.ts'
import { manejarError, responderError } from './http/errores.ts'
import { rutasEncargado } from './http/rutas-encargado.ts'
import { rutasEstudiante } from './http/rutas-estudiante.ts'
import { rutasSesion } from './http/rutas-sesion.ts'

export interface Dependencias extends Contexto {
  /** Destino de los registros. Sin él, solo se registra en producción. */
  salidaLog?: { write(linea: string): void }
}

// Sin parámetros de consulta, encabezados ni datos de la persona. De un error de la base
// no se registra `detail`, porque puede traer los valores de la fila.
const serializadores = {
  req: (r: { method: string; url: string }) => ({ metodo: r.method, ruta: r.url.split('?')[0] }),
  res: (r: { statusCode?: number }) => ({ codigo: r.statusCode }),
  err: (e: Error & { code?: string }) => ({ type: e.name, message: e.message, stack: e.stack ?? '', code: e.code }),
}

export async function crearApp({ salidaLog, ...ctx }: Dependencias): Promise<FastifyInstance> {
  const { config, pool } = ctx
  const conRegistro = salidaLog !== undefined || process.env.NODE_ENV === 'production'
  const app = Fastify({
    logger: conRegistro ? { level: 'info', serializers: serializadores, ...(salidaLog && { stream: salidaLog }) } : false,
    genReqId: () => randomUUID(),
    bodyLimit: 64 * 1024,
    frameworkErrors: manejarError,
  })

  app.setErrorHandler(manejarError)
  exigirPerfilDeclarado(app)

  // Solo se acepta application/json. Un cuerpo vacío equivale a no enviarlo.
  const leerJson = app.getDefaultJsonParser('error', 'error')
  app.removeAllContentTypeParsers()
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (req, cuerpo, listo) => {
    if (cuerpo === '') return listo(null, undefined)
    leerJson(req, cuerpo as string, listo)
  })

  await app.register(helmet, {
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'self'"],
      },
    },
    hsts: config.cookieSegura,
  })
  await app.register(cookie)

  const sesiones = await crearServicioSesion(ctx)
  await app.register(
    async (api) => {
      protegerRutas(api, sesiones)
      api.addHook('onSend', async (_req, res) => {
        res.header('cache-control', 'no-store')
      })
      api.get('/salud', permitir('PUBLICA'), async (_req, res) => {
        try {
          await pool.query('SELECT 1')
          return { estado: 'ok' }
        } catch {
          return res.code(503).send({ estado: 'sin_base' })
        }
      })
      rutasSesion(api, ctx, sesiones)
      rutasEstudiante(api, ctx)
      rutasEncargado(api, ctx)
    },
    { prefix: '/api' },
  )

  if (config.carpetaPublica) await app.register(estaticos, { root: join(config.carpetaPublica), wildcard: false })
  app.setNotFoundHandler((req, res) => {
    // Las rutas de la interfaz (/catalogo, /tablero...) las resuelve el navegador.
    if (config.carpetaPublica && req.method === 'GET' && !esRutaApi(req.url)) return res.sendFile('index.html')
    return responderError(new ErrorNegocio('NO_ENCONTRADO'), req, res)
  })

  return app
}
