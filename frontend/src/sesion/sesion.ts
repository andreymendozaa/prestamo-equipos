import { createContext, useContext } from 'react'
import type { Credenciales, Rol, Sesion } from '../api/tipos.ts'

export interface ValorSesion {
  sesion: Sesion | null
  /** La sesión se perdió sin que la persona saliera. */
  vencida: boolean
  entrar(datos: Credenciales): Promise<void>
  salir(): Promise<void>
}
export const ContextoSesion = createContext<ValorSesion | null>(null)

export function useAcceso(): ValorSesion {
  const valor = useContext(ContextoSesion)
  if (!valor) throw new Error('useAcceso necesita ProveedorSesion')
  return valor
}
/** Para las pantallas que solo existen con sesión. */
export function useSesion(): Sesion {
  const { sesion } = useAcceso()
  if (!sesion) throw new Error('Esta pantalla necesita una sesión')
  return sesion
}

/** Rutas de cada perfil. Solo ordenan la interfaz: el permiso lo decide el backend. */
export const RUTAS: Record<Rol, string[]> = {
  ESTUDIANTE: ['/catalogo', '/mis-prestamos'],
  ENCARGADO: ['/tablero', '/solicitudes', '/prestamos', '/equipos'],
}
export const inicioDe = (rol: Rol) => (rol === 'ESTUDIANTE' ? '/catalogo' : '/tablero')
