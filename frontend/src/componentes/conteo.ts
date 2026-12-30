import { createContext, useContext, useEffect } from 'react'
import { listarPrestamos } from '../api/servicios.ts'

export const ContextoConteo = createContext<{ conocido: boolean; fijar(n: number): void }>({ conocido: false, fijar: () => {} })

/** Muestra en el menú cuántas solicitudes hay por atender, con el dato que la pantalla ya consultó. */
export function useConteo(n: number | undefined) {
  const { fijar } = useContext(ContextoConteo)
  useEffect(() => { if (n !== undefined) fijar(n) }, [n, fijar])
}

/** Para la pantalla que no recibe las solicitudes: las consulta solo si ninguna otra lo hizo antes. */
export function useConteoDeRespaldo() {
  const { conocido, fijar } = useContext(ContextoConteo)
  useEffect(() => {
    if (conocido) return
    const control = new AbortController()
    // Es un dato de apoyo del menú: si falla, no se muestra el número.
    listarPrestamos('PENDIENTE', control.signal).then((l) => { if (!control.signal.aborted) fijar(l.length) }, () => {})
    return () => control.abort()
  }, [conocido, fijar])
}
