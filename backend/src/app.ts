import { join } from 'node:path'
import helmet from '@fastify/helmet'
import estaticos from '@fastify/static'
import Fastify, { type FastifyInstance } from 'fastify'
import type { Config } from './config.ts'
import type { Pool } from './datos/base.ts'
import type { Reloj } from './reloj.ts'

export interface Dependencias {
  config: Config
  reloj: Reloj
  pool: Pool
}

export async function crearApp({ config, pool }: Dependencias): Promise<FastifyInstance> {
  const app = Fastify({
    logger: process.env.NODE_ENV === 'production' ? { level: 'info' } : false,
    bodyLimit: 64 * 1024,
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

  await app.register(
    async (api) => {
      api.get('/salud', async (_req, res) => {
        try {
          await pool.query('SELECT 1')
          return { estado: 'ok' }
        } catch {
          return res.code(503).send({ estado: 'sin_base' })
        }
      })
    },
    { prefix: '/api' },
  )

  if (config.carpetaPublica) {
    await app.register(estaticos, { root: join(config.carpetaPublica), wildcard: false })
    // Las rutas de la interfaz (/catalogo, /tablero...) las resuelve el navegador.
    app.setNotFoundHandler((req, res) => {
      if (req.method === 'GET' && !req.url.startsWith('/api')) return res.sendFile('index.html')
      return res.code(404).send({ codigo: 'NO_ENCONTRADO', mensaje: 'No encontramos lo que buscas.', campos: [], idRastreo: req.id })
    })
  }

  return app
}
