export const sinTildes = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Busca cada palabra en cualquiera de los textos, sin distinguir tildes ni mayúsculas. */
export function coincide(busqueda: string, ...textos: string[]) {
  const donde = sinTildes(textos.join(' '))
  return sinTildes(busqueda).split(/\s+/).every((palabra) => donde.includes(palabra))
}

const NUMEROS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez']
/** "tres solicitudes", "una solicitud", "12 equipos" */
export function cantidad(n: number, singular: string, plural: string, femenino = false) {
  const numero = n === 1 && femenino ? 'una' : (NUMEROS[n] ?? String(n))
  return `${numero} ${n === 1 ? singular : plural}`
}
export const enMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
