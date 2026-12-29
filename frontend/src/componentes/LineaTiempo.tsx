import type { CSSProperties, ReactNode } from 'react'
import type { EquipoReferencia, Fecha, PrestamoPropio, RangoFechas } from '../api/tipos.ts'
import { DIAS_VENTANA, LETRAS_DIA, diaSemana, diasDesde, diferencia, numeroDia, seCruzan, sumarDias } from '../util/fechas.ts'
import { IconoCategoria } from './Iconos.tsx'
import './lineaTiempo.css'

export interface Clip extends RangoFechas {
  tipo: 'aprobado' | 'vencido' | 'atraso' | 'pendiente' | 'ocupado'
  texto?: string
}

/** Los clips de un préstamo: si está vencido, los días de atraso van aparte y con rayas. */
export function clipsDe(p: Pick<PrestamoPropio, 'estado' | 'vencido' | 'fechaInicio' | 'fechaDevolucion'>, hoy: Fecha, texto?: string): Clip[] {
  const base = { desde: p.fechaInicio, hasta: p.fechaDevolucion, texto }
  if (p.estado === 'PENDIENTE') return [{ ...base, tipo: 'pendiente' }]
  if (p.estado !== 'APROBADO') return []
  if (!p.vencido) return [{ ...base, tipo: 'aprobado' }]
  return [{ ...base, tipo: 'vencido' }, { tipo: 'atraso', desde: sumarDias(p.fechaDevolucion, 1), hasta: hoy }]
}

export function Eje({ desde, hoy, className = '' }: { desde: Fecha; hoy: Fecha; className?: string }) {
  return (
    <div className={`eje ${className}`} aria-hidden="true">
      {diasDesde(desde).map((d) => (
        <span key={d} className={d === hoy ? 'hoy' : undefined}>
          <i>{d === hoy ? 'Hoy' : LETRAS_DIA[diaSemana(d)]}</i><b>{numeroDia(d)}</b>
        </span>
      ))}
    </div>
  )
}

/** 14 días, una columna por día. `descripcion` es el texto equivalente para lectores de pantalla. */
export function Pista({ desde, hoy, clips, descripcion }: { desde: Fecha; hoy: Fecha; clips: Clip[]; descripcion: string }) {
  const ventana = { desde, hasta: sumarDias(desde, DIAS_VENTANA - 1) }
  const carriles: Clip[][] = []
  const visibles = clips.filter((c) => c.desde <= c.hasta && seCruzan(c, ventana)).map((c) => {
    let carril = carriles.findIndex((ocupados) => !ocupados.some((o) => seCruzan(o, c)))
    if (carril < 0) carril = carriles.push([]) - 1
    carriles[carril]?.push(c)
    return { ...c, carril: carril + 1 }
  })
  const indiceHoy = diferencia(desde, hoy)
  const conHoy = indiceHoy >= 0 && indiceHoy < DIAS_VENTANA
  return (
    <div className={conHoy ? 'pista con-hoy' : 'pista'} role="img" aria-label={descripcion} style={{ '--hoy': indiceHoy } as CSSProperties}>
      {visibles.map((c) => {
        const a = Math.max(0, diferencia(desde, c.desde))
        const b = Math.min(DIAS_VENTANA - 1, diferencia(desde, c.hasta))
        // En un clip de un solo día no cabe el nombre: queda en la fila y en `descripcion`.
        return <span key={`${c.tipo}-${c.desde}-${c.carril}`} className={`clip ${c.tipo}`} style={{ gridColumn: `${a + 1} / ${b + 2}`, gridRow: c.carril }}>{b > a && c.texto}</span>
      })}
    </div>
  )
}

/** `compacto`: en pantallas anchas la categoría solo se ve en el icono; el texto sigue para lectores de pantalla. */
export function Equipo({ equipo, nivel: Titulo = 'h2', compacto = false, children }: { equipo: EquipoReferencia; nivel?: 'h2' | 'h3'; compacto?: boolean; children?: ReactNode }) {
  const categoria = `, ${equipo.categoria.nombre.toLowerCase()}`
  return (
    <div className="equipo">
      <IconoCategoria nombre={equipo.categoria.nombre} />
      <div><Titulo className="equipo-nombre">{equipo.nombre}</Titulo><p>{compacto ? <>{equipo.codigo}<span className="categoria">{categoria}</span></> : equipo.codigo + categoria}</p>{children}</div>
    </div>
  )
}
