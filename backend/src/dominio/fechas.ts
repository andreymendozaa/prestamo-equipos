// Las fechas son textos AAAA-MM-DD: se comparan con < y > sin convertirlas.
const DIA_MS = 86_400_000

export interface Rango {
  desde: string
  hasta: string
}

export function esFechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false
  const fecha = new Date(`${texto}T00:00:00Z`)
  // Date acepta 30 de febrero y lo corre a marzo: por eso se compara de vuelta.
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === texto
}

export function sumarDias(fecha: string, dias: number): string {
  return new Date(Date.parse(`${fecha}T00:00:00Z`) + dias * DIA_MS).toISOString().slice(0, 10)
}

/** Días que dura un periodo, contando el primero y el último (S-02). */
export function diasDelRango({ desde, hasta }: Rango): number {
  return (Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / DIA_MS + 1
}

/** RN-01: basta compartir un día para cruzarse. */
export function seCruzan(a: Rango, b: Rango): boolean {
  return a.desde <= b.hasta && b.desde <= a.hasta
}
