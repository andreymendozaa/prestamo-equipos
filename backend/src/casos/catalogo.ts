import { listarCategorias, listarEquipos, type EquipoConPrestamos } from '../datos/equipos.ts'
import { ErrorNegocio } from '../dominio/errores.ts'
import { calcularDisponibilidad } from '../dominio/prestamos.ts'
import type { Contexto } from './contexto.ts'

function comoCatalogo(e: EquipoConPrestamos, hoy: string) {
  const { id, codigo, nombre, categoria, conDanos } = e
  return { id, codigo, nombre, categoria, conDanos, ...calcularDisponibilidad(e, e.aprobados, hoy) }
}

export const consultarCategorias = ({ pool }: Contexto) => listarCategorias(pool)

interface FiltroCatalogo {
  categoriaId?: number | undefined
  disponible?: boolean | undefined
}

export async function consultarCatalogo({ pool, reloj }: Contexto, filtro: FiltroCatalogo) {
  const hoy = reloj.hoy()
  const porCategoria = filtro.categoriaId === undefined ? {} : { categoriaId: filtro.categoriaId }
  const equipos = await listarEquipos(pool, { soloActivos: true, ...porCategoria })
  const catalogo = equipos.map((e) => comoCatalogo(e, hoy))
  return filtro.disponible === undefined ? catalogo : catalogo.filter((e) => e.disponible === filtro.disponible)
}

export async function consultarEquipo({ pool, reloj }: Contexto, id: number) {
  const [equipo] = await listarEquipos(pool, { id, soloActivos: true })
  if (!equipo) throw new ErrorNegocio('NO_ENCONTRADO')
  return comoCatalogo(equipo, reloj.hoy())
}
