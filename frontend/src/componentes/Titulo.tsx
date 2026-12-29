import { useEffect } from 'react'

/** Título de la pestaña. Un <title> de React se sumaría al de index.html y el navegador usaría el primero. */
export function Titulo({ children }: { children: string }) {
  useEffect(() => { document.title = `${children} | Préstamo de equipos` }, [children])
  return null
}
