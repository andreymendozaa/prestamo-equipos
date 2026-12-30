import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { aprobarPrestamo, listarPrestamos, rechazarPrestamo } from '../../api/servicios.ts'
import type { Fecha, PrestamoAdmin } from '../../api/tipos.ts'
import { Boton } from '../../componentes/Boton.tsx'
import { AreaTexto } from '../../componentes/Campo.tsx'
import { Dialogo } from '../../componentes/Dialogo.tsx'
import { Aviso, AvisoError, AvisoListo, Cargando, ErrorCarga, ErrorEnvio, Vacio } from '../../componentes/Estados.tsx'
import { clipsDe, type Clip } from '../../componentes/clips.ts'
import { Eje, Equipo, Pista } from '../../componentes/LineaTiempo.tsx'
import { useConteo } from '../../componentes/conteo.ts'
import { useSesion } from '../../sesion/sesion.ts'
import { DIAS_VENTANA, contarDias, delAl, diaMes, diferencia, lunesDe, rango, seCruzan, sumarDias } from '../../util/fechas.ts'
import { useConsulta } from '../../util/useConsulta.ts'
import { useEnvio } from '../../util/useEnvio.ts'
import './solicitudes.css'
import { Titulo } from '../../componentes/Titulo.tsx'

const fechas = (p: PrestamoAdmin) => ({ desde: p.fechaInicio, hasta: p.fechaDevolucion })
const MAX_MOTIVO = 500

export function Solicitudes() {
  const { hoy } = useSesion().reglas
  // El tablero enlaza a una solicitud concreta con ?solicitud=id.
  const [parametros] = useSearchParams()
  const pedida = Number(parametros.get('solicitud')) || null
  const consulta = useConsulta('solicitudes', async (s) => {
    const [pendientes, aprobados] = await Promise.all([listarPrestamos('PENDIENTE', s), listarPrestamos('APROBADO', s)])
    return { pendientes, aprobados }
  })
  const [decididas, setDecididas] = useState<ReadonlySet<number>>(new Set())
  const [abierta, setAbierta] = useState<number | null>(pedida)
  const [listo, setListo] = useState<{ titulo: string; texto: string } | null>(null)

  const pendientes = consulta.datos?.pendientes.filter((p) => !decididas.has(p.id))
  useConteo(pendientes?.length)
  const desde = lunesDe(hoy)

  const alDecidir = (p: PrestamoAdmin) => {
    setDecididas((d) => new Set(d).add(p.id))
    setAbierta(null)
    setListo({ titulo: p.estado === 'APROBADO' ? 'Solicitud aprobada.' : 'Solicitud rechazada.', texto: `${p.equipo.nombre} para ${p.estudiante.nombre}, ${delAl(fechas(p), hoy)}.` })
    consulta.recargar()
  }

  return (
    <>
      <Titulo>Solicitudes</Titulo>
      <div className="titulo">
        <div><h1>Solicitudes por decidir</h1>{pendientes && pendientes.length > 0 && <p>{pendientes.length === 1 ? 'Una solicitud espera' : `${pendientes.length} solicitudes esperan`} respuesta.</p>}</div>
      </div>
      {listo && <AvisoListo key={decididas.size} titulo={listo.titulo}>{listo.texto}</AvisoListo>}
      {pedida && pendientes && !decididas.has(pedida) && !pendientes.some((p) => p.id === pedida) && <div role="status"><Aviso tono="aprobado">La solicitud que buscas ya fue decidida.</Aviso></div>}
      {!consulta.datos && !consulta.error && <Cargando texto="Cargando solicitudes…" />}
      {!consulta.datos && consulta.error && <ErrorCarga titulo="No se pudieron cargar las solicitudes." error={consulta.error} alReintentar={consulta.reintentar} />}
      {consulta.datos && consulta.error && <AvisoError accion={<Boton onClick={consulta.recargar}>Reintentar</Boton>}>No se pudo actualizar la lista. Puede haber cambios que no ves.</AvisoError>}
      {pendientes?.length === 0 && (
        <Vacio titulo="No hay solicitudes por decidir." accion={<Boton onClick={consulta.reintentar}>Actualizar</Boton>}>Cuando un estudiante pida un equipo, aparecerá aquí.</Vacio>
      )}
      {consulta.datos && pendientes && pendientes.length > 0 && (
        <ul className="lineas">
          <li className="fila cab" aria-hidden="true"><span>Equipo</span><span>Estudiante</span><Eje desde={desde} hoy={hoy} /><span /></li>
          {pendientes.map((p) => (
            <FilaSolicitud key={p.id} solicitud={p} desde={desde} hoy={hoy} abierta={abierta === p.id} enfocar={pedida === p.id}
              aprobados={consulta.datos!.aprobados.filter((a) => a.equipo.id === p.equipo.id)}
              alAlternar={() => { setListo(null); setAbierta(abierta === p.id ? null : p.id) }} alDecidir={alDecidir}
              alActualizar={() => { setAbierta(null); consulta.reintentar() }} />
          ))}
          <li className="leyenda" aria-hidden="true">
            <span><i className="clip pendiente" />Solicitud pendiente</span><span><i className="clip aprobado" />Aprobado</span><span><i className="clip atraso" />Días de atraso</span>
          </li>
        </ul>
      )}
    </>
  )
}

