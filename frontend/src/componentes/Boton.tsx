import type { ComponentProps } from 'react'
import './boton.css'

interface Props extends ComponentProps<'button'> {
  variante?: 'principal' | 'secundario' | 'discreto' | 'destructivo'
  /** Bloquea el botón y muestra este texto mientras se envía. */
  enviando?: string | false
}
export function Boton({ variante = 'secundario', enviando, className = '', type = 'button', disabled, children, ...resto }: Props) {
  return (
    <button {...resto} type={type} disabled={disabled || Boolean(enviando)} className={`btn ${variante} ${className}`}>
      {enviando || children}
    </button>
  )
}
