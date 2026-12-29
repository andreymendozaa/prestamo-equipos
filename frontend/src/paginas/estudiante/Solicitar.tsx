import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { aErrorApi } from '../../api/cliente.ts'
import { solicitarPrestamo } from '../../api/servicios.ts'
import type { EquipoCatalogo, Fecha, PrestamoPropio, Reglas } from '../../api/tipos.ts'
import { Boton } from '../../componentes/Boton.tsx'
import { Campo } from '../../componentes/Campo.tsx'
import { Aviso, AvisoError, AvisoListo } from '../../componentes/Estados.tsx'
import { useSesion } from '../../sesion/sesion.ts'
import { DIAS_VENTANA, LETRAS_DIA, contarDias, delAl, diaCompleto, diaMes, diasDesde, diferencia, incluye, lunesDe, numeroDia, rango, seCruzan, sumarDias } from '../../util/fechas.ts'
import { textoLimite, type Resumen } from './resumen.ts'

type Errores = Partial<Record<'fechaInicio' | 'fechaDevolucion', string>>

/** Anticipa los errores de fecha junto al campo. El backend vuelve a validar todo. */
export function validarFechas(inicio: Fecha, devolucion: Fecha, { hoy, maxDiasPrestamo }: Reglas): Errores {
  const e: Errores = {}
  if (!inicio) e.fechaInicio = 'Elige la fecha de inicio.'
  else if (inicio < hoy) e.fechaInicio = `El inicio no puede ser en el pasado. Elige desde hoy, ${diaMes(hoy)}.`
  if (!devolucion) e.fechaDevolucion = 'Elige la fecha de devolución.'
  else if (inicio && devolucion < inicio) e.fechaDevolucion = `La devolución no puede ser antes del inicio. Elige desde el ${diaMes(inicio)}.`
  else if (inicio && inicio >= hoy && diferencia(inicio, devolucion) >= maxDiasPrestamo) {
    e.fechaDevolucion = `El préstamo dura máximo ${maxDiasPrestamo} días. Elige hasta el ${diaMes(sumarDias(inicio, maxDiasPrestamo - 1))}.`
  }
  return e
}

interface Props { equipo: EquipoCatalogo; resumen?: Resumen; alCambiar(): void; alCerrar(): void }