function textoCruce({ cruce }: PrestamoAdmin, aprobados: PrestamoAdmin[], hoy: Fecha): string | null {
  if (!cruce) return null
  const otro = aprobados.find((a) => a.fechaInicio === cruce.desde)
  if (otro?.vencido) return `El equipo no ha vuelto: lo tiene ${otro.estudiante.nombre} y debía devolverlo el ${diaMes(otro.fechaDevolucion)}, hace ${contarDias(diferencia(otro.fechaDevolucion, hoy))}.`
  return `Se cruza con un préstamo aprobado ${delAl(cruce, hoy)}${otro ? `, de ${otro.estudiante.nombre}` : ''}.`
}

function FilaSolicitud({ solicitud: p, aprobados, desde, hoy, abierta, enfocar, alAlternar, alDecidir, alActualizar }: {
  solicitud: PrestamoAdmin; aprobados: PrestamoAdmin[]; desde: Fecha; hoy: Fecha; abierta: boolean; enfocar: boolean
  alAlternar(): void; alDecidir(p: PrestamoAdmin): void; alActualizar(): void
}) {
  const boton = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (enfocar) boton.current?.focus() }, [enfocar])
  const cruce = textoCruce(p, aprobados, hoy)
  const clips: Clip[] = [...aprobados.flatMap((a) => clipsDe(a, hoy, a.estudiante.nombre)), ...clipsDe(p, hoy, p.estudiante.nombre)]
  const descripcion = [`Solicitud de ${p.estudiante.nombre} ${delAl(fechas(p), hoy)}.`, ...aprobados.map((a) => `Aprobado a ${a.estudiante.nombre} ${delAl(fechas(a), hoy)}.`)].join(' ')
  const visible = seCruzan(fechas(p), { desde, hasta: sumarDias(desde, DIAS_VENTANA - 1) })
  const propia = lunesDe(p.fechaInicio)
  const idPanel = `solicitud-${p.id}`

  return (
    <>
      <li className={abierta ? 'fila abierta' : 'fila'}>
        <Equipo equipo={p.equipo} />
        <div className="dato pide">
          <p className="fuerte">{p.estudiante.nombre}</p><p>{rango(fechas(p), hoy)}</p>
          {cruce && !abierta && <p className="cruce">Se cruza</p>}
        </div>
        <Eje desde={desde} hoy={hoy} className="solo-cel" />
        <Pista desde={desde} hoy={hoy} clips={clips} descripcion={descripcion} />
        <div className="derecha">
          <Boton ref={boton} aria-expanded={abierta} aria-controls={abierta ? idPanel : undefined} onClick={alAlternar}
            aria-label={`${abierta ? 'Cerrar' : 'Revisar'} la solicitud de ${p.estudiante.nombre}, ${p.equipo.nombre}`}>{abierta ? 'Cerrar' : 'Revisar'}</Boton>
        </div>
      </li>
      {abierta && (
        <li className="revisar" id={idPanel}>
          <p>{p.estudiante.nombre} pide {p.equipo.nombre} {delAl(fechas(p), hoy)}, {contarDias(diferencia(p.fechaInicio, p.fechaDevolucion) + 1)}.</p>
          {cruce && <p className="cruce">{cruce}</p>}
          {!visible && <div className="otra-ventana"><Eje desde={propia} hoy={hoy} /><Pista desde={propia} hoy={hoy} clips={clips} descripcion={descripcion} /></div>}
          <Decidir solicitud={p} alDecidir={alDecidir} alActualizar={alActualizar} />
        </li>
      )}
    </>
  )
}

