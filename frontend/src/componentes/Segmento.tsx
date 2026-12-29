import './segmento.css'

interface Opcion<T extends string> { valor: T; texto: string }

/** Opciones excluyentes, a la vista. La elegida se marca con `aria-pressed`. */
export function Segmento<T extends string>({ etiqueta, opciones, valor, alElegir }: { etiqueta: string; opciones: Opcion<T>[]; valor: T; alElegir(v: T): void }) {
  return (
    <div className="segmento" role="group" aria-label={etiqueta}>
      {opciones.map((o) => <button key={o.valor} type="button" aria-pressed={o.valor === valor} onClick={() => alElegir(o.valor)}>{o.texto}</button>)}
    </div>
  )
}
