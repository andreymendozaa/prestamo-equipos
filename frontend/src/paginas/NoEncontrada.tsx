import { Link } from 'react-router'
import { inicioDe, useSesion } from '../sesion/sesion.ts'
import '../componentes/boton.css'
import { Titulo } from '../componentes/Titulo.tsx'

export function NoEncontrada() {
  const { usuario } = useSesion()
  return (
    <>
      <Titulo>Página no encontrada</Titulo>
      <div className="titulo"><div><h1>No encontramos esta página</h1><p>Revisa la dirección o vuelve a tu inicio.</p></div></div>
      <div><Link className="btn principal" to={inicioDe(usuario.rol)}>Ir a mi inicio</Link></div>
    </>
  )
}
