import { Link } from 'react-router'
import { listarMisPrestamos } from '../../api/servicios.ts'
import type { Fecha, PrestamoPropio } from '../../api/tipos.ts'
import { Cargando, ErrorCarga, Vacio } from '../../componentes/Estados.tsx'
import { EtiquetaPrestamo } from '../../componentes/Etiqueta.tsx'
import { clipsDe } from '../../componentes/clips.ts'
import { Eje, Equipo, Pista } from '../../componentes/LineaTiempo.tsx'
import { useConteo } from '../../componentes/conteo.ts'
import { useSesion } from '../../sesion/sesion.ts'
import { DIAS_VENTANA, contarDias, delAl, diaCompleto, diaDeMarca, diaMes, diferencia, lunesDe, rango, sumarDias } from '../../util/fechas.ts'
import { useConsulta } from '../../util/useConsulta.ts'
import { resumir, textoActivos } from './resumen.ts'
import './misPrestamos.css'
import { Titulo } from '../../componentes/Titulo.tsx'

const orden = (p: PrestamoPropio) => (p.vencido ? 0 : p.estado === 'APROBADO' ? 1 : 2)
const fechas = (p: PrestamoPropio) => ({ desde: p.fechaInicio, hasta: p.fechaDevolucion })

export function MisPrestamos() {
  const { reglas } = useSesion()
  const { hoy } = reglas
  const { datos, error, reintentar } = useConsulta('prestamos', listarMisPrestamos)
  const resumen = datos && resumir(datos, reglas.maxPrestamosActivos)
  useConteo(resumen?.pendientes.length)

  const enCurso = (datos ?? []).filter((p) => p.estado === 'APROBADO' || p.estado === 'PENDIENTE')
    .sort((a, b) => orden(a) - orden(b) || a.fechaDevolucion.localeCompare(b.fechaDevolucion))
  const cerrados = (datos ?? []).filter((p) => p.estado === 'RECHAZADO' || p.estado === 'DEVUELTO')
  const proximo = enCurso.find((p) => p.estado === 'APROBADO')
  const desde = lunesDe(hoy)

  return (
    <>
      <Titulo>Mis préstamos</Titulo>
      <div className="titulo">
        <div><h1>Mis préstamos</h1>{datos && datos.length > 0 && <p>{proximo ? proximaDevolucion(proximo, hoy) : 'No tienes equipos por devolver.'}</p>}</div>
        {resumen && <p className="activos">{textoActivos(resumen)}</p>}
      </div>
      {!datos && !error && <Cargando texto="Cargando tus préstamos…" filas={4} />}
      {!datos && error && <ErrorCarga titulo="No se pudieron cargar tus préstamos." error={error} alReintentar={reintentar} />}
      {datos?.length === 0 && (
        <Vacio titulo="Todavía no has pedido equipos." accion={<Link className="btn principal" to="/catalogo">Buscar un equipo</Link>}>
          Elige uno en el catálogo y aquí verás la respuesta del encargado.
        </Vacio>
      )}
      {enCurso.length > 0 && (
        <section className="seccion" aria-labelledby="en-curso">
          <h2 id="en-curso">En curso</h2>
          <ul className="lineas mis">
            <li className="fila cab" aria-hidden="true"><span>Equipo</span><span>Estado</span><Eje desde={desde} hoy={hoy} /></li>
            {enCurso.map((p) => (
              <li key={p.id} className="fila">
                <Equipo equipo={p.equipo} nivel="h3" />
                <div className="dato"><EtiquetaPrestamo prestamo={p} /><p>{rango(fechas(p), hoy)}</p></div>
                <Eje desde={desde} hoy={hoy} className="solo-cel" />
                <Pista desde={desde} hoy={hoy} clips={clipsDe(p, hoy)} descripcion={describir(p, hoy, desde)} />
              </li>
            ))}
            <li className="leyenda" aria-hidden="true">
              <span><i className="clip aprobado" />Aprobado</span><span><i className="clip atraso" />Días de atraso</span><span><i className="clip pendiente" />Pendiente</span>
            </li>
          </ul>
        </section>
      )}
      {cerrados.length > 0 && (
        <section className="seccion" aria-labelledby="cerrados">
          <h2 id="cerrados">Cerrados</h2>
          <ul className="lineas mis cerrados">
            {cerrados.map((p) => (
              <li key={p.id} className="fila">
                <Equipo equipo={p.equipo} nivel="h3" />
                <div className="dato"><EtiquetaPrestamo prestamo={p} /><p>{rango(fechas(p), hoy)}</p></div>
                <p className="cierre preformato">
                  {p.estado === 'RECHAZADO' ? <><b>Motivo:</b> {p.motivoRechazo}</> : p.devueltoEn && `Lo devolviste el ${diaMes(diaDeMarca(p.devueltoEn))}.`}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function proximaDevolucion(p: PrestamoPropio, hoy: Fecha) {
  if (p.vencido) return `Devuelve ya ${p.equipo.nombre}: debía volver el ${diaMes(p.fechaDevolucion)}. Mientras esté vencido no puedes solicitar otro equipo.`
  if (p.fechaDevolucion === hoy) return `Hoy debes devolver ${p.equipo.nombre}.`
  return `Tu próxima devolución es ${p.equipo.nombre}, el ${diaCompleto(p.fechaDevolucion)}.`
}

function describir(p: PrestamoPropio, hoy: Fecha, desde: Fecha) {
  if (p.vencido) return `Debía volver el ${diaMes(p.fechaDevolucion)}, ${contarDias(diferencia(p.fechaDevolucion, hoy))} de atraso.`
  const texto = `${p.estado === 'PENDIENTE' ? 'Solicitud pendiente' : 'Préstamo aprobado'} ${delAl(fechas(p), hoy)}.`
  return p.fechaInicio > sumarDias(desde, DIAS_VENTANA - 1) ? `${texto} Empieza después de estas dos semanas.` : texto
}
