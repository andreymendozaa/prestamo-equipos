import { useRef, useState } from 'react'
import { aErrorApi, type ErrorApi } from '../api/cliente.ts'

/** Envío único: ignora un segundo intento mientras el primero sigue en curso y guarda el error. */
export function useEnvio() {
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<ErrorApi | null>(null)
  const enCurso = useRef(false)

  const enviar = async <T,>(accion: () => Promise<T>, alLograr: (r: T) => void) => {
    if (enCurso.current) return
    enCurso.current = true
    setEnviando(true)
    setError(null)
    try {
      alLograr(await accion())
    } catch (e) {
      setError(aErrorApi(e))
    } finally {
      enCurso.current = false
      setEnviando(false)
    }
  }
  return { enviando, error, enviar, limpiarError: () => setError(null) }
}
