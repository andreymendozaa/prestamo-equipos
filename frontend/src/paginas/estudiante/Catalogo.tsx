import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { listarCatalogo, listarCategorias, listarMisPrestamos } from '../../api/servicios.ts'
import type { EquipoCatalogo, Fecha } from '../../api/tipos.ts'
import { Boton } from '../../componentes/Boton.tsx'
import { Selector } from '../../componentes/Campo.tsx'
import { Aviso, Cargando, ErrorCarga, Vacio } from '../../componentes/Estados.tsx'
import { Etiqueta } from '../../componentes/Etiqueta.tsx'
import { Eje, Equipo, Pista } from '../../componentes/LineaTiempo.tsx'
import { useConteo } from '../../componentes/conteo.ts'
import { Segmento } from '../../componentes/Segmento.tsx'
import { useSesion } from '../../sesion/sesion.ts'
import { DIAS_VENTANA, delAl, diaMes, incluye, lunesDe, numeroDia, rango, seCruzan, sumarDias } from '../../util/fechas.ts'
import { useConsulta } from '../../util/useConsulta.ts'
import { resumir, textoActivos, textoLimite, type Resumen } from './resumen.ts'
import { Solicitar } from './Solicitar.tsx'
import './catalogo.css'
import { Titulo } from '../../componentes/Titulo.tsx'

const POR_TANDA = 20

export function Catalogo() {
  const { reglas } = useSesion()
  const { hoy } = reglas
  const desde = lunesDe(hoy)
  const [parametros, setParametros] = useSearchParams()
  const categoriaId = Number(parametros.get('categoria')) || undefined
  const disponibilidad = parametros.get('disponible') ?? ''
  const disponible = disponibilidad === 'si' ? true : disponibilidad === 'no' ? false : undefined
  const [abierto, setAbierto] = useState<number | null>(null)
  const [visibles, setVisibles] = useState(POR_TANDA)

  const categorias = useConsulta('categorias', listarCategorias)
  const equipos = useConsulta(`${categoriaId ?? ''}|${disponibilidad}`, (s) => listarCatalogo({ categoriaId, disponible }, s))
  const prestamos = useConsulta('prestamos', listarMisPrestamos)
  const resumen = prestamos.datos && resumir(prestamos.datos, reglas.maxPrestamosActivos)
  useConteo(resumen?.pendientes.length)

  const filtrar = (nombre: 'categoria' | 'disponible', valor: string) => {
    setAbierto(null)
    setVisibles(POR_TANDA)
    setParametros((p) => { const q = new URLSearchParams(p); if (valor) q.set(nombre, valor); else q.delete(nombre); return q }, { replace: true })
  }
  const limpiar = () => { setAbierto(null); setVisibles(POR_TANDA); setParametros({}, { replace: true }) }

  const categoria = categorias.datos?.find((c) => c.id === categoriaId)
  const lista = equipos.datos ?? []
  const mostrados = lista.slice(0, visibles)

  return (
    <>
      <Titulo>Catálogo</Titulo>
      <div className="titulo">
        <div><h1>Elige un equipo y mira qué días está libre</h1><p>Puedes pedirlo desde hoy y tenerlo hasta {reglas.maxDiasPrestamo} días.</p></div>
        {resumen && <p className="activos">{textoActivos(resumen)}</p>}
      </div>
      {resumen && <AvisoPrestamos resumen={resumen} hoy={hoy} />}
      {!resumen && prestamos.error && (
        <Aviso tono="vencido" accion={<Boton onClick={prestamos.reintentar}>Reintentar</Boton>}>No se pudo consultar cuántos préstamos activos tienes.</Aviso>
      )}

      <div className="filtros">
        <Segmento etiqueta="Categoría" valor={categoriaId ? String(categoriaId) : ''} alElegir={(v) => filtrar('categoria', v)}
          opciones={[{ valor: '', texto: 'Todos' }, ...(categorias.datos ?? []).map((c) => ({ valor: String(c.id), texto: c.nombre }))]} />
        {!categorias.datos && categorias.error && <Boton onClick={categorias.reintentar}>Reintentar cargar categorías</Boton>}
        <Selector etiqueta="Disponibilidad" value={disponibilidad} onChange={(e) => filtrar('disponible', e.target.value)}>
          <option value="">Todas</option><option value="si">Disponibles hoy</option><option value="no">No disponibles hoy</option>
        </Selector>
        <p className="cuenta" role="status">{equipos.datos && (lista.length > visibles ? `Mostrando ${visibles} de ${lista.length} equipos` : `${lista.length} ${lista.length === 1 ? 'equipo' : 'equipos'}`)}</p>
      </div>

      {!equipos.datos && !equipos.error && <Cargando texto="Cargando equipos…" />}
      {!equipos.datos && equipos.error && <ErrorCarga titulo="No se pudo cargar el catálogo." error={equipos.error} alReintentar={equipos.reintentar} />}
      {equipos.datos && lista.length === 0 && (categoriaId || disponibilidad
        ? <Vacio titulo={mensajeVacio(categoria?.nombre, disponible)} accion={<Boton onClick={limpiar}>Limpiar filtros</Boton>}>Prueba con otra categoría o mira todas las disponibilidades.</Vacio>
        : <Vacio titulo="El catálogo todavía no tiene equipos.">Pregunta en el mostrador del centro.</Vacio>)}
      {lista.length > 0 && (
        <ul className="lineas">
          <li className="fila cab" aria-hidden="true"><span>Equipo</span><span>Hoy</span><Eje desde={desde} hoy={hoy} /><span /></li>
          {mostrados.map((e) => (
            <FilaEquipo key={e.id} equipo={e} desde={desde} hoy={hoy} abierto={abierto === e.id} resumen={resumen}
              alAlternar={() => setAbierto(abierto === e.id ? null : e.id)} alCambiar={prestamos.recargar} />
          ))}
        </ul>
      )}
      {lista.length > visibles && <div><Boton onClick={() => setVisibles((v) => v + POR_TANDA)}>Mostrar más equipos</Boton></div>}
    </>
  )
}

