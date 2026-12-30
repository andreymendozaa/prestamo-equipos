import { useState } from 'react'
import { listarPrestamos } from '../../api/servicios.ts'
import type { Fecha, PrestamoAdmin } from '../../api/tipos.ts'
import { Boton } from '../../componentes/Boton.tsx'
import { Campo } from '../../componentes/Campo.tsx'
import { AvisoError, AvisoListo, Cargando, ErrorCarga, Vacio } from '../../componentes/Estados.tsx'
import { EtiquetaPrestamo } from '../../componentes/Etiqueta.tsx'
import { Impedimento } from '../../componentes/Impedimento.tsx'
import { useConteo } from '../../componentes/conteo.ts'
import { Segmento } from '../../componentes/Segmento.tsx'
import { Tabla, type Columna } from '../../componentes/Tabla.tsx'
import { Titulo } from '../../componentes/Titulo.tsx'
import { useSesion } from '../../sesion/sesion.ts'
import { contarDias, diaDeMarca, diaMes, diferencia, rango } from '../../util/fechas.ts'
import { coincide } from '../../util/texto.ts'
import { useConsulta } from '../../util/useConsulta.ts'
import { textoDevuelto } from './textoDevuelto.ts'
import { Devolver } from './Devolver.tsx'

type Vista = 'activos' | 'vencidos' | 'futuros' | 'devueltos' | 'rechazados'
const VISTAS: Record<Vista, { texto: string; vacio: string; incluye(p: PrestamoAdmin, hoy: Fecha): boolean }> = {
  activos: { texto: 'Activos', vacio: 'No hay préstamos por devolver.', incluye: (p) => p.estado === 'APROBADO' },
  vencidos: { texto: 'Vencidos', vacio: 'Ningún préstamo está vencido.', incluye: (p) => p.vencido },
  futuros: { texto: 'Futuros', vacio: 'No hay préstamos aprobados para después de hoy.', incluye: (p, hoy) => p.estado === 'APROBADO' && p.fechaInicio > hoy },
  devueltos: { texto: 'Devueltos', vacio: 'Todavía no se ha devuelto ningún equipo.', incluye: (p) => p.estado === 'DEVUELTO' },
  rechazados: { texto: 'Rechazados', vacio: 'No hay solicitudes rechazadas.', incluye: (p) => p.estado === 'RECHAZADO' },
}

export function Prestamos() {
  const { hoy } = useSesion().reglas
  const consulta = useConsulta('todos', (s) => listarPrestamos(undefined, s))
  const [vista, setVista] = useState<Vista>('activos')
  const [busqueda, setBusqueda] = useState('')
  const [devolver, setDevolver] = useState<PrestamoAdmin | null>(null)
  const [listo, setListo] = useState<PrestamoAdmin | null>(null)
  const { datos, error } = consulta
  useConteo(datos?.filter((p) => p.estado === 'PENDIENTE').length)

  const cerrada = vista === 'devueltos' || vista === 'rechazados'
  const filas = (datos ?? [])
    .filter((p) => VISTAS[vista].incluye(p, hoy) && coincide(busqueda, p.estudiante.nombre, p.equipo.nombre, p.equipo.codigo))
    .sort((a, b) => cerrada ? b.fechaInicio.localeCompare(a.fechaInicio) : Number(b.vencido) - Number(a.vencido) || a.fechaDevolucion.localeCompare(b.fechaDevolucion))

  const columnas: Columna<PrestamoAdmin>[] = [
    { titulo: 'Equipo', tipo: 'titular', celda: (p) => <div>{p.equipo.nombre}<small>{p.equipo.codigo}</small></div> },
    { titulo: 'Estudiante', celda: (p) => <span>{p.estudiante.nombre}</span> },
    { titulo: 'Fechas', celda: (p) => <span>{rango({ desde: p.fechaInicio, hasta: p.fechaDevolucion }, hoy)}</span> },
    { titulo: 'Estado', celda: (p) => <div><EtiquetaPrestamo prestamo={p} /><Detalle prestamo={p} hoy={hoy} /><Impedimento tipo={p.impedimento} /></div> },
    ...(cerrada ? [] : [{
      titulo: 'Acciones', tipo: 'accion' as const,
      celda: (p: PrestamoAdmin) => <div className="acciones"><Boton aria-label={`Registrar devolución de ${p.equipo.nombre}, ${p.estudiante.nombre}`} onClick={() => setDevolver(p)}>Registrar devolución</Boton></div>,
    }]),
  ]

  return (
    <>
      <Titulo>Préstamos y devoluciones</Titulo>
      <div className="titulo"><div><h1>Préstamos y devoluciones</h1><p>Lo que está prestado, lo que viene y lo que ya volvió.</p></div></div>
      {listo && <AvisoListo key={listo.id} titulo="Devolución registrada.">{textoDevuelto(listo)}</AvisoListo>}
      <div className="filtros">
        <Segmento<Vista> etiqueta="Mostrar" valor={vista} alElegir={setVista} opciones={(Object.keys(VISTAS) as Vista[]).map((v) => ({ valor: v, texto: VISTAS[v].texto }))} />
        <Campo etiqueta="Buscar" type="search" placeholder="Persona, equipo o código" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <p className="cuenta" role="status">{datos && `${filas.length} ${filas.length === 1 ? 'préstamo' : 'préstamos'}`}</p>
      </div>
      {!datos && !error && <Cargando texto="Cargando préstamos…" />}
      {!datos && error && <ErrorCarga titulo="No se pudieron cargar los préstamos." error={error} alReintentar={consulta.reintentar} />}
      {datos && error && <AvisoError accion={<Boton onClick={consulta.recargar}>Reintentar</Boton>}>No se pudo actualizar la lista. Puede haber cambios que no ves.</AvisoError>}
      {datos && filas.length === 0 && (busqueda.trim()
        ? <Vacio titulo={`Nada coincide con «${busqueda.trim()}» en ${VISTAS[vista].texto.toLowerCase()}.`} accion={<Boton onClick={() => setBusqueda('')}>Limpiar búsqueda</Boton>}>Prueba con otro nombre o con el código del equipo.</Vacio>
        : <Vacio titulo={VISTAS[vista].vacio} />)}
      {filas.length > 0 && <Tabla key={vista} nombre={`Préstamos: ${VISTAS[vista].texto.toLowerCase()}`} columnas={columnas} filas={filas} />}
      {devolver && (
        <Devolver prestamos={[devolver]} hoy={hoy} alCerrar={() => setDevolver(null)}
          alDevolver={(p) => { setDevolver(null); setListo(p); consulta.recargar() }}
          alActualizar={() => { setDevolver(null); consulta.reintentar() }} />
      )}
    </>
  )
}

function Detalle({ prestamo: p, hoy }: { prestamo: PrestamoAdmin; hoy: Fecha }) {
  if (p.vencido) return <small className="fuerte">{contarDias(diferencia(p.fechaDevolucion, hoy))} de atraso</small>
  if (p.estado === 'RECHAZADO') return <small className="preformato">Motivo: {p.motivoRechazo}</small>
  if (p.estado === 'DEVUELTO') return <small>{p.devueltoEn && `El ${diaMes(diaDeMarca(p.devueltoEn))}, `}{p.estadoEquipo === 'CON_DANOS' ? 'llegó con daños' : 'llegó en buen estado'}</small>
  return p.fechaInicio > hoy ? <small>Todavía no empieza</small> : null
}
