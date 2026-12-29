import type { Rango } from '../dominio/fechas.ts'
import type { Conexion } from './base.ts'

export interface Categoria {
  id: number
  nombre: string
}

export interface EquipoConPrestamos {
  id: number
  codigo: string
  nombre: string
  categoria: Categoria
  activo: boolean
  conDanos: boolean
  /** Préstamos aprobados sin devolver, por fecha. */
  aprobados: Rango[]
}

export async function listarCategorias(c: Conexion): Promise<Categoria[]> {
  const { rows } = await c.query<Categoria>('SELECT id, nombre FROM categorias ORDER BY nombre COLLATE "es-x-icu", id')
  return rows
}

export async function listarEquipos(c: Conexion, filtro: { id?: number; categoriaId?: number; soloActivos: boolean }): Promise<EquipoConPrestamos[]> {
  const { rows } = await c.query<EquipoConPrestamos>(
    `SELECT e.id, e.codigo, e.nombre, json_build_object('id', c.id, 'nombre', c.nombre) AS categoria,
            e.activo, e.con_danos AS "conDanos", coalesce(p.aprobados, '[]'::json) AS aprobados
       FROM equipos e
       JOIN categorias c ON c.id = e.categoria_id
       LEFT JOIN (
         SELECT equipo_id, json_agg(json_build_object('desde', fecha_inicio, 'hasta', fecha_devolucion) ORDER BY fecha_inicio, id) AS aprobados
           FROM prestamos WHERE estado = 'APROBADO' GROUP BY equipo_id
       ) p ON p.equipo_id = e.id
      WHERE ($1::bigint IS NULL OR e.id = $1)
        AND ($2::bigint IS NULL OR e.categoria_id = $2)
        AND (e.activo OR NOT $3::boolean)
      ORDER BY e.nombre COLLATE "es-x-icu", e.id`,
    [filtro.id ?? null, filtro.categoriaId ?? null, filtro.soloActivos],
  )
  return rows
}

/** Bloquea la fila: nadie más decide sobre este equipo hasta terminar la transacción. */
export async function bloquearEquipo(c: Conexion, id: number): Promise<{ activo: boolean; conDanos: boolean } | null> {
  const { rows } = await c.query('SELECT activo, con_danos AS "conDanos" FROM equipos WHERE id = $1 FOR NO KEY UPDATE', [id])
  return rows[0] ?? null
}

export interface DatosEquipo {
  codigo: string
  nombre: string
  categoriaId: number
}

export async function insertarEquipo(c: Conexion, d: DatosEquipo): Promise<number> {
  const { rows } = await c.query('INSERT INTO equipos (codigo, nombre, categoria_id) VALUES ($1, $2, $3) RETURNING id', [d.codigo, d.nombre, d.categoriaId])
  return rows[0].id
}

/** Devuelve si algo cambió. */
export async function actualizarEquipo(c: Conexion, id: number, d: DatosEquipo): Promise<boolean> {
  const { rowCount } = await c.query(
    `UPDATE equipos SET codigo = $2, nombre = $3, categoria_id = $4
      WHERE id = $1 AND (codigo, nombre, categoria_id) IS DISTINCT FROM ($2::text, $3::text, $4::integer)`,
    [id, d.codigo, d.nombre, d.categoriaId],
  )
  return rowCount === 1
}

export async function marcarDesactivado(c: Conexion, id: number): Promise<void> {
  await c.query('UPDATE equipos SET activo = false WHERE id = $1', [id])
}

export async function marcarDanos(c: Conexion, id: number, conDanos: boolean): Promise<void> {
  await c.query('UPDATE equipos SET con_danos = $2 WHERE id = $1', [id, conDanos])
}