function Decidir({ solicitud, alDecidir, alActualizar }: { solicitud: PrestamoAdmin; alDecidir(p: PrestamoAdmin): void; alActualizar(): void }) {
  const { enviando, error, enviar } = useEnvio()
  const [rechazando, setRechazando] = useState(false)
  return (
    <>
      {error && <ErrorEnvio titulo="No se aprobó la solicitud." error={error} alActualizar={alActualizar} />}
      <div className="acciones">
        <Boton variante="principal" enviando={enviando && 'Aprobando…'} onClick={() => enviar(() => aprobarPrestamo(solicitud.id), alDecidir)}>Aprobar</Boton>
        <Boton variante="destructivo" disabled={enviando} onClick={() => setRechazando(true)}>Rechazar</Boton>
      </div>
      {rechazando && <Rechazar solicitud={solicitud} alCerrar={() => setRechazando(false)} alDecidir={alDecidir} alActualizar={alActualizar} />}
    </>
  )
}

function Rechazar({ solicitud, alCerrar, alDecidir, alActualizar }: { solicitud: PrestamoAdmin; alCerrar(): void; alDecidir(p: PrestamoAdmin): void; alActualizar(): void }) {
  const { hoy } = useSesion().reglas
  const [motivo, setMotivo] = useState('')
  const [falta, setFalta] = useState(false)
  const { enviando, error, enviar, limpiarError } = useEnvio()
  const campo = useRef<HTMLTextAreaElement>(null)
  const deCampo = falta ? 'Escribe el motivo del rechazo.' : error?.campo('motivo')

  const alEnviar = (evento: FormEvent) => {
    evento.preventDefault()
    if (motivo.trim()) return void enviar(() => rechazarPrestamo(solicitud.id, motivo.trim()), alDecidir)
    limpiarError()
    setFalta(true)
    campo.current?.focus()
  }
  return (
    <Dialogo titulo="Rechazar solicitud" bloqueado={enviando} alCerrar={alCerrar}
      descripcion={`${solicitud.equipo.nombre} para ${solicitud.estudiante.nombre}, ${delAl(fechas(solicitud), hoy)}.`}>
      <form onSubmit={alEnviar} noValidate>
        <AreaTexto ref={campo} etiqueta="Motivo" name="motivo" required maxLength={MAX_MOTIVO} ayuda="El estudiante lo verá en sus préstamos."
          value={motivo} error={deCampo} readOnly={enviando} onChange={(e) => { setMotivo(e.target.value); setFalta(false); limpiarError() }} />
        {error && !deCampo && <ErrorEnvio titulo="No se rechazó la solicitud." error={error} alActualizar={alActualizar} />}
        <div className="acciones">
          <Boton type="submit" variante="destructivo" enviando={enviando && 'Rechazando…'}>Rechazar solicitud</Boton>
          <Boton disabled={enviando} onClick={alCerrar}>Cancelar</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
