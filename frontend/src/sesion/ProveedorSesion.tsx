import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { aErrorApi, escucharSesion, guardarCsrf, type ErrorApi } from '../api/cliente.ts'
import { cerrarSesion, consultarSesion, iniciarSesion } from '../api/servicios.ts'
import type { Credenciales, Sesion } from '../api/tipos.ts'
import { Cargando, ErrorCarga } from '../componentes/Estados.tsx'
import { ContextoSesion, type ValorSesion } from './sesion.ts'

type Estado =
  | { fase: 'cargando' }
  | { fase: 'error'; error: ErrorApi }
  | { fase: 'lista'; sesion: Sesion | null; vencida: boolean }

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ fase: 'cargando' })
  const [vez, setVez] = useState(0)

  const aplicar = useCallback((sesion: Sesion | null, vencida = false) => {
    guardarCsrf(sesion?.csrfToken ?? '')
    setEstado({ fase: 'lista', sesion, vencida })
  }, [])

  useEffect(() => {
    const control = new AbortController()
    consultarSesion(control.signal).then(
      (s) => { if (!control.signal.aborted) aplicar(s ?? null) },
      (e: unknown) => {
        if (control.signal.aborted) return
        const error = aErrorApi(e)
        if (error.codigo === 'NO_AUTENTICADO') aplicar(null)
        else setEstado({ fase: 'error', error })
      },
    )
    return () => control.abort()
  }, [vez, aplicar])

  useEffect(() => {
    escucharSesion({
      // Si nadie había entrado, un 401 no cuenta como sesión vencida.
      sesionPerdida: () => {
        guardarCsrf('')
        setEstado((e) => (e.fase === 'lista' && e.sesion ? { fase: 'lista', sesion: null, vencida: true } : e))
      },
      // Otra pestaña abrió otra sesión: se toma la vigente, con su token.
      csrfInvalido: () => { consultarSesion().then((s) => aplicar(s ?? null, !s), () => {}) },
    })
    return () => escucharSesion(null)
  }, [aplicar])

  const valor = useMemo<ValorSesion | null>(() => estado.fase !== 'lista' ? null : {
    sesion: estado.sesion,
    vencida: estado.vencida,
    entrar: async (datos: Credenciales) => aplicar(await iniciarSesion(datos)),
    salir: async () => {
      try { await cerrarSesion() } catch (e) {
        if (aErrorApi(e).codigo !== 'NO_AUTENTICADO') throw e
      }
      aplicar(null)
    },
  }, [estado, aplicar])

  if (estado.fase === 'cargando') return <main className="cuerpo"><Cargando texto="Cargando…" filas={2} /></main>
  if (estado.fase === 'error') {
    return (
      <main className="cuerpo">
        <ErrorCarga titulo="No se pudo abrir la aplicación." error={estado.error}
          alReintentar={() => { setEstado({ fase: 'cargando' }); setVez((v) => v + 1) }} />
      </main>
    )
  }
  return <ContextoSesion value={valor}>{children}</ContextoSesion>
}
