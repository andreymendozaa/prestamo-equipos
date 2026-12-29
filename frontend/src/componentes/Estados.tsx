import { useEffect, useRef, type ReactNode, type Ref } from 'react'
import type { ErrorApi } from '../api/cliente.ts'
import { SinPermiso } from '../paginas/SinPermiso.tsx'
import { Boton } from './Boton.tsx'
import './estados.css'

export function Aviso({ tono, children, accion, ref }: {
  tono: 'pendiente' | 'vencido' | 'disponible' | 'aprobado'
  children: ReactNode
  accion?: ReactNode
  ref?: Ref<HTMLDivElement>
}) {
  return (
    <div ref={ref} tabIndex={ref ? -1 : undefined} className={`aviso ${tono}`}>
      <div className="aviso-texto">{children}</div>
      {accion}
    </div>
  )
}

/** Confirmación de una acción. Recibe el foco al aparecer: con otra `key` vuelve a anunciarse. */
export function AvisoListo({ titulo, children }: { titulo: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])
  return <div role="status"><Aviso tono="disponible" ref={ref}><b>{titulo}</b> {children}</Aviso></div>
}

/** Error de una acción: conserva el formulario y dice cómo seguir. */
export function AvisoError({ children, accion }: { children: ReactNode; accion?: ReactNode }) {
  return <div role="alert"><Aviso tono="vencido" accion={accion}>{children}</Aviso></div>
}

/** Error del backend al decidir. Si el registro cambió por otro lado, ofrece actualizar la lista. */
export function ErrorEnvio({ titulo, error, alActualizar }: { titulo: string; error: ErrorApi; alActualizar(): void }) {
  const cambio = error.codigo === 'ESTADO_NO_PERMITE' || error.codigo === 'NO_ENCONTRADO'
  return <AvisoError accion={cambio && <Boton onClick={alActualizar}>Actualizar la lista</Boton>}><b>{titulo}</b> {error.message}</AvisoError>
}

export function Vacio({ titulo, children, accion }: { titulo: string; children?: ReactNode; accion?: ReactNode }) {
  return (
    <div className="caja">
      <div><p><b>{titulo}</b></p>{children && <p>{children}</p>}</div>
      {accion}
    </div>
  )
}

/** Error de carga con "Reintentar". Si el backend negó el permiso, muestra esa pantalla. */
export function ErrorCarga({ titulo, error, alReintentar }: { titulo: string; error: ErrorApi; alReintentar(): void }) {
  if (error.codigo === 'SIN_PERMISO') return <SinPermiso />
  return (
    <div className="caja" role="alert">
      <div><p><b>{titulo}</b></p><p>{error.message}</p></div>
      <Boton onClick={alReintentar}>Reintentar</Boton>
    </div>
  )
}

export function Cargando({ texto, filas = 5 }: { texto: string; filas?: number }) {
  return (
    <div className="cargando" role="status">
      <p>{texto}</p>
      <div className="esqueleto" aria-hidden="true">
        {Array.from({ length: filas }, (_, i) => <div key={i}><span /><span /><span /></div>)}
      </div>
    </div>
  )
}
