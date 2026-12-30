import { useState } from 'react'
import { Link } from 'react-router'
import { consultarTablero, listarPrestamos } from '../../api/servicios.ts'
import type { EquipoReferencia, Fecha, PrestamoAdmin } from '../../api/tipos.ts'
import { Boton } from '../../componentes/Boton.tsx'
import { AvisoError, AvisoListo, Cargando, ErrorCarga, Vacio } from '../../componentes/Estados.tsx'
import { Impedimento } from '../../componentes/Impedimento.tsx'
import { clipsDe } from '../../componentes/clips.ts'
import { Eje, Equipo, Pista } from '../../componentes/LineaTiempo.tsx'
import { useConteo } from '../../componentes/conteo.ts'
import { Titulo } from '../../componentes/Titulo.tsx'
import { contarDias, delAl, diaCompleto, diaMes, diferencia, lunesDe, rango } from '../../util/fechas.ts'
import { cantidad, enMayuscula } from '../../util/texto.ts'
import { useConsulta } from '../../util/useConsulta.ts'
import { textoDevuelto } from './textoDevuelto.ts'
import { Devolver } from './Devolver.tsx'
import './tablero.css'

type Vista = 'vencidos' | 'activos' | 'disponibles'
interface Grupo { equipo: EquipoReferencia; activos: PrestamoAdmin[]; pendientes: PrestamoAdmin[] }
const MAX_LATERAL = 5
const fechas = (p: PrestamoAdmin) => ({ desde: p.fechaInicio, hasta: p.fechaDevolucion })

export function Tablero() {
  const consulta = useConsulta('tablero', async (s) => {
    const [tablero, pendientes] = await Promise.all([consultarTablero(s), listarPrestamos('PENDIENTE', s)])
    return { ...tablero, pendientes }
  })
  const [vista, setVista] = useState<Vista>('activos')
  const [devolver, setDevolver] = useState<PrestamoAdmin[] | null>(null)
  const [listo, setListo] = useState<PrestamoAdmin | null>(null)
  const { datos, error } = consulta
  useConteo(datos?.pendientes.length)

  return (
    <>
      <Titulo>Tablero</Titulo>
      <div className="titulo">
        <div><h1>{datos ? enMayuscula(diaCompleto(datos.hoy)) : 'Tablero'}</h1>{datos && <p>{resumir(datos.vencidos.length, datos.pendientes.length)}</p>}</div>
        {datos && datos.activos.length > 0 && <Boton variante="principal" onClick={() => setDevolver(datos.activos)}>Registrar devolución</Boton>}
      </div>
      {listo && <AvisoListo key={listo.id} titulo="Devolución registrada.">{textoDevuelto(listo)}</AvisoListo>}
      {!datos && !error && <Cargando texto="Cargando el tablero…" />}
      {!datos && error && <ErrorCarga titulo="No se pudo cargar el tablero." error={error} alReintentar={consulta.reintentar} />}
      {datos && error && <AvisoError accion={<Boton onClick={consulta.recargar}>Reintentar</Boton>}>No se pudo actualizar el tablero. Puede haber cambios que no ves.</AvisoError>}
      {datos && (
        <>
          <div className="resumen" role="group" aria-label="Qué mostrar en la línea de tiempo">
            {([['vencidos', datos.vencidos.length, 'vencido', 'vencidos'], ['activos', datos.activos.length, 'préstamo activo', 'préstamos activos'], ['disponibles', datos.disponibles.length, 'equipo disponible', 'equipos disponibles']] as const)
              .map(([v, n, uno, varios]) => (
                <button key={v} type="button" className={v === 'vencidos' && n > 0 ? 'mal' : undefined} aria-pressed={vista === v} onClick={() => setVista(v)}>
                  <b>{n}</b> <span>{n === 1 ? uno : varios}</span>
                </button>
              ))}
          </div>
          <div className="tablero">
            <Pistas grupos={agrupar(vista, datos)} vista={vista} hoy={datos.hoy} alDevolver={(p) => setDevolver([p])} />
            <div className="lado">
              <PorDecidir solicitudes={datos.pendientes} hoy={datos.hoy} />
              <Disponibles equipos={datos.disponibles} />
            </div>
          </div>
        </>
      )}
      {datos && devolver && (
        <Devolver prestamos={devolver} hoy={datos.hoy} alCerrar={() => setDevolver(null)}
          alDevolver={(p) => { setDevolver(null); setListo(p); consulta.recargar() }}
          alActualizar={() => { setDevolver(null); consulta.reintentar() }} />
      )}
    </>
  )
}

