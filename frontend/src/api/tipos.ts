/** Tipos escritos según contrato/openapi.yaml. Si el contrato cambia, cambia este archivo. */
export type Rol = 'ESTUDIANTE' | 'ENCARGADO'
export type EstadoPrestamo = 'PENDIENTE' | 'APROBADO' | 'RECHAZADO' | 'DEVUELTO'
export type EstadoEquipo = 'BUENO' | 'CON_DANOS'
/** Fecha sin hora, AAAA-MM-DD. */
export type Fecha = string

export type CodigoError =
  | 'VALIDACION' | 'CREDENCIALES_INVALIDAS' | 'NO_AUTENTICADO' | 'SIN_PERMISO' | 'CSRF_INVALIDO' | 'NO_ENCONTRADO'
  | 'LIMITE_PRESTAMOS' | 'PRESTAMO_VENCIDO' | 'FECHAS_CRUZADAS' | 'EQUIPO_SIN_DEVOLVER' | 'ESTADO_NO_PERMITE'
  | 'SOLICITUD_CADUCADA' | 'EQUIPO_CON_DANOS' | 'EQUIPO_DESACTIVADO' | 'EQUIPO_CON_PRESTAMOS' | 'DEMASIADOS_INTENTOS'
  | 'ERROR_INTERNO'

export interface CampoConError { campo: string; mensaje: string }
export interface CuerpoError { codigo: CodigoError; mensaje: string; campos: CampoConError[]; idRastreo: string }

export interface Credenciales { correo: string; clave: string }
export interface Reglas { hoy: Fecha; maxDiasPrestamo: number; maxPrestamosActivos: number }
export interface Sesion {
  usuario: { id: number; nombre: string; rol: Rol }
  csrfToken: string
  expiraEn: string
  reglas: Reglas
}

export interface Categoria { id: number; nombre: string }
export interface RangoFechas { desde: Fecha; hasta: Fecha }
export interface EquipoReferencia { id: number; codigo: string; nombre: string; categoria: Categoria }
export interface EquipoCatalogo extends EquipoReferencia {
  disponible: boolean
  conDanos: boolean
  pendientePorDevolver: boolean
  fechasOcupadas: RangoFechas[]
}
export interface FiltrosCatalogo { categoriaId?: number; disponible?: boolean }

export interface NuevaSolicitud { equipoId: number; fechaInicio: Fecha; fechaDevolucion: Fecha }
export interface PrestamoPropio {
  id: number
  equipo: EquipoReferencia
  fechaInicio: Fecha
  fechaDevolucion: Fecha
  estado: EstadoPrestamo
  vencido: boolean
  motivoRechazo: string | null
  devueltoEn: string | null
  creadoEn: string
}
export type Impedimento = 'EQUIPO_SIN_DEVOLVER' | 'EQUIPO_CON_DANOS'
export interface PrestamoAdmin extends PrestamoPropio {
  estudiante: { id: number; nombre: string }
  estadoEquipo: EstadoEquipo | null
  cruce: RangoFechas | null
  impedimento: Impedimento | null
}
export interface EquipoAdmin extends EquipoReferencia { activo: boolean; conDanos: boolean; disponible: boolean }
export interface DatosEquipo { codigo: string; nombre: string; categoriaId: number }
export interface Tablero { hoy: Fecha; activos: PrestamoAdmin[]; vencidos: PrestamoAdmin[]; disponibles: EquipoReferencia[] }
