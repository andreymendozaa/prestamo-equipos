import type { FastifyInstance, FastifyRequest } from 'fastify'
import type { Contexto } from '../casos/contexto.ts'
import * as equipos from '../casos/equipos.ts'
import * as prestamos from '../casos/prestamos.ts'
import { consultarTablero } from '../casos/tablero.ts'
import { permitir, sesionDe } from './acceso.ts'
import { datosEquipo, devolucion, filtroPrestamos, parametroId, rechazo, sinCuerpo, validar } from './esquemas.ts'

const idDe = (req: FastifyRequest) => validar(parametroId, req.params).id
const actorDe = (req: FastifyRequest) => sesionDe(req).usuario.id

export function rutasEncargado(api: FastifyInstance, ctx: Contexto): void {
  const soloEncargado = permitir('ENCARGADO')

  api.get('/admin/tablero', soloEncargado, async () => consultarTablero(ctx))

  api.get('/admin/prestamos', soloEncargado, async (req) => prestamos.listarTodos(ctx, validar(filtroPrestamos, req.query).estado))
  api.post('/admin/prestamos/:id/aprobar', soloEncargado, async (req) => {
    const id = idDe(req)
    validar(sinCuerpo, req.body)
    return prestamos.aprobar(ctx, actorDe(req), id)
  })
  api.post('/admin/prestamos/:id/rechazar', soloEncargado, async (req) => prestamos.rechazar(ctx, actorDe(req), idDe(req), validar(rechazo, req.body).motivo))
  api.post('/admin/prestamos/:id/devolver', soloEncargado, async (req) => prestamos.devolver(ctx, actorDe(req), idDe(req), validar(devolucion, req.body).estadoEquipo))

  api.get('/admin/equipos', soloEncargado, async () => equipos.listarParaAdmin(ctx))
  api.post('/admin/equipos', soloEncargado, async (req, res) => res.code(201).send(await equipos.crear(ctx, actorDe(req), validar(datosEquipo, req.body))))
  api.put('/admin/equipos/:id', soloEncargado, async (req) => equipos.editar(ctx, actorDe(req), idDe(req), validar(datosEquipo, req.body)))
  api.post('/admin/equipos/:id/desactivar', soloEncargado, async (req) => {
    const id = idDe(req)
    validar(sinCuerpo, req.body)
    return equipos.desactivar(ctx, actorDe(req), id)
  })
  api.post('/admin/equipos/:id/habilitar', soloEncargado, async (req) => {
    const id = idDe(req)
    validar(sinCuerpo, req.body)
    return equipos.habilitar(ctx, actorDe(req), id)
  })
}
