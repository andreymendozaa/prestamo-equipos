export type Rol = 'ESTUDIANTE' | 'ENCARGADO'

export interface Usuario {
  id: number
  nombre: string
  rol: Rol
}

export interface SesionGuardada {
  usuario: Usuario
  csrfToken: string
  expiraEn: Date
}
