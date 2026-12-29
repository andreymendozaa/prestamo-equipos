import { useEffect, useState } from 'react'

/** Pantalla de la fase base: comprueba que la interfaz habla con la API. */
export function App() {
  const [estado, setEstado] = useState('Consultando…')
  useEffect(() => {
    fetch('/api/salud')
      .then((r) => r.json())
      .then((d: { estado: string }) => setEstado(d.estado === 'ok' ? 'API y base de datos en servicio' : 'La base de datos no responde'))
      .catch(() => setEstado('La API no responde'))
  }, [])
  return (
    <main style={{ padding: 'var(--e-8)' }}>
      <h1>Préstamo de equipos</h1>
      <p role="status">{estado}</p>
    </main>
  )
}