export function Solicitar({ equipo, resumen, alCambiar, alCerrar }: Props) {
  const { reglas } = useSesion()
  const { hoy } = reglas
  const [inicio, setInicio] = useState('')
  const [devolucion, setDevolucion] = useState('')
  const [ventana, setVentana] = useState(() => lunesDe(hoy))
  const [errores, setErrores] = useState<Errores>({})
  const [general, setGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviada, setEnviada] = useState<PrestamoPropio | null>(null)
  const enCurso = useRef(false)
  const refInicio = useRef<HTMLInputElement>(null)
  const refDevolucion = useRef<HTMLInputElement>(null)

  const cambiar = (nuevoInicio: Fecha, nuevaDevolucion: Fecha) => {
    setInicio(nuevoInicio)
    setDevolucion(nuevaDevolucion)
    setGeneral('')
    // Con el rango completo se avisa de inmediato; a medio elegir, solo se quita el error anterior.
    setErrores(nuevoInicio && nuevaDevolucion ? validarFechas(nuevoInicio, nuevaDevolucion, reglas) : {})
  }
  const elegirDia = (d: Fecha) => {
    if (!inicio || devolucion || d < inicio) cambiar(d, '')
    else cambiar(inicio, d)
  }
  const mostrar = (f: Fecha) => {
    if (f >= hoy && !incluye({ desde: ventana, hasta: sumarDias(ventana, DIAS_VENTANA - 1) }, f)) setVentana(lunesDe(f))
  }
  const marcar = (e: Errores) => {
    setErrores(e)
    if (e.fechaInicio) refInicio.current?.focus()
    else if (e.fechaDevolucion) refDevolucion.current?.focus()
  }

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault()
    if (enCurso.current) return
    setGeneral('')
    const e = validarFechas(inicio, devolucion, reglas)
    marcar(e)
    if (e.fechaInicio || e.fechaDevolucion) return

    enCurso.current = true
    setEnviando(true)
    try {
      setEnviada(await solicitarPrestamo({ equipoId: equipo.id, fechaInicio: inicio, fechaDevolucion: devolucion }))
      alCambiar()
    } catch (x) {
      const error = aErrorApi(x)
      const deCampo = { fechaInicio: error.campo('fechaInicio'), fechaDevolucion: error.campo('fechaDevolucion') }
      marcar(deCampo)
      if (!deCampo.fechaInicio && !deCampo.fechaDevolucion) setGeneral(error.codigo === 'SIN_CONEXION' ? `${error.message} No perdiste lo que escribiste.` : error.message)
      if (error.codigo === 'LIMITE_PRESTAMOS' || error.codigo === 'PRESTAMO_VENCIDO') alCambiar()
    } finally {
      enCurso.current = false
      setEnviando(false)
    }
  }

  if (enviada) {
    return (
      <div className="enviada">
        <AvisoListo titulo="Solicitud enviada.">
          Pediste {equipo.nombre} {delAl({ desde: enviada.fechaInicio, hasta: enviada.fechaDevolucion }, hoy)}. Está pendiente hasta que el encargado la apruebe.
        </AvisoListo>
        <div className="acciones"><Link className="btn" to="/mis-prestamos">Ver mis préstamos</Link><Boton onClick={alCerrar}>Cerrar</Boton></div>
      </div>
    )
  }

  const rangoElegido = inicio && devolucion && devolucion >= inicio ? { desde: inicio, hasta: devolucion } : null
  const ocupadas = rangoElegido ? equipo.fechasOcupadas.filter((r) => seCruzan(r, rangoElegido)) : []
  const valido = rangoElegido && !errores.fechaInicio && !errores.fechaDevolucion
  const primera = lunesDe(hoy)

  return (
    <div className="pedir-cuerpo">
      <div>
        <div className="dias-cab">
          <h3>Elige los días</h3>
          <div className="dias-mover">
            <button type="button" aria-label="Dos semanas anteriores" disabled={ventana <= primera} onClick={() => setVentana(sumarDias(ventana, -DIAS_VENTANA))}><ChevronLeft size={20} aria-hidden="true" /></button>
            <span aria-live="polite">{rango({ desde: ventana, hasta: sumarDias(ventana, DIAS_VENTANA - 1) }, hoy)}</span>
            <button type="button" aria-label="Dos semanas siguientes" onClick={() => setVentana(sumarDias(ventana, DIAS_VENTANA))}><ChevronRight size={20} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="dias" role="group" aria-label="Días del préstamo">
          {LETRAS_DIA.map((l) => <span key={l} aria-hidden="true">{l}</span>)}
          {diasDesde(ventana).map((d) => {
            const ocupado = equipo.fechasOcupadas.some((r) => incluye(r, d))
            const elegido = rangoElegido ? incluye(rangoElegido, d) : d === inicio
            const nota = d === inicio ? 'Inicio' : d === devolucion ? 'Entrega' : ocupado ? 'Ocupado' : d === hoy ? 'Hoy' : ''
            const clases = [ocupado && 'ocu', elegido && 'sel'].filter(Boolean).join(' ')
            return (
              <button key={d} type="button" className={clases || undefined} disabled={d < hoy || enviando} aria-pressed={elegido} onClick={() => elegirDia(d)}
                aria-label={[diaCompleto(d), d === hoy && 'hoy', d === inicio && 'inicio', d === devolucion && 'entrega', ocupado && 'ocupado'].filter(Boolean).join(', ')}>
                {numeroDia(d)}
                <small>{nota === 'Ocupado' ? <><span className="largo">Ocupado</span><span className="corto">Ocup.</span></> : nota || '\u00a0'}</small>
              </button>
            )
          })}
        </div>
      </div>

      <form className="form" onSubmit={enviar} noValidate>
        <h3>Tu solicitud</h3>
        {resumen && resumen.vencidos.length > 0
          ? <Aviso tono="vencido">Tienes un préstamo vencido. Devuélvelo para poder solicitar otro equipo.</Aviso>
          : resumen?.enLimite && <Aviso tono="vencido">{textoLimite(resumen)}</Aviso>}
        <div className="dos">
          <Campo ref={refInicio} etiqueta="Inicio" type="date" name="fechaInicio" required min={hoy} value={inicio} error={errores.fechaInicio} readOnly={enviando}
            onChange={(e) => { cambiar(e.target.value, devolucion); mostrar(e.target.value) }} />
          <Campo ref={refDevolucion} etiqueta="Devolución" type="date" name="fechaDevolucion" required min={inicio || hoy} value={devolucion} error={errores.fechaDevolucion} readOnly={enviando}
            onChange={(e) => cambiar(inicio, e.target.value)} />
        </div>
        <p role="status">
          {valido ? `${rangoElegido.desde === rangoElegido.hasta ? 'Es' : 'Son'} ${contarDias(diferencia(inicio, devolucion) + 1)}. Devuélvelo a más tardar el ${diaCompleto(devolucion)}.`
            : `Puedes tenerlo hasta ${contarDias(reglas.maxDiasPrestamo)}, contando el inicio y la devolución.`}
        </p>
        {valido && ocupadas.length > 0 && (
          <Aviso tono="pendiente">El equipo está ocupado {ocupadas.map((r) => delAl(r, hoy)).join(' y ')}. Puedes enviar la solicitud, pero no se podrá aprobar mientras se crucen las fechas.</Aviso>
        )}
        {equipo.pendientePorDevolver && !ocupadas.length && <Aviso tono="pendiente">Este equipo no ha vuelto a tiempo y no se sabe cuándo regresa.</Aviso>}
        {general && <AvisoError>{general}</AvisoError>}
        <div className="acciones">
          <Boton type="submit" variante="principal" enviando={enviando && 'Enviando…'}>Enviar solicitud</Boton>
          <Boton onClick={alCerrar} disabled={enviando}>Cancelar</Boton>
        </div>
      </form>
    </div>
  )
}