function mensajeVacio(categoria?: string, disponible?: boolean) {
  const que = categoria ? `No hay equipos de la categoría ${categoria}` : 'No hay equipos'
  return `${que}${disponible === undefined ? '' : disponible ? ' disponibles hoy' : ' ocupados o dañados hoy'}.`
}

function AvisoPrestamos({ resumen, hoy }: { resumen: Resumen; hoy: Fecha }) {
  const enlace = <Link to="/mis-prestamos">Ver mis préstamos</Link>
  const [vencido] = resumen.vencidos
  if (vencido) return <Aviso tono="vencido" accion={enlace}>Tienes un préstamo vencido: {vencido.equipo.nombre} debía volver el {diaMes(vencido.fechaDevolucion)}. Devuélvelo para poder solicitar otro equipo.</Aviso>
  if (resumen.enLimite) return <Aviso tono="vencido" accion={enlace}>{textoLimite(resumen)}</Aviso>
  const [pendiente, ...mas] = resumen.pendientes
  if (!pendiente) return null
  return (
    <Aviso tono="pendiente" accion={enlace}>
      {mas.length ? `Tienes ${mas.length + 1} solicitudes pendientes de aprobación.`
        : `Tu solicitud de ${pendiente.equipo.nombre}, ${delAl({ desde: pendiente.fechaInicio, hasta: pendiente.fechaDevolucion }, hoy)}, está pendiente de aprobación.`}
    </Aviso>
  )
}

function EstadoHoy({ equipo, hoy }: { equipo: EquipoCatalogo; hoy: Fecha }) {
  if (equipo.conDanos) return <Etiqueta tipo="danado">Dañado</Etiqueta>
  if (equipo.disponible) return <Etiqueta tipo="disponible">Disponible</Etiqueta>
  if (equipo.pendientePorDevolver) return <Etiqueta tipo="ocupado">Ocupado, sin fecha</Etiqueta>
  const actual = equipo.fechasOcupadas.find((r) => incluye(r, hoy))
  if (!actual) return <Etiqueta tipo="ocupado">Ocupado</Etiqueta>
  const mismoMes = actual.hasta.slice(0, 7) === hoy.slice(0, 7)
  return <Etiqueta tipo="ocupado">{`Ocupado hasta el ${mismoMes ? numeroDia(actual.hasta) : diaMes(actual.hasta).replace(/ de (\p{L}{3})\p{L}*/u, ' $1')}`}</Etiqueta>
}

function describir(equipo: EquipoCatalogo, desde: Fecha, hoy: Fecha): string {
  if (equipo.conDanos) return 'Fuera de préstamo por daño.'
  const ventana = { desde, hasta: sumarDias(desde, DIAS_VENTANA - 1) }
  const ocupadas = equipo.fechasOcupadas.filter((r) => seCruzan(r, ventana))
  if (!ocupadas.length) return `Libre del ${rango(ventana, hoy)}.`
  return `Ocupado ${ocupadas.map((r) => delAl(r, hoy)).join(' y ')}. ${equipo.pendientePorDevolver ? 'No se sabe cuándo vuelve.' : 'Libre los demás días.'}`
}

function FilaEquipo({ equipo, desde, hoy, abierto, resumen, alAlternar, alCambiar }: {
  equipo: EquipoCatalogo; desde: Fecha; hoy: Fecha; abierto: boolean; resumen?: Resumen; alAlternar(): void; alCambiar(): void
}) {
  const idPanel = `solicitar-${equipo.id}`
  return (
    <>
      <li className={abierto ? 'fila abierta' : 'fila'}>
        <Equipo equipo={equipo} />
        <div className="dato"><EstadoHoy equipo={equipo} hoy={hoy} /></div>
        <Eje desde={desde} hoy={hoy} className="solo-cel" />
        <Pista desde={desde} hoy={hoy} clips={equipo.conDanos ? [] : equipo.fechasOcupadas.map((r) => ({ ...r, tipo: 'ocupado' }))} descripcion={describir(equipo, desde, hoy)} />
        <div className="derecha">
          <Boton id={`${idPanel}-boton`} disabled={equipo.conDanos} aria-expanded={abierto} aria-controls={abierto ? idPanel : undefined}
            aria-label={`${abierto ? 'Cerrar' : 'Solicitar'} ${equipo.nombre}, ${equipo.codigo}`} onClick={alAlternar}>{abierto ? 'Cerrar' : 'Solicitar'}</Boton>
        </div>
      </li>
      {abierto && (
        <li className="pedir" id={idPanel}>
          <Solicitar equipo={equipo} resumen={resumen} alCambiar={alCambiar}
            alCerrar={() => { alAlternar(); document.getElementById(`${idPanel}-boton`)?.focus() }} />
        </li>
      )}
    </>
  )
}
