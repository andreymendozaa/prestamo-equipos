import type { CampoConError, CodigoError, CuerpoError } from './tipos.ts'

const BASE = import.meta.env.VITE_API_URL ?? '/api'
const ESPERA_MAXIMA = 20_000

/** Error único de la interfaz: el del contrato, o SIN_CONEXION cuando no hubo una respuesta válida. */
export class ErrorApi extends Error {
  readonly codigo: CodigoError | 'SIN_CONEXION'
  readonly campos: CampoConError[]

  constructor(codigo: CodigoError | 'SIN_CONEXION', mensaje: string, campos: CampoConError[] = []) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.codigo = codigo
    this.campos = campos
  }

  campo(nombre: string): string | undefined {
    return this.campos.find((c) => c.campo === nombre)?.mensaje
  }
}

export function aErrorApi(e: unknown): ErrorApi {
  if (e instanceof ErrorApi) return e
  return new ErrorApi('SIN_CONEXION', 'No hay conexión con el servidor. Revisa tu conexión e intenta de nuevo.')
}

// El token CSRF vive solo en memoria: se pierde al cerrar la pestaña y se recupera con GET /sesion.
let tokenCsrf = ''
export function guardarCsrf(token: string) { tokenCsrf = token }

interface Avisos { sesionPerdida(): void; csrfInvalido(): void }
let avisos: Avisos | null = null
export function escucharSesion(a: Avisos | null) { avisos = a }

interface Opciones { metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE'; cuerpo?: unknown; senal?: AbortSignal }

export async function pedir<T>(ruta: string, { metodo = 'GET', cuerpo, senal }: Opciones = {}): Promise<T> {
  const limite = AbortSignal.timeout(ESPERA_MAXIMA)
  const encabezados: Record<string, string> = { Accept: 'application/json' }
  if (cuerpo !== undefined) encabezados['Content-Type'] = 'application/json'
  if (metodo !== 'GET' && tokenCsrf) encabezados['X-CSRF-Token'] = tokenCsrf

  const respuesta = await fetch(BASE + ruta, {
    method: metodo,
    headers: encabezados,
    credentials: 'same-origin',
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    signal: senal ? AbortSignal.any([senal, limite]) : limite,
  })
  if (respuesta.status === 204) return undefined as T
  if (respuesta.ok) return (await respuesta.json()) as T

  const error = await leerError(respuesta)
  if (error.codigo === 'NO_AUTENTICADO') avisos?.sesionPerdida()
  if (error.codigo === 'CSRF_INVALIDO') avisos?.csrfInvalido()
  throw error
}

async function leerError(respuesta: Response): Promise<ErrorApi> {
  try {
    const c = (await respuesta.json()) as Partial<CuerpoError>
    if (c.codigo && c.mensaje) return new ErrorApi(c.codigo, c.mensaje, c.campos ?? [])
  } catch { /* La respuesta no es del backend, por ejemplo un proxy caído. */ }
  return new ErrorApi('SIN_CONEXION', 'El servidor no respondió bien. Intenta de nuevo en un momento.')
}