function resumir(vencidos: number, pendientes: number) {
  const a = vencidos ? `${enMayuscula(cantidad(vencidos, 'equipo no ha vuelto', 'equipos no han vuelto'))} a tiempo` : 'Ningún equipo está vencido'
  const b = pendientes ? `${cantidad(pendientes, 'solicitud espera', 'solicitudes esperan', true)} respuesta` : 'no hay solicitudes por decidir'
  return `${a} y ${b}.`
}

/** Una pista por equipo, con lo vencido arriba y luego por fecha de devolución. */
function agrupar(vista: Vista, { activos, vencidos, disponibles, pendientes }: { activos: PrestamoAdmin[]; vencidos: PrestamoAdmin[]; disponibles: EquipoReferencia[]; pendientes: PrestamoAdmin[] }): Grupo[] {
  const equipos = vista === 'disponibles' ? disponibles : (vista === 'vencidos' ? vencidos : activos).map((p) => p.equipo)
  const unicos = [...new Map(equipos.map((e) => [e.id, e])).values()]
  const grupos = unicos.map((equipo) => ({
    equipo,
    activos: activos.filter((p) => p.equipo.id === equipo.id).sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio)),
    pendientes: pendientes.filter((p) => p.equipo.id === equipo.id),
  }))
  if (vista === 'disponibles') return grupos
  const urgencia = (g: Grupo) => (g.activos.some((p) => p.vencido) ? '0' : '1') + (g.activos[0]?.fechaDevolucion ?? '')
  return grupos.sort((a, b) => urgencia(a).localeCompare(urgencia(b)))
}

function situacion(p: PrestamoAdmin, hoy: Fecha) {
  if (p.vencido) return `${contarDias(diferencia(p.fechaDevolucion, hoy))} de atraso`
  if (p.fechaInicio > hoy) return `desde el ${diaMes(p.fechaInicio)}`
  return p.fechaDevolucion === hoy ? 'vuelve hoy' : `vuelve el ${diaMes(p.fechaDevolucion)}`
}

function describir({ activos, pendientes }: Grupo, hoy: Fecha) {
  const frases = [
    ...activos.map((p) => p.vencido ? `${p.estudiante.nombre}: debía volver el ${diaMes(p.fechaDevolucion)}, ${situacion(p, hoy)}.` : `${p.estudiante.nombre} ${delAl(fechas(p), hoy)}.`),
    ...pendientes.map((p) => `Solicitud pendiente de ${p.estudiante.nombre} ${delAl(fechas(p), hoy)}${p.cruce ? ', se cruza con un préstamo aprobado' : ''}.`),
  ]
  return frases.join(' ') || 'Sin préstamos ni solicitudes.'
}

const VACIO: Record<Vista, [string, string]> = {
  vencidos: ['Ningún préstamo está vencido.', 'Todo lo prestado está dentro de su plazo.'],
  activos: ['No hay préstamos activos.', 'Cuando apruebes una solicitud, aparecerá aquí.'],
  disponibles: ['Ningún equipo está disponible hoy.', 'Todos están prestados, dañados o desactivados.'],
}

