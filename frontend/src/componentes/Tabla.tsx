import { useState, type ReactNode } from 'react'
import { Boton } from './Boton.tsx'
import './tabla.css'

export interface Columna<T> {
  titulo: string
  celda(fila: T): ReactNode
  /** En celular: `titular` va arriba sin etiqueta; `accion`, abajo a todo el ancho. */
  tipo?: 'titular' | 'accion'
}
const POR_TANDA = 50

/** Tabla en computador y tarjetas en celular. Los `role` explícitos conservan la tabla aunque el CSS cambie `display`. */
export function Tabla<T extends { id: number }>({ nombre, columnas, filas }: { nombre: string; columnas: Columna<T>[]; filas: T[] }) {
  const [visibles, setVisibles] = useState(POR_TANDA)
  return (
    <>
      <table className="tabla" role="table" aria-label={nombre}>
        <thead role="rowgroup"><tr role="row">{columnas.map((c) => <th key={c.titulo} role="columnheader" scope="col">{c.tipo === 'accion' ? <span className="oculto">{c.titulo}</span> : c.titulo}</th>)}</tr></thead>
        <tbody role="rowgroup">
          {filas.slice(0, visibles).map((f) => (
            <tr key={f.id} role="row">{columnas.map((c) => <td key={c.titulo} role="cell" className={c.tipo} data-etiqueta={c.titulo}>{c.celda(f)}</td>)}</tr>
          ))}
        </tbody>
      </table>
      {filas.length > visibles && <div><Boton onClick={() => setVisibles((v) => v + POR_TANDA)}>Mostrar más</Boton></div>}
    </>
  )
}
