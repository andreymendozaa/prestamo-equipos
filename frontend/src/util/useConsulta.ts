import { useCallback, useEffect, useRef, useState } from 'react'
import { aErrorApi, type ErrorApi } from '../api/cliente.ts'

interface Resultado<T> { clave: string; datos?: T; error?: ErrorApi }

/** Consulta con cancelación: al cambiar `clave` se aborta la anterior y su respuesta tardía se descarta. */
export function useConsulta<T>(clave: string, consultar: (senal: AbortSignal) => Promise<T>) {
  const [resultado, setResultado] = useState<Resultado<T> | null>(null)
  const [vez, setVez] = useState(0)
  const funcion = useRef(consultar)
  useEffect(() => { funcion.current = consultar })

  useEffect(() => {
    const control = new AbortController()
    funcion.current(control.signal).then(
      (datos) => { if (!control.signal.aborted) setResultado({ clave, datos }) },
      (e: unknown) => {
        if (control.signal.aborted) return
        // Si ya había datos de esta misma consulta se conservan, junto con el error.
        setResultado((previo) => ({ clave, datos: previo?.clave === clave ? previo.datos : undefined, error: aErrorApi(e) }))
      },
    )
    return () => control.abort()
  }, [clave, vez])

  const vigente = resultado?.clave === clave ? resultado : null
  /** Vuelve a consultar sin quitar lo que se ve. */
  const recargar = useCallback(() => setVez((v) => v + 1), [])
  /** Vuelve a consultar y muestra "cargando". */
  const reintentar = useCallback(() => { setResultado(null); setVez((v) => v + 1) }, [])
  return { datos: vigente?.datos, error: vigente?.error, recargar, reintentar }
}
