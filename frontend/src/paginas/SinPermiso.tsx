import { Link } from 'react-router'
import { inicioDe, useSesion } from '../sesion/sesion.ts'
import '../componentes/boton.css'
import { Titulo } from '../componentes/Titulo.tsx'

export function SinPermiso() {
  const { usuario } = useSesion()
  return (
    <>
      <Titulo>Sin permiso</Titulo>
      <div className="titulo"><div><h1>Esta página es de otro perfil</h1><p>Tu cuenta no tiene permiso para verla.</p></div></div>
      <div><Link className="btn principal" to={inicioDe(usuario.rol)}>Ir a mi inicio</Link></div>
    </>
  )
}
