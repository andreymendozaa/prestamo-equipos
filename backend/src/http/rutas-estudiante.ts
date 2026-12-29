import type { FastifyInstance } from 'fastify'
import { consultarCatalogo, consultarEquipo } from '../casos/catalogo.ts'
import type { Contexto } from '../casos/contexto.ts'
import * as prestamos from '../casos/prestamos.ts'
import { listarCategorias } from '../datos/equipos.ts'
import { permitir, sesionDe } from './acceso.ts'
import { filtroCatalogo, nuevaSolicitud, parametroId, validar } from './esquemas.ts'

export function rutasEstudiante(api: FastifyInstance, ctx: Contexto): void {
  const soloEstudiante = permitir('ESTUDIANTE')

  api.get('/categorias', permitir('CUALQUIER_PERFIL'), async () => listarCategorias(ctx.pool))

  api.get('/equipos', soloEstudiante, async (req) => consultarCatalogo(ctx, validar(filtroCatalogo, req.query)))
  api.get('/equipos/:id', soloEstudiante, async (req) => consultarEquipo(ctx, validar(parametroId, req.params).id))

  api.get('/prestamos', soloEstudiante, async (req) => prestamos.listarPropios(ctx, sesionDe(req).usuario.id))
  api.get('/prestamos/:id', soloEstudiante, async (req) => prestamos.consultarPropio(ctx, sesionDe(req).usuario.id, validar(parametroId, req.params).id))
  api.post('/prestamos', soloEstudiante, async (req, res) => {
    const { equipoId, fechaInicio, fechaDevolucion } = validar(nuevaSolicitud, req.body)
    const creado = await prestamos.solicitar(ctx, sesionDe(req).usuario.id, equipoId, { desde: fechaInicio, hasta: fechaDevolucion })
    return res.code(201).send(creado)
  })
}
