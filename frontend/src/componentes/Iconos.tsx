import { Camera, Laptop, Mic, Package, type LucideProps } from 'lucide-react'
import { sinTildes } from '../util/texto.ts'

/** Lucide no trae un trípode; este sigue su misma rejilla y trazo. */
function Tripode({ size = 24, strokeWidth = 2, ...resto }: LucideProps) {
  return (
    <svg {...resto} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3h8v4H8zM12 7v5M12 10 6 21M12 10l6 11M12 12v9" />
    </svg>
  )
}

export function IconoCategoria({ nombre, ...resto }: { nombre: string } & LucideProps) {
  const n = sinTildes(nombre)
  const Icono = n.startsWith('camara') ? Camera : n.startsWith('tripode') ? Tripode : n.startsWith('microfono') ? Mic : n.startsWith('portatil') ? Laptop : Package
  return <Icono aria-hidden="true" size={32} strokeWidth={1.4} {...resto} />
}

export function Marca() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
      <path d="M3 6h7M3 12h12M3 18h5" />
      <path className="marca-cinta" d="M18.5 3v18" strokeWidth="4" strokeLinecap="butt" />
    </svg>
  )
}
