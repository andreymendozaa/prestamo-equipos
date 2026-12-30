import type { PrestamoAdmin } from '../../api/tipos.ts'

/** Texto de confirmación para las pantallas que abren este diálogo. */
export const textoDevuelto = (p: PrestamoAdmin) =>
  `${p.equipo.nombre}, de ${p.estudiante.nombre}. ${p.estadoEquipo === 'CON_DANOS' ? 'Quedó como dañado: no se presta hasta que lo habilites en Equipos.' : 'Llegó en buen estado.'}`
