export type CodigoError =
  | 'VALIDACION'
  | 'CREDENCIALES_INVALIDAS'
  | 'NO_AUTENTICADO'
  | 'SIN_PERMISO'
  | 'CSRF_INVALIDO'
  | 'NO_ENCONTRADO'
  | 'LIMITE_PRESTAMOS'
  | 'PRESTAMO_VENCIDO'
  | 'FECHAS_CRUZADAS'
  | 'EQUIPO_SIN_DEVOLVER'
  | 'ESTADO_NO_PERMITE'
  | 'SOLICITUD_CADUCADA'
  | 'EQUIPO_CON_DANOS'
  | 'EQUIPO_DESACTIVADO'
  | 'EQUIPO_CON_PRESTAMOS'
  | 'DEMASIADOS_INTENTOS'
  | 'ERROR_INTERNO'

export interface CampoInvalido {
  campo: string
  mensaje: string
}

const MENSAJES: Record<CodigoError, string> = {
  VALIDACION: 'Revisa los datos marcados.',
  CREDENCIALES_INVALIDAS: 'El correo o la contraseña no son correctos.',
  NO_AUTENTICADO: 'Inicia sesión para continuar.',
  SIN_PERMISO: 'Tu perfil no tiene permiso para esta acción.',
  CSRF_INVALIDO: 'No pudimos confirmar tu sesión. Recarga la página e inténtalo de nuevo.',
  NO_ENCONTRADO: 'No encontramos lo que buscas.',
  LIMITE_PRESTAMOS: 'Se alcanzó el máximo de préstamos activos.',
  PRESTAMO_VENCIDO: 'Tienes un préstamo vencido. Devuélvelo para solicitar otro equipo.',
  FECHAS_CRUZADAS: 'El equipo ya tiene un préstamo aprobado en esas fechas.',
  EQUIPO_SIN_DEVOLVER: 'El equipo tiene un préstamo vencido y todavía no ha vuelto.',
  ESTADO_NO_PERMITE: 'Este préstamo ya cambió de estado. Actualiza la lista.',
  SOLICITUD_CADUCADA: 'La fecha de devolución pedida ya pasó. Rechaza la solicitud con un motivo.',
  EQUIPO_CON_DANOS: 'El equipo volvió con daños y todavía no está habilitado.',
  EQUIPO_DESACTIVADO: 'El equipo está desactivado y no se puede prestar.',
  EQUIPO_CON_PRESTAMOS: 'El equipo tiene préstamos por devolver y no se puede desactivar.',
  DEMASIADOS_INTENTOS: 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  ERROR_INTERNO: 'Algo falló de nuestro lado. Inténtalo de nuevo.',
}

/** Error esperado: su código y su mensaje pueden mostrarse a la persona. */
export class ErrorNegocio extends Error {
  readonly codigo: CodigoError
  readonly campos: CampoInvalido[]
  /** Solo en DEMASIADOS_INTENTOS: segundos que faltan para volver a intentar. */
  readonly esperaSegundos: number | null

  constructor(codigo: CodigoError, extra: { mensaje?: string; campos?: CampoInvalido[]; esperaSegundos?: number } = {}) {
    super(extra.mensaje ?? MENSAJES[codigo])
    this.name = 'ErrorNegocio'
    this.codigo = codigo
    this.campos = extra.campos ?? []
    this.esperaSegundos = extra.esperaSegundos ?? null
  }
}
