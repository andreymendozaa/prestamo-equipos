import type { Conexion } from './base.ts'
import type { Rol, Usuario } from './usuarios.ts'

export interface SesionGuardada {
  usuario: Usuario
  csrfToken: string
  expiraEn: Date
}

export async function insertarSesion(c: Conexion, s: { tokenHash: string; usuarioId: number; csrfToken: string; expiraEn: Date }): Promise<void> {
  await c.query('INSERT INTO sesiones (token_hash, usuario_id, csrf_token, expira_en) VALUES ($1, $2, $3, $4)', [s.tokenHash, s.usuarioId, s.csrfToken, s.expiraEn])
}

export async function buscarSesion(c: Conexion, tokenHash: string, ahora: Date): Promise<SesionGuardada | null> {
  const { rows } = await c.query<{ id: number; nombre: string; rol: Rol; csrf: string; expira: Date }>(
    `SELECT u.id, u.nombre, u.rol, s.csrf_token AS csrf, s.expira_en AS expira
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token_hash = $1 AND s.expira_en > $2 AND u.activo`,
    [tokenHash, ahora],
  )
  const f = rows[0]
  return f ? { usuario: { id: f.id, nombre: f.nombre, rol: f.rol }, csrfToken: f.csrf, expiraEn: f.expira } : null
}

export async function borrarSesion(c: Conexion, tokenHash: string): Promise<void> {
  await c.query('DELETE FROM sesiones WHERE token_hash = $1', [tokenHash])
}

export async function borrarSesionesVencidas(c: Conexion, ahora: Date): Promise<void> {
  await c.query('DELETE FROM sesiones WHERE expira_en <= $1', [ahora])
}
