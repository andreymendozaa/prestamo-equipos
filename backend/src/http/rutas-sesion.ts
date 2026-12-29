import type { FastifyInstance } from 'fastify'
import type { Contexto } from '../casos/contexto.ts'
import { DURACION_SESION_MS, type ServicioSesion } from '../casos/sesion.ts'
import { COOKIE, permitir, sesionDe } from './acceso.ts'
import { credenciales, validar } from './esquemas.ts'

export function rutasSesion(api: FastifyInstance, { config }: Contexto, sesiones: ServicioSesion): void {
  const opcionesCookie = { path: '/', httpOnly: true, sameSite: 'strict', secure: config.cookieSegura } as const

  api.post('/sesion', permitir('PUBLICA'), async (req, res) => {
    const { correo, clave } = validar(credenciales, req.body)
    const { token, sesion } = await sesiones.iniciar({ correo, clave, origen: req.ip, tokenAnterior: req.cookies[COOKIE] })
    res.setCookie(COOKIE, token, { ...opcionesCookie, maxAge: DURACION_SESION_MS / 1000 })
    return sesiones.describir(sesion)
  })

  api.get('/sesion', permitir('CUALQUIER_PERFIL'), async (req) => sesiones.describir(sesionDe(req)))

  api.delete('/sesion', permitir('CUALQUIER_PERFIL'), async (req, res) => {
    await sesiones.cerrar(req.cookies[COOKIE]!)
    return res.clearCookie(COOKIE, opcionesCookie).code(204).send()
  })
}
