import { useRef, useState, type FormEvent } from 'react'
import { aErrorApi } from '../api/cliente.ts'
import { Boton } from '../componentes/Boton.tsx'
import { Campo } from '../componentes/Campo.tsx'
import { Aviso, AvisoError } from '../componentes/Estados.tsx'
import { IconoCategoria } from '../componentes/Iconos.tsx'
import { useAcceso } from '../sesion/sesion.ts'
import './ingreso.css'
import { Titulo } from '../componentes/Titulo.tsx'

type Errores = Partial<Record<'correo' | 'clave', string>>

/** La ilustración es la línea de tiempo del producto: [columnas, categoría, sin prestar]. */
const MESA: [string, string, boolean?][][] = [
  [['2 / 6', 'camara'], ['8 / 12', 'camara', true]],
  [['4 / 10', 'tripode']],
  [['1 / 4', 'microfono'], ['6 / 9', 'microfono']],
  [['7 / 13', 'portatil']],
  [['3 / 7', 'camara'], ['9 / 12', 'microfono', true]],
  [['2 / 5', 'tripode'], ['6 / 11', 'portatil']],
]

export function Ingreso() {
  const { entrar, vencida } = useAcceso()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [general, setGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const enCurso = useRef(false)
  const campoCorreo = useRef<HTMLInputElement>(null)
  const campoClave = useRef<HTMLInputElement>(null)

  const marcar = (e: Errores) => {
    setErrores(e)
    if (e.correo) campoCorreo.current?.focus()
    else if (e.clave) campoClave.current?.focus()
  }

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault()
    if (enCurso.current) return
    setGeneral('')
    const faltan: Errores = {}
    if (!correo.trim()) faltan.correo = 'Escribe tu correo.'
    if (!clave) faltan.clave = 'Escribe tu contraseña.'
    marcar(faltan)
    if (faltan.correo || faltan.clave) return

    enCurso.current = true
    setEnviando(true)
    try {
      await entrar({ correo: correo.trim(), clave })
    } catch (e) {
      const error = aErrorApi(e)
      const deCampo = { correo: error.campo('correo'), clave: error.campo('clave') }
      marcar(deCampo)
      if (!deCampo.correo && !deCampo.clave) setGeneral(error.message)
      setEnviando(false)
      enCurso.current = false
    }
  }

  return (
    <main className="entrada">
      <Titulo>Iniciar sesión</Titulo>
      <div className="lado-form">
        <form onSubmit={enviar} noValidate>
          <div><h1>Préstamo de equipos</h1><p className="centro">Centro de Medios Horizonte</p></div>
          {vencida && !general && <div role="status"><Aviso tono="aprobado">Tu sesión terminó. Inicia sesión de nuevo para continuar.</Aviso></div>}
          {general && <AvisoError>{general}</AvisoError>}
          <Campo ref={campoCorreo} etiqueta="Correo" type="email" name="correo" autoComplete="username" maxLength={254} placeholder="nombre@example.com"
            value={correo} onChange={(e) => setCorreo(e.target.value)} error={errores.correo} />
          <Campo ref={campoClave} etiqueta="Contraseña" type="password" name="clave" autoComplete="current-password" maxLength={128}
            value={clave} onChange={(e) => setClave(e.target.value)} error={errores.clave} />
          <Boton type="submit" variante="principal" enviando={enviando && 'Iniciando sesión…'}>Iniciar sesión</Boton>
          <p className="nota">Si no tienes cuenta o la olvidaste, acércate al mostrador del centro.</p>
        </form>
      </div>
      <div className="mesa" aria-hidden="true">
        {MESA.map((pista, i) => (
          <div key={i}>
            {pista.map(([columnas, categoria, vacio]) => (
              <i key={columnas} className={vacio ? 'vacio' : undefined} style={{ gridColumn: columnas }}><IconoCategoria nombre={categoria} size={36} strokeWidth={1.3} /></i>
            ))}
          </div>
        ))}
      </div>
    </main>
  )
}
