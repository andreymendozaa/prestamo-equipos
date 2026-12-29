import type { Rango } from '../dominio/fechas.ts'
import type { EstadoEquipo, EstadoPrestamo } from '../dominio/prestamos.ts'
import type { Conexion } from './base.ts'
import type { Categoria } from './equipos.ts'

export interface PrestamoGuardado {
  id: number
  estudiante: { id: number; nombre: string }
  equipo: { id: number; codigo: string; nombre: string; categoria: Categoria }
  fechaInicio: string
  fechaDevolucion: string
  estado: EstadoPrestamo
  motivoRechazo: string | null
  devueltoEn: Date | null
  estadoEquipo: EstadoEquipo | null
  cruce: Rango | null
  equipoConDanos: boolean
  /** Hay otro préstamo del mismo equipo vencido y sin devolver. */
  otroSinDevolver: boolean
  creadoEn: Date
}

const ORDEN = {
  recientes: 'p.creado_en DESC, p.id DESC',
  porInicio: 'p.fecha_inicio, p.id',
} as const

export async function listarPrestamos(
  c: Conexion,
  hoy: string,
  filtro: { id?: number; estudianteId?: number; estado?: EstadoPrestamo },
  orden: keyof typeof ORDEN = 'porInicio',
): Promise<PrestamoGuardado[]> {
  const { rows } = await c.query<PrestamoGuardado>(
    `SELECT p.id, json_build_object('id', u.id, 'nombre', u.nombre) AS estudiante,
            json_build_object('id', e.id, 'codigo', e.codigo, 'nombre', e.nombre,
                              'categoria', json_build_object('id', k.id, 'nombre', k.nombre)) AS equipo,
            p.fecha_inicio AS "fechaInicio", p.fecha_devolucion AS "fechaDevolucion", p.estado,
            p.motivo_rechazo AS "motivoRechazo", p.devuelto_en AS "devueltoEn", p.estado_equipo AS "estadoEquipo",
            x.cruce, p.creado_en AS "creadoEn", e.con_danos AS "equipoConDanos",
            EXISTS (SELECT 1 FROM prestamos v WHERE v.equipo_id = p.equipo_id AND v.id <> p.id
                       AND v.estado = 'APROBADO' AND v.fecha_devolucion < $1::date) AS "otroSinDevolver"
       FROM prestamos p
       JOIN usuarios u ON u.id = p.estudiante_id
       JOIN equipos e ON e.id = p.equipo_id
       JOIN categorias k ON k.id = e.categoria_id
       LEFT JOIN LATERAL (
         SELECT json_build_object('desde', o.fecha_inicio, 'hasta', o.fecha_devolucion) AS cruce
           FROM prestamos o
          WHERE p.estado = 'PENDIENTE' AND o.equipo_id = p.equipo_id AND o.estado = 'APROBADO'
            AND (o.fecha_devolucion < $1::date
                 OR (o.fecha_inicio <= p.fecha_devolucion AND p.fecha_inicio <= o.fecha_devolucion))
          ORDER BY o.fecha_inicio, o.id LIMIT 1
       ) x ON true
      WHERE ($2::integer IS NULL OR p.id = $2)
        AND ($3::integer IS NULL OR p.estudiante_id = $3)
        AND ($4::text IS NULL OR p.estado = $4)
      ORDER BY ${ORDEN[orden]}`,
    [hoy, filtro.id ?? null, filtro.estudianteId ?? null, filtro.estado ?? null],
  )
  return rows
}

/** Lectura sin bloqueo: el estudiante y el equipo de un préstamo nunca cambian. */
export async function buscarPartes(c: Conexion, id: number): Promise<{ estudianteId: number; equipoId: number } | null> {
  const { rows } = await c.query('SELECT estudiante_id AS "estudianteId", equipo_id AS "equipoId" FROM prestamos WHERE id = $1', [id])
  return rows[0] ?? null
}

export async function bloquearPrestamo(c: Conexion, id: number): Promise<{ estado: EstadoPrestamo } & Rango> {
  const { rows } = await c.query('SELECT estado, fecha_inicio AS desde, fecha_devolucion AS hasta FROM prestamos WHERE id = $1 FOR NO KEY UPDATE', [id])
  return rows[0]
}

const SELECCION_APROBADOS = `SELECT fecha_inicio AS desde, fecha_devolucion AS hasta FROM prestamos WHERE estado = 'APROBADO'`

export async function aprobadosDelEstudiante(c: Conexion, estudianteId: number): Promise<Rango[]> {
  return (await c.query<Rango>(`${SELECCION_APROBADOS} AND estudiante_id = $1`, [estudianteId])).rows
}

export async function aprobadosDelEquipo(c: Conexion, equipoId: number): Promise<Rango[]> {
  return (await c.query<Rango>(`${SELECCION_APROBADOS} AND equipo_id = $1`, [equipoId])).rows
}

export async function insertarSolicitud(c: Conexion, s: { estudianteId: number; equipoId: number; fechas: Rango; creadoEn: Date }): Promise<number> {
  const { rows } = await c.query(
    `INSERT INTO prestamos (estudiante_id, equipo_id, fecha_inicio, fecha_devolucion, estado, creado_en)
     VALUES ($1, $2, $3, $4, 'PENDIENTE', $5) RETURNING id`,
    [s.estudianteId, s.equipoId, s.fechas.desde, s.fechas.hasta, s.creadoEn],
  )
  return rows[0].id
}

export async function marcarAprobado(c: Conexion, id: number): Promise<void> {
  await c.query("UPDATE prestamos SET estado = 'APROBADO' WHERE id = $1", [id])
}

export async function marcarRechazado(c: Conexion, id: number, motivo: string): Promise<void> {
  await c.query("UPDATE prestamos SET estado = 'RECHAZADO', motivo_rechazo = $2 WHERE id = $1", [id, motivo])
}

export async function marcarDevuelto(c: Conexion, id: number, estadoEquipo: EstadoEquipo, devueltoEn: Date): Promise<void> {
  await c.query("UPDATE prestamos SET estado = 'DEVUELTO', estado_equipo = $2, devuelto_en = $3 WHERE id = $1", [id, estadoEquipo, devueltoEn])
}