function Pistas({ grupos, vista, hoy, alDevolver }: { grupos: Grupo[]; vista: Vista; hoy: Fecha; alDevolver(p: PrestamoAdmin): void }) {
  const desde = lunesDe(hoy)
  if (!grupos.length) return <Vacio titulo={VACIO[vista][0]}>{VACIO[vista][1]}</Vacio>
  return (
    <section aria-label="Línea de tiempo">
      <ul className="lineas tab">
        <li className="fila cab" aria-hidden="true"><span>Equipo</span><Eje desde={desde} hoy={hoy} /><span /></li>
        {grupos.map((g) => {
          const vencido = g.activos.find((p) => p.vencido)
          return (
            <li key={g.equipo.id} className="fila">
              <Equipo equipo={g.equipo} compacto>
                {g.activos.map((p) => (
                  <div key={p.id}>
                    <p className={p.vencido ? 'cruce' : 'fuerte'}>{p.estudiante.nombre}, {situacion(p, hoy)}</p>
                    <Impedimento tipo={p.impedimento} />
                  </div>
                ))}
              </Equipo>
              <Eje desde={desde} hoy={hoy} className="solo-cel" />
              <Pista desde={desde} hoy={hoy} descripcion={describir(g, hoy)}
                clips={[...g.activos, ...g.pendientes].flatMap((p) => clipsDe(p, hoy, p.estudiante.nombre))} />
              <div className="derecha">
                {vencido && <Boton aria-label={`Registrar devolución de ${g.equipo.nombre}, ${vencido.estudiante.nombre}`} onClick={() => alDevolver(vencido)}>Registrar devolución</Boton>}
              </div>
            </li>
          )
        })}
        <li className="leyenda" aria-hidden="true">
          <span><i className="clip aprobado" />Aprobado</span><span><i className="clip atraso" />Días de atraso</span><span><i className="clip pendiente" />Solicitud pendiente</span>
        </li>
      </ul>
    </section>
  )
}

function PorDecidir({ solicitudes, hoy }: { solicitudes: PrestamoAdmin[]; hoy: Fecha }) {
  return (
    <section aria-labelledby="por-decidir">
      <h2 id="por-decidir">Solicitudes por decidir</h2>
      {solicitudes.length === 0 && <p className="nada">No hay solicitudes por decidir.</p>}
      <ul>
        {solicitudes.slice(0, MAX_LATERAL).map((p) => (
          <li key={p.id}>
            <div className="linea">
              <div><b>{p.estudiante.nombre}</b><p>{p.equipo.nombre}<br />{rango(fechas(p), hoy)}</p></div>
              <Link className="btn" to={`/solicitudes?solicitud=${p.id}`} aria-label={`Revisar la solicitud de ${p.estudiante.nombre}, ${p.equipo.nombre}`}>Revisar</Link>
            </div>
            {p.cruce && <p className="cruce">Se cruza con un préstamo aprobado {delAl(p.cruce, hoy)}.</p>}
          </li>
        ))}
      </ul>
      {solicitudes.length > MAX_LATERAL && <Link className="todas" to="/solicitudes">Ver las {solicitudes.length} solicitudes</Link>}
    </section>
  )
}

function Disponibles({ equipos }: { equipos: EquipoReferencia[] }) {
  const porCategoria = new Map<string, EquipoReferencia[]>()
  for (const e of equipos) porCategoria.set(e.categoria.nombre, [...(porCategoria.get(e.categoria.nombre) ?? []), e])
  return (
    <section aria-labelledby="disponibles">
      <h2 id="disponibles">Disponibles hoy</h2>
      {equipos.length === 0 && <p className="nada">Ningún equipo está disponible hoy.</p>}
      {[...porCategoria].sort(([a], [b]) => a.localeCompare(b, 'es')).map(([categoria, lista]) => (
        <details key={categoria}>
          <summary><span>{categoria}</span><span>{lista.length}</span></summary>
          <ul>{lista.map((e) => <li key={e.id}>{e.nombre}, {e.codigo}</li>)}</ul>
        </details>
      ))}
    </section>
  )
}
