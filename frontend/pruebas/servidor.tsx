import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { vi } from 'vitest'
import { App } from '../src/App.tsx'
import { categorias, noAutenticado, sesion } from './ejemplos.ts'
import type { Rol } from '../src/api/tipos.ts'

export interface Llamada { metodo: string; ruta: string; cuerpo: unknown; encabezados: Record<string, string>; opciones: RequestInit }
type Respuesta = [estado: number, cuerpo?: unknown] | 'red' | Promise<[number, unknown?]>
/** Clave "METODO /ruta". Una función recibe la llamada; un valor se repite siempre. */
export type Rutas = Record<string, Respuesta | ((l: Llamada) => Respuesta)>

export function simular(rutas: Rutas) {
  const llamadas: Llamada[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, opciones: RequestInit = {}) => {
    const l: Llamada = {
      metodo: opciones.method ?? 'GET', ruta: url.replace('/api', ''), opciones,
      cuerpo: opciones.body ? JSON.parse(String(opciones.body)) : undefined, encabezados: opciones.headers as Record<string, string>,
    }
    llamadas.push(l)
    const r = rutas[`${l.metodo} ${l.ruta}`] ?? rutas[`${l.metodo} ${l.ruta.split('?')[0]}`]
    if (!r) throw new Error(`Llamada sin simular: ${l.metodo} ${l.ruta}`)
    const valor = await (typeof r === 'function' ? r(l) : r)
    if (valor === 'red') throw new TypeError('Failed to fetch')
    const [estado, cuerpo] = valor
    return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado })
  }))
  return { llamadas, de: (clave: string) => llamadas.filter((l) => `${l.metodo} ${l.ruta}`.startsWith(clave)) }
}

export function abrir(ruta: string, rol: Rol | null, rutas: Rutas = {}) {
  const servidor = simular({ 'GET /sesion': rol ? [200, sesion(rol)] : [401, noAutenticado], 'GET /categorias': [200, categorias], 'GET /prestamos': [200, []], ...rutas })
  render(<MemoryRouter initialEntries={[ruta]}><App /></MemoryRouter>)
  return servidor
}
