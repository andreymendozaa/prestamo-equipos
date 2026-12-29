import { useId, type ComponentProps, type ReactNode } from 'react'
import './campo.css'

interface Comun { etiqueta: string; ayuda?: string; error?: string }

function Envoltura({ id, etiqueta, ayuda, error, children }: Comun & { id: string; children: ReactNode }) {
  return (
    <div className={error ? 'campo mal' : 'campo'}>
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {(error ?? ayuda) && <small id={`${id}-nota`}>{error ?? ayuda}</small>}
    </div>
  )
}
const enlaces = (id: string, { ayuda, error }: Pick<Comun, 'ayuda' | 'error'>) => ({
  id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || ayuda ? `${id}-nota` : undefined,
})

export function Campo({ etiqueta, ayuda, error, ...resto }: Comun & ComponentProps<'input'>) {
  const id = useId()
  return <Envoltura id={id} {...{ etiqueta, ayuda, error }}><input {...resto} {...enlaces(id, { ayuda, error })} /></Envoltura>
}
export function Selector({ etiqueta, ayuda, error, children, ...resto }: Comun & ComponentProps<'select'>) {
  const id = useId()
  return <Envoltura id={id} {...{ etiqueta, ayuda, error }}><select {...resto} {...enlaces(id, { ayuda, error })}>{children}</select></Envoltura>
}
export function AreaTexto({ etiqueta, ayuda, error, ...resto }: Comun & ComponentProps<'textarea'>) {
  const id = useId()
  return <Envoltura id={id} {...{ etiqueta, ayuda, error }}><textarea {...resto} {...enlaces(id, { ayuda, error })} /></Envoltura>
}
