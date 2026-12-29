import type { Fecha, RangoFechas } from '../api/tipos.ts'

/** Las fechas de préstamo son texto AAAA-MM-DD. Todo cálculo usa UTC para que la zona del navegador no las mueva. */
const MS_DIA = 86_400_000
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
export const LETRAS_DIA = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
export const DIAS_VENTANA = 14

const partes = (f: Fecha) => {
  const [a = 0, m = 0, d = 0] = f.split('-').map(Number)
  return { a, m, d }
}
const aNumero = (f: Fecha) => {
  const { a, m, d } = partes(f)
  return Date.UTC(a, m - 1, d) / MS_DIA
}
const aFecha = (n: number): Fecha => new Date(n * MS_DIA).toISOString().slice(0, 10)

export const sumarDias = (f: Fecha, dias: number): Fecha => aFecha(aNumero(f) + dias)
/** Días de `desde` a `hasta`; negativo si `hasta` es anterior. */
export const diferencia = (desde: Fecha, hasta: Fecha) => aNumero(hasta) - aNumero(desde)
/** 0 es lunes y 6 es domingo. El día 0 de la época fue jueves. */
export const diaSemana = (f: Fecha) => (((aNumero(f) + 3) % 7) + 7) % 7
export const lunesDe = (f: Fecha): Fecha => sumarDias(f, -diaSemana(f))
export const numeroDia = (f: Fecha) => partes(f).d
export const diasDesde = (f: Fecha, cantidad = DIAS_VENTANA): Fecha[] => Array.from({ length: cantidad }, (_, i) => sumarDias(f, i))

export const seCruzan = (a: RangoFechas, b: RangoFechas) => a.desde <= b.hasta && b.desde <= a.hasta
export const incluye = (r: RangoFechas, f: Fecha) => r.desde <= f && f <= r.hasta

/** "18 de octubre" */
export const diaMes = (f: Fecha) => `${partes(f).d} de ${MESES[partes(f).m - 1]}`
/** "domingo 18 de octubre" */
export const diaCompleto = (f: Fecha) => `${DIAS[diaSemana(f)]} ${diaMes(f)}`

/** A menos de 6 meses de hoy, el año se sobreentiende. */
const DIAS_SIN_ANIO = 183
const esCercana = (f: Fecha, hoy: Fecha) => Math.abs(diferencia(hoy, f)) < DIAS_SIN_ANIO

/** "19 al 23 de octubre", "30 de diciembre al 2 de enero" o "19 de octubre". Lejos de `hoy` agrega el año. */
export function rango({ desde, hasta }: RangoFechas, hoy: Fecha): string {
  const [x, y] = [partes(desde), partes(hasta)]
  const conAnio = !esCercana(desde, hoy) || !esCercana(hasta, hoy)
  if (conAnio && x.a !== y.a) return `${diaMes(desde)} de ${x.a} al ${diaMes(hasta)} de ${y.a}`
  const texto = desde === hasta ? diaMes(desde) : `${x.m === y.m ? x.d : diaMes(desde)} al ${diaMes(hasta)}`
  return conAnio ? `${texto} de ${y.a}` : texto
}
/** "del 19 al 23 de octubre" */
export const delAl = (r: RangoFechas, hoy: Fecha) => `del ${rango(r, hoy)}`

export const contarDias = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`

/** Día, en la zona del centro de medios, de una marca de tiempo UTC. */
export const diaDeMarca = (marca: string): Fecha =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(marca))
