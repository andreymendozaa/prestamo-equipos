import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify'
import { ErrorNegocio, type CodigoError } from '../dominio/errores.ts'

const ESTADO_HTTP: Record<CodigoError, number> = {
  VALIDACION: 400,
  CREDENCIALES_INVALIDAS: 401,
  NO_AUTENTICADO: 401,
  SIN_PERMISO: 403,
  CSRF_INVALIDO: 403,
  NO_ENCONTRADO: 404,
  LIMITE_PRESTAMOS: 409,
  PRESTAMO_VENCIDO: 409,
  FECHAS_CRUZADAS: 409,
  EQUIPO_SIN_DEVOLVER: 409,
  ESTADO_NO_PERMITE: 409,
  SOLICITUD_CADUCADA: 409,
  EQUIPO_CON_DANOS: 409,
  EQUIPO_DESACTIVADO: 409,
  EQUIPO_CON_PRESTAMOS: 409,
  DEMASIADOS_INTENTOS: 429,
  ERROR_INTERNO: 500,
}

export function responderError(e: ErrorNegocio, req: FastifyRequest, res: FastifyReply): FastifyReply {
  if (e.esperaSegundos !== null) res.header('retry-after', e.esperaSegundos)
  return res.code(ESTADO_HTTP[e.codigo]).send({ codigo: e.codigo, mensaje: e.message, campos: e.campos, idRastreo: req.id })
}

/** Único punto de salida de errores: nada de lo inesperado llega al cliente. */
export function manejarError(e: FastifyError | Error, req: FastifyRequest, res: FastifyReply): FastifyReply {
  if (e instanceof ErrorNegocio) return responderError(e, req, res)
  // Peticiones que Fastify no pudo leer: JSON mal formado, otro tipo de contenido, cuerpo muy grande o URL inválida.
  const estado = 'statusCode' in e ? (e.statusCode ?? 500) : 500
  if (estado >= 400 && estado < 500) {
    return responderError(new ErrorNegocio('VALIDACION', { mensaje: 'No pudimos leer la petición. Revisa el formato de los datos.' }), req, res)
  }
  req.log.error({ err: e }, 'Fallo inesperado')
  return responderError(new ErrorNegocio('ERROR_INTERNO'), req, res)
}
