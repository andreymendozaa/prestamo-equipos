import type { CodigoError, CampoConError, EquipoAdmin, EquipoCatalogo, PrestamoAdmin, PrestamoPropio, Rol, Sesion, Tablero } from '../src/api/tipos.ts'

/** Datos sintéticos tomados de los ejemplos del contrato. "Hoy" es el martes 12 de enero de 2027. */
export const HOY = '2027-01-12'
export const sesion = (rol: Rol): Sesion => ({
  usuario: { id: rol === 'ESTUDIANTE' ? 2 : 1, nombre: rol === 'ESTUDIANTE' ? 'Estudiante Uno' : 'Encargado Uno', rol },
  csrfToken: 'ejemplo-de-token-csrf',
  expiraEn: '2027-01-12T22:00:00Z',
  reglas: { hoy: HOY, maxDiasPrestamo: 7, maxPrestamosActivos: 3 },
})
export const categorias = [{ id: 1, nombre: 'Cámaras' }, { id: 2, nombre: 'Trípodes' }]
export const equipos: EquipoCatalogo[] = [
  { id: 1, codigo: 'CAM-01', nombre: 'Cámara de prueba A', categoria: categorias[0]!, disponible: true, conDanos: false, pendientePorDevolver: false, fechasOcupadas: [{ desde: '2027-01-19', hasta: '2027-01-21' }] },
  { id: 2, codigo: 'CAM-02', nombre: 'Cámara de prueba B', categoria: categorias[0]!, disponible: false, conDanos: false, pendientePorDevolver: false, fechasOcupadas: [{ desde: '2027-01-11', hasta: '2027-01-14' }] },
  { id: 3, codigo: 'TRI-03', nombre: 'Trípode de prueba A', categoria: categorias[1]!, disponible: false, conDanos: true, pendientePorDevolver: false, fechasOcupadas: [] },
]
const referencia = (i: number) => { const { id, codigo, nombre, categoria } = equipos[i]!; return { id, codigo, nombre, categoria } }

export const propio = (datos: Partial<PrestamoPropio> = {}): PrestamoPropio => ({
  id: 11, equipo: referencia(0), fechaInicio: '2027-01-15', fechaDevolucion: '2027-01-18', estado: 'PENDIENTE', vencido: false,
  motivoRechazo: null, devueltoEn: null, creadoEn: '2027-01-12T15:00:00Z', ...datos,
})
export const vencido = propio({ id: 9, equipo: referencia(2), fechaInicio: '2027-01-04', fechaDevolucion: '2027-01-08', estado: 'APROBADO', vencido: true })
export const rechazado = propio({ id: 10, equipo: referencia(1), estado: 'RECHAZADO', motivoRechazo: 'El equipo estará en <b>mantenimiento</b>.' })
export const devuelto = propio({ id: 8, estado: 'DEVUELTO', fechaInicio: '2027-01-02', fechaDevolucion: '2027-01-05', devueltoEn: '2027-01-06T02:30:00Z' })

export const solicitud = (datos: Partial<PrestamoAdmin> = {}): PrestamoAdmin => ({
  ...propio(), estudiante: { id: 2, nombre: 'Estudiante Uno' }, estadoEquipo: null, cruce: null, impedimento: null, ...datos,
})
export const error = (codigo: CodigoError, mensaje: string, campos: CampoConError[] = []) => ({ codigo, mensaje, campos, idRastreo: 'req-1' })
export const noAutenticado = error('NO_AUTENTICADO', 'Inicia sesión para continuar.')

export const vencidoAdmin = solicitud({ ...vencido, estudiante: { id: 3, nombre: 'Estudiante Dos' } })
export const activoAdmin = solicitud({ id: 12, equipo: referencia(1), fechaInicio: '2027-01-11', fechaDevolucion: '2027-01-14', estado: 'APROBADO' })
export const futuroAdmin = solicitud({ id: 13, fechaInicio: '2027-01-19', fechaDevolucion: '2027-01-21', estado: 'APROBADO', estudiante: { id: 4, nombre: 'Estudiante Tres' } })
export const pendienteAdmin = solicitud({ id: 20, equipo: referencia(1), fechaInicio: '2027-01-13', fechaDevolucion: '2027-01-15', cruce: { desde: '2027-01-11', hasta: '2027-01-14' }, estudiante: { id: 4, nombre: 'Estudiante Tres' } })
export const tablero = (datos: Partial<Tablero> = {}): Tablero => ({
  hoy: HOY, activos: [activoAdmin, futuroAdmin, vencidoAdmin], vencidos: [vencidoAdmin], disponibles: [referencia(0)], ...datos,
})
export const equiposAdmin: EquipoAdmin[] = [
  { ...referencia(0), activo: true, conDanos: false, disponible: true },
  { ...referencia(1), activo: true, conDanos: false, disponible: false },
  { ...referencia(2), activo: true, conDanos: true, disponible: false },
  { id: 4, codigo: 'TRI-04', nombre: 'Trípode de prueba B', categoria: categorias[1]!, activo: false, conDanos: false, disponible: false },
]
