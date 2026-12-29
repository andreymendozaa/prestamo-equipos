import { useId, useRef, useState, type FormEvent } from 'react'
import { devolverPrestamo } from '../../api/servicios.ts'
import type { EstadoEquipo, Fecha, PrestamoAdmin } from '../../api/tipos.ts'
import { Boton } from '../../componentes/Boton.tsx'
import { Selector } from '../../componentes/Campo.tsx'
import { Dialogo } from '../../componentes/Dialogo.tsx'
import { Aviso, ErrorEnvio } from '../../componentes/Estados.tsx'
import { contarDias, delAl, diaMes, diferencia } from '../../util/fechas.ts'
import { useEnvio } from '../../util/useEnvio.ts'
import './devolver.css'

interface Props {
  /** Con un solo préstamo, el diálogo no pregunta cuál es. */
  prestamos: PrestamoAdmin[]
  hoy: Fecha
  alCerrar(): void
  alDevolver(p: PrestamoAdmin): void
  alActualizar(): void
}

const OPCIONES: { valor: EstadoEquipo; texto: string; nota: string }[] = [
  { valor: 'BUENO', texto: 'Bueno', nota: 'Queda libre para otro préstamo.' },
  { valor: 'CON_DANOS', texto: 'Con daños', nota: 'No se prestará hasta que lo habilites en Equipos.' },
]

export function Devolver({ prestamos, hoy, alCerrar, alDevolver, alActualizar }: Props) {
  const unico = prestamos.length === 1 ? prestamos[0] : undefined
  const [elegido, setElegido] = useState('')
  const [estado, setEstado] = useState<EstadoEquipo | null>(null)
  const [intentado, setIntentado] = useState(false)
  const { enviando, error, enviar } = useEnvio()
  const refPrestamo = useRef<HTMLSelectElement>(null)
  const refEstado = useRef<HTMLInputElement>(null)
  const id = useId()
  const prestamo = unico ?? prestamos.find((p) => String(p.id) === elegido)

  const errorPrestamo = intentado && !prestamo ? 'Elige el préstamo que vas a devolver.' : undefined
  const errorEstado = intentado && !estado ? 'Elige en qué estado llegó el equipo.' : error?.campo('estadoEquipo')

  const alEnviar = (evento: FormEvent) => {
    evento.preventDefault()
    setIntentado(true)
    if (!prestamo) refPrestamo.current?.focus()
    else if (!estado) refEstado.current?.focus()
    else void enviar(() => devolverPrestamo(prestamo.id, estado), alDevolver)
  }

  return (
    <Dialogo titulo="Registrar devolución" bloqueado={enviando} alCerrar={alCerrar}
      descripcion={unico ? `${unico.equipo.nombre}, ${unico.equipo.codigo}. Lo tiene ${unico.estudiante.nombre}.` : 'Elige el préstamo y cómo llegó el equipo.'}>
      <form onSubmit={alEnviar} noValidate>
        {!unico && (
          <Selector ref={refPrestamo} etiqueta="Préstamo" name="prestamo" required value={elegido} error={errorPrestamo} disabled={enviando} onChange={(e) => setElegido(e.target.value)}>
            <option value="">Elige un préstamo</option>
            {prestamos.map((p) => <option key={p.id} value={p.id}>{`${p.equipo.codigo}, ${p.equipo.nombre}: ${p.estudiante.nombre}`}</option>)}
          </Selector>
        )}
        {prestamo && <p>{situacion(prestamo, hoy)}</p>}
        <fieldset className={errorEstado ? 'opciones mal' : 'opciones'} disabled={enviando} aria-describedby={errorEstado ? `${id}-error` : undefined}>
          <legend>Estado del equipo</legend>
          {OPCIONES.map((o, i) => (
            <label key={o.valor}>
              <input ref={i === 0 ? refEstado : undefined} type="radio" name="estadoEquipo" value={o.valor} required aria-invalid={errorEstado ? true : undefined}
                aria-labelledby={`${id}-${o.valor}-nombre`} aria-describedby={`${id}-${o.valor}`} checked={estado === o.valor} onChange={() => setEstado(o.valor)} />
              <span id={`${id}-${o.valor}-nombre`}>{o.texto}</span><small id={`${id}-${o.valor}`}>{o.nota}</small>
            </label>
          ))}
          {errorEstado && <p id={`${id}-error`} className="error-campo">{errorEstado}</p>}
        </fieldset>
        {estado === 'CON_DANOS' && <div role="status"><Aviso tono="vencido">El equipo quedará como dañado y nadie podrá solicitarlo hasta que lo habilites.</Aviso></div>}
        {error && !error.campo('estadoEquipo') && <ErrorEnvio titulo="No se registró la devolución." error={error} alActualizar={alActualizar} />}
        <div className="acciones">
          <Boton type="submit" variante="principal" enviando={enviando && 'Registrando…'}>Registrar devolución</Boton>
          <Boton disabled={enviando} onClick={alCerrar}>Cancelar</Boton>
        </div>
      </form>
    </Dialogo>
  )
}

function situacion(p: PrestamoAdmin, hoy: Fecha) {
  if (p.vencido) return `Debía volver el ${diaMes(p.fechaDevolucion)}: ${contarDias(diferencia(p.fechaDevolucion, hoy))} de atraso.`
  const periodo = `Préstamo ${delAl({ desde: p.fechaInicio, hasta: p.fechaDevolucion }, hoy)}.`
  if (p.fechaInicio > hoy) return `${periodo} Todavía no empieza: al registrar la devolución, esos días quedan libres.`
  return p.fechaDevolucion > hoy ? `${periodo} Los días que faltan quedan libres.` : periodo
}

/** Texto de confirmación para las pantallas que abren este diálogo. */
export const textoDevuelto = (p: PrestamoAdmin) =>
  `${p.equipo.nombre}, de ${p.estudiante.nombre}. ${p.estadoEquipo === 'CON_DANOS' ? 'Quedó como dañado: no se presta hasta que lo habilites en Equipos.' : 'Llegó en buen estado.'}`
