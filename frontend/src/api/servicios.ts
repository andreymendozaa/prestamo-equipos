import { pedir } from './cliente.ts'
import type {
  Categoria, Credenciales, DatosEquipo, EquipoAdmin, EquipoCatalogo, EstadoEquipo, EstadoPrestamo, FiltrosCatalogo, NuevaSolicitud, PrestamoAdmin,
  PrestamoPropio, Sesion, Tablero,
} from './tipos.ts'

export const iniciarSesion = (cuerpo: Credenciales) => pedir<Sesion>('/sesion', { metodo: 'POST', cuerpo })
export const consultarSesion = (senal?: AbortSignal) => pedir<Sesion | undefined>('/sesion', { senal })
export const cerrarSesion = () => pedir<void>('/sesion', { metodo: 'DELETE' })

export const listarCategorias = (senal?: AbortSignal) => pedir<Categoria[]>('/categorias', { senal })

export function listarCatalogo({ categoriaId, disponible }: FiltrosCatalogo, senal?: AbortSignal) {
  const q = new URLSearchParams()
  if (categoriaId !== undefined) q.set('categoriaId', String(categoriaId))
  if (disponible !== undefined) q.set('disponible', String(disponible))
  const texto = q.toString()
  return pedir<EquipoCatalogo[]>(texto ? `/equipos?${texto}` : '/equipos', { senal })
}

export const listarMisPrestamos = (senal?: AbortSignal) => pedir<PrestamoPropio[]>('/prestamos', { senal })
export const solicitarPrestamo = (cuerpo: NuevaSolicitud) => pedir<PrestamoPropio>('/prestamos', { metodo: 'POST', cuerpo })

export const consultarTablero = (senal?: AbortSignal) => pedir<Tablero>('/admin/tablero', { senal })
export const listarPrestamos = (estado?: EstadoPrestamo, senal?: AbortSignal) =>
  pedir<PrestamoAdmin[]>(estado ? `/admin/prestamos?estado=${estado}` : '/admin/prestamos', { senal })
export const aprobarPrestamo = (id: number) => pedir<PrestamoAdmin>(`/admin/prestamos/${id}/aprobar`, { metodo: 'POST' })
export const rechazarPrestamo = (id: number, motivo: string) =>
  pedir<PrestamoAdmin>(`/admin/prestamos/${id}/rechazar`, { metodo: 'POST', cuerpo: { motivo } })
export const devolverPrestamo = (id: number, estadoEquipo: EstadoEquipo) =>
  pedir<PrestamoAdmin>(`/admin/prestamos/${id}/devolver`, { metodo: 'POST', cuerpo: { estadoEquipo } })

export const listarEquiposAdmin = (senal?: AbortSignal) => pedir<EquipoAdmin[]>('/admin/equipos', { senal })
export const crearEquipo = (cuerpo: DatosEquipo) => pedir<EquipoAdmin>('/admin/equipos', { metodo: 'POST', cuerpo })
export const editarEquipo = (id: number, cuerpo: DatosEquipo) => pedir<EquipoAdmin>(`/admin/equipos/${id}`, { metodo: 'PUT', cuerpo })
export const desactivarEquipo = (id: number) => pedir<EquipoAdmin>(`/admin/equipos/${id}/desactivar`, { metodo: 'POST' })
export const habilitarEquipo = (id: number) => pedir<EquipoAdmin>(`/admin/equipos/${id}/habilitar`, { metodo: 'POST' })
