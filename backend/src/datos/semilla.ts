import { sumarDias } from '../dominio/fechas.ts'
import type { EstadoEquipo, EstadoPrestamo } from '../dominio/prestamos.ts'
import { ampliarEsperas, enTransaccion, type Pool } from './base.ts'
import { registrarMovimiento, type Movimiento } from './movimientos.ts'
import { insertarUsuario } from './usuarios.ts'

const ENCARGADO = 'Marcela Gaitán Duarte'
const ESTUDIANTES = [
  'Camila Restrepo Ossa',
  'Mateo Quispe Rojas',
  'Valentina Soto Arce',
  'Santiago Cárdenas Mejía',
  'Isabela Fuentes León',
  'Joaquín Herrera Díaz',
  'Daniela Muñoz Vega',
  'Emilio Cabrera Ríos',
  'Renata Salazar Pinto',
]

const CATEGORIAS: { nombre: string; prefijo: string; equipos: string[] }[] = [
  {
    nombre: 'Cámaras',
    prefijo: 'CAM',
    equipos: ['Canon EOS R50 con lente 18-45 mm', 'Canon EOS R10', 'Sony Alpha a6400', 'Sony ZV-E10', 'Nikon Z50', 'Fujifilm X-S20', 'Panasonic Lumix GH6', 'GoPro HERO12 Black'],
  },
  { nombre: 'Trípodes', prefijo: 'TRI', equipos: ['Manfrotto Befree Advanced', 'Manfrotto 190X', 'Benro Aero 4', 'Joby GorillaPod 3K', 'Vanguard Alta Pro 2'] },
  {
    nombre: 'Micrófonos',
    prefijo: 'MIC',
    equipos: ['Rode Wireless GO II', 'Rode VideoMic Pro+', 'Rode NTG5', 'Shure SM58', 'Shure MV7', 'Sennheiser EW 112P G4', 'Audio-Technica AT2020'],
  },
  { nombre: 'Portátiles', prefijo: 'POR', equipos: ['Lenovo ThinkPad E14', 'Dell Latitude 5440', 'HP ProBook 450 G10', 'Apple MacBook Air M2', 'ASUS Vivobook 15'] },
]
const DESACTIVADO = { codigo: 'TRI-05', dia: -5 }

interface PrestamoSemilla {
  estudiante: number
  equipo: string
  /** Días respecto a hoy. */
  creado: number
  inicio: number
  fin: number
  estado: EstadoPrestamo
  decidido?: number
  devuelto?: number
  estadoEquipo?: EstadoEquipo
  motivo?: string
}

// Cada fila respeta las reglas en el día en que ocurrió. Ordenadas por fecha de creación.
const PRESTAMOS: PrestamoSemilla[] = [
  { estudiante: 2, equipo: 'CAM-02', creado: -32, inicio: -30, fin: -26, estado: 'DEVUELTO', decidido: -31, devuelto: -26, estadoEquipo: 'BUENO' },
  { estudiante: 7, equipo: 'POR-04', creado: -27, inicio: -25, fin: -19, estado: 'DEVUELTO', decidido: -26, devuelto: -19, estadoEquipo: 'BUENO' },
  { estudiante: 5, equipo: 'POR-04', creado: -26, inicio: -24, fin: -21, estado: 'RECHAZADO', decidido: -25, motivo: 'El portátil ya está prestado en esas fechas. Puedes pedir el POR-05.' },
  { estudiante: 4, equipo: 'TRI-01', creado: -22, inicio: -20, fin: -16, estado: 'DEVUELTO', decidido: -21, devuelto: -16, estadoEquipo: 'BUENO' },
  { estudiante: 3, equipo: 'CAM-03', creado: -20, inicio: -18, fin: -14, estado: 'DEVUELTO', decidido: -19, devuelto: -14, estadoEquipo: 'BUENO' },
  { estudiante: 6, equipo: 'MIC-02', creado: -17, inicio: -15, fin: -10, estado: 'DEVUELTO', decidido: -16, devuelto: -11, estadoEquipo: 'BUENO' },
  { estudiante: 8, equipo: 'CAM-02', creado: -16, inicio: -14, fin: -10, estado: 'RECHAZADO', decidido: -15, motivo: 'La cámara estará en mantenimiento preventivo esa semana.' },
  { estudiante: 9, equipo: 'CAM-07', creado: -14, inicio: -12, fin: -7, estado: 'DEVUELTO', decidido: -13, devuelto: -7, estadoEquipo: 'CON_DANOS' },
  { estudiante: 2, equipo: 'POR-02', creado: -11, inicio: -9, fin: -3, estado: 'APROBADO', decidido: -10 },
  { estudiante: 5, equipo: 'MIC-04', creado: -8, inicio: -6, fin: -1, estado: 'APROBADO', decidido: -7 },
  { estudiante: 6, equipo: 'POR-01', creado: -6, inicio: -4, fin: 0, estado: 'APROBADO', decidido: -5 },
  { estudiante: 3, equipo: 'CAM-03', creado: -4, inicio: -2, fin: 3, estado: 'APROBADO', decidido: -3 },
  { estudiante: 3, equipo: 'TRI-01', creado: -4, inicio: -2, fin: 3, estado: 'APROBADO', decidido: -3 },
  { estudiante: 3, equipo: 'MIC-01', creado: -3, inicio: 2, fin: 6, estado: 'APROBADO', decidido: -2 },
  { estudiante: 4, equipo: 'CAM-01', creado: -3, inicio: -1, fin: 4, estado: 'APROBADO', decidido: -2 },
  { estudiante: 7, equipo: 'CAM-06', creado: -2, inicio: 3, fin: 8, estado: 'APROBADO', decidido: -1 },
  { estudiante: 9, equipo: 'CAM-06', creado: -2, inicio: 4, fin: 7, estado: 'RECHAZADO', decidido: -1, motivo: 'La cámara ya está aprobada para otra persona en esas fechas.' },
  // Se cruza con el préstamo aprobado de CAM-01: el encargado ve el aviso y no puede aprobarla.
  { estudiante: 8, equipo: 'CAM-01', creado: -1, inicio: 3, fin: 6, estado: 'PENDIENTE' },
  { estudiante: 9, equipo: 'TRI-02', creado: -1, inicio: 1, fin: 4, estado: 'PENDIENTE' },
  { estudiante: 4, equipo: 'POR-03', creado: -1, inicio: 2, fin: 5, estado: 'PENDIENTE' },
]

