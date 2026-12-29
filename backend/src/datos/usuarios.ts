import type { Conexion } from './base.ts'

export type Rol = 'ESTUDIANTE' | 'ENCARGADO'

export interface Usuario {
  id: number
  nombre: string
  rol: Rol
}

export async function buscarPorCorreo(c: Conexion, correo: string): Promise<(Usuario & { hashClave: string; activo: boolean }) | null> {
  const { rows } = await c.query('SELECT id, nombre, rol, activo, hash_clave AS "hashClave" FROM usuarios WHERE lower(correo) = lower($1)', [correo])
  return rows[0] ?? null
}

export async function bloquearUsuario(c: Conexion, id: number): Promise<void> {
  await c.query('SELECT id FROM usuarios WHERE id = $1 FOR NO KEY UPDATE', [id])
}

export async function insertarUsuario(c: Conexion, u: { nombre: string; correo: string; hashClave: string; rol: Rol }): Promise<number> {
  const { rows } = await c.query('INSERT INTO usuarios (nombre, correo, hash_clave, rol) VALUES ($1, $2, $3, $4) RETURNING id', [u.nombre, u.correo, u.hashClave, u.rol])
  return rows[0].id
}
