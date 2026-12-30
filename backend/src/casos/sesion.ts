import { createHash, randomBytes } from 'node:crypto'
import { borrarSesion, borrarSesionesVencidas, buscarSesion, insertarSesion } from '../datos/sesiones.ts'
import { buscarPorCorreo } from '../datos/usuarios.ts'
import type { SesionGuardada, Usuario } from '../dominio/acceso.ts'
import { ErrorNegocio } from '../dominio/errores.ts'
import { MAX_DIAS_PRESTAMO } from '../dominio/prestamos.ts'
import { codificarClave, verificarClave } from './claves.ts'
import type { Contexto } from './contexto.ts'
import { crearLimiteIntentos } from './intentos.ts'

export const DURACION_SESION_MS = 8 * 3_600_000

const aleatorio = () => randomBytes(32).toString('base64url')
const resumir = (token: string) => createHash('sha256').update(token).digest('hex')

export type ServicioSesion = Awaited<ReturnType<typeof crearServicioSesion>>

export async function crearServicioSesion({ pool, reloj, config }: Contexto) {
  const limite = crearLimiteIntentos()
  // Con un correo inexistente se verifica este hash, para que el tiempo no lo delate.
  const hashDeRelleno = await codificarClave(aleatorio())

  /** Abre una sesión para alguien ya identificado. El token en claro solo sale por la cookie. */
  async function abrir(usuario: Usuario): Promise<{ token: string; sesion: SesionGuardada }> {
    const ahora = reloj.ahora()
    const token = aleatorio()
    const sesion = { usuario, csrfToken: aleatorio(), expiraEn: new Date(ahora.getTime() + DURACION_SESION_MS) }
    await borrarSesionesVencidas(pool, ahora)
    await insertarSesion(pool, { tokenHash: resumir(token), usuarioId: usuario.id, csrfToken: sesion.csrfToken, expiraEn: sesion.expiraEn })
    return { token, sesion }
  }

  return {
    abrir,

    async iniciar(datos: { correo: string; clave: string; origen: string; tokenAnterior: string | undefined }) {
      const llave = `${datos.correo.toLowerCase()}|${datos.origen}`
      const marca = reloj.ahora().getTime()
      limite.reservar(llave, marca)
      let acierta: boolean
      let usuario: Awaited<ReturnType<typeof buscarPorCorreo>>
      try {
        usuario = await buscarPorCorreo(pool, datos.correo)
        acierta = await verificarClave(usuario?.hashClave ?? hashDeRelleno, datos.clave)
      } catch (e) {
        limite.descontar(llave, marca)
        throw e
      }
      if (!usuario || !acierta || !usuario.activo) throw new ErrorNegocio('CREDENCIALES_INVALIDAS')
      limite.olvidar(llave)
      if (datos.tokenAnterior) await borrarSesion(pool, resumir(datos.tokenAnterior))
      return abrir({ id: usuario.id, nombre: usuario.nombre, rol: usuario.rol })
    },

    consultar: (token: string) => buscarSesion(pool, resumir(token), reloj.ahora()),
    cerrar: (token: string) => borrarSesion(pool, resumir(token)),

    /** Respuesta de POST y GET /sesion. */
    describir: ({ usuario, csrfToken, expiraEn }: SesionGuardada) => ({
      usuario,
      csrfToken,
      expiraEn,
      reglas: { hoy: reloj.hoy(), maxDiasPrestamo: MAX_DIAS_PRESTAMO, maxPrestamosActivos: config.limitePrestamosActivos },
    }),
  }
}