/** Carga los datos de ejemplo si la base está vacía. Devuelve si los cargó. */
export async function sembrar(pool: Pool, { claveDemo, hoy, codificar }: { claveDemo: string | null; hoy: string; codificar: (clave: string) => Promise<string> }): Promise<boolean> {
  return enTransaccion(pool, async (c) => {
    await ampliarEsperas(c)
    await c.query('SELECT pg_advisory_xact_lock(7042027)')
    const { rows } = await c.query('SELECT EXISTS (SELECT 1 FROM usuarios) OR EXISTS (SELECT 1 FROM equipos) OR EXISTS (SELECT 1 FROM categorias) AS "conDatos"')
    if (rows[0].conDatos) return false
    if (!claveDemo) throw new Error('La base está vacía y falta la clave de los usuarios de prueba (archivo clave_demo o variable CLAVE_DEMO)')

    // La hora es UTC: 14:00, 19:00 y 21:00 caen en horario de oficina en Bogotá.
    const momento = (dia: number, hora: number) => new Date(`${sumarDias(hoy, dia)}T${hora}:00:00Z`)
    const movimientos: Movimiento[] = []

    const encargado = await insertarUsuario(c, { nombre: ENCARGADO, correo: 'encargado@example.com', hashClave: await codificar(claveDemo), rol: 'ENCARGADO' })
    const estudiantes: number[] = []
    for (const [i, nombre] of ESTUDIANTES.entries()) {
      estudiantes.push(await insertarUsuario(c, { nombre, correo: `estudiante${i + 1}@example.com`, hashClave: await codificar(claveDemo), rol: 'ESTUDIANTE' }))
    }

    const conDanos = new Set(PRESTAMOS.filter((p) => p.estadoEquipo === 'CON_DANOS').map((p) => p.equipo))
    const equipos = new Map<string, number>()
    for (const { nombre, prefijo, equipos: modelos } of CATEGORIAS) {
      const categoria = await c.query('INSERT INTO categorias (nombre) VALUES ($1) RETURNING id', [nombre])
      for (const [i, modelo] of modelos.entries()) {
        const codigo = `${prefijo}-${String(i + 1).padStart(2, '0')}`
        const activo = codigo !== DESACTIVADO.codigo
        const { rows: [equipo] } = await c.query('INSERT INTO equipos (codigo, nombre, categoria_id, activo, con_danos) VALUES ($1, $2, $3, $4, $5) RETURNING id', [codigo, modelo, categoria.rows[0].id, activo, conDanos.has(codigo)])
        equipos.set(codigo, equipo.id)
        movimientos.push({ actorId: encargado, accion: 'CREAR', equipoId: equipo.id, creadoEn: momento(-40, 14) })
        if (!activo) movimientos.push({ actorId: encargado, accion: 'DESACTIVAR', equipoId: equipo.id, creadoEn: momento(DESACTIVADO.dia, 19) })
      }
    }

    for (const p of PRESTAMOS) {
      const estudiante = estudiantes[p.estudiante - 1]!
      const devueltoEn = p.devuelto === undefined ? null : momento(p.devuelto, 21)
      const { rows: [prestamo] } = await c.query(
        `INSERT INTO prestamos (estudiante_id, equipo_id, fecha_inicio, fecha_devolucion, estado, motivo_rechazo, devuelto_en, estado_equipo, creado_en)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [estudiante, equipos.get(p.equipo), sumarDias(hoy, p.inicio), sumarDias(hoy, p.fin), p.estado, p.motivo ?? null, devueltoEn, p.estadoEquipo ?? null, momento(p.creado, 14)],
      )
      movimientos.push({ actorId: estudiante, accion: 'SOLICITAR', prestamoId: prestamo.id, creadoEn: momento(p.creado, 14) })
      if (p.decidido !== undefined) movimientos.push({ actorId: encargado, accion: p.estado === 'RECHAZADO' ? 'RECHAZAR' : 'APROBAR', prestamoId: prestamo.id, creadoEn: momento(p.decidido, 19) })
      if (devueltoEn) movimientos.push({ actorId: encargado, accion: 'DEVOLVER', prestamoId: prestamo.id, creadoEn: devueltoEn })
    }

    movimientos.sort((a, b) => a.creadoEn.getTime() - b.creadoEn.getTime())
    for (const m of movimientos) await registrarMovimiento(c, m)
    return true
  })
}
