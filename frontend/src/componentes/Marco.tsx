import { ChartNoAxesGantt, Clock, ClipboardList, Package } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { aErrorApi } from '../api/cliente.ts'
import type { Rol } from '../api/tipos.ts'
import { inicioDe, useAcceso, useSesion } from '../sesion/sesion.ts'
import { ContextoConteo } from './conteo.ts'
import { AvisoError } from './Estados.tsx'
import { Marca } from './Iconos.tsx'
import './marco.css'

const MENU = {
  ESTUDIANTE: [
    { ruta: '/catalogo', texto: 'Catálogo', Icono: Package },
    { ruta: '/mis-prestamos', texto: 'Mis préstamos', Icono: ClipboardList },
  ],
  ENCARGADO: [
    { ruta: '/tablero', texto: 'Tablero', Icono: ChartNoAxesGantt },
    { ruta: '/solicitudes', texto: 'Solicitudes', Icono: Clock },
    { ruta: '/prestamos', texto: 'Préstamos', Icono: ClipboardList },
    { ruta: '/equipos', texto: 'Equipos', Icono: Package },
  ],
} satisfies Record<Rol, unknown>

/** Barra superior, contenido y, en celular, barra inferior fija. */
export function Marco() {
  const { usuario } = useSesion()
  const { salir } = useAcceso()
  const { pathname } = useLocation()
  const [conteo, setConteo] = useState<number>()
  const [saliendo, setSaliendo] = useState(false)
  const [error, setError] = useState('')
  const contenido = useRef<HTMLElement>(null)
  const anterior = useRef(pathname)

  useEffect(() => {
    if (anterior.current === pathname) return
    anterior.current = pathname
    contenido.current?.focus()
    window.scrollTo?.(0, 0)
  }, [pathname])

  const cerrar = async () => {
    setSaliendo(true)
    setError('')
    try { await salir() } catch (e) {
      setError(aErrorApi(e).message)
      setSaliendo(false)
    }
  }

  const valorConteo = useMemo(() => ({ conocido: conteo !== undefined, fijar: setConteo }), [conteo])
  const enlaces = useMemo(() => MENU[usuario.rol].map(({ ruta, texto, Icono }) => {
    const n = ruta === '/mis-prestamos' || ruta === '/solicitudes' ? (conteo ?? 0) : 0
    return (
      <NavLink key={ruta} to={ruta}>
        <Icono size={22} strokeWidth={1.8} aria-hidden="true" />{texto}
        {n > 0 && ' '}{n > 0 && <span className="num">{n} <span className="oculto">{n === 1 ? 'pendiente' : 'pendientes'}</span></span>}
      </NavLink>
    )
  }), [usuario.rol, conteo])

  return (
    <div className="app">
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="barra">
        <Link className="marca" to={inicioDe(usuario.rol)}><Marca />Préstamo de equipos</Link>
        <nav aria-label="Menú principal">{enlaces}</nav>
        <div className="quien">
          <span>{usuario.nombre}{usuario.rol === 'ENCARGADO' && ', perfil encargado'}</span>
          <button type="button" onClick={cerrar} disabled={saliendo}>{saliendo ? 'Saliendo…' : 'Salir'}</button>
        </div>
      </header>
      <main id="contenido" ref={contenido} tabIndex={-1} className="cuerpo">
        {error && <AvisoError><p><b>No se pudo cerrar la sesión.</b> {error}</p></AvisoError>}
        <ContextoConteo value={valorConteo}><Outlet /></ContextoConteo>
      </main>
      <nav className="pie" aria-label="Menú inferior">{enlaces}</nav>
    </div>
  )
}
