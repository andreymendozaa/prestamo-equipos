import { z } from 'zod'
import { ErrorNegocio, type CampoInvalido } from '../dominio/errores.ts'
import { esFechaValida } from '../dominio/fechas.ts'

const MAX_ENTERO = 2_147_483_647

/** Un mensaje si el dato falta y otro si llegó mal. */
const textos = (falta: string, invalido: string) => ({ error: (d: { input?: unknown }) => (d.input === undefined || d.input === null ? falta : invalido) })

const texto = (falta: string) => z.string(textos(falta, 'Debe ser un texto.'))
const fecha = (falta: string) => texto(falta).trim().min(1, falta).refine(esFechaValida, 'Escribe una fecha válida (AAAA-MM-DD).')
// PostgreSQL no guarda el carácter nulo en un texto.
const sinNulos = (t: string) => !t.includes('\0')

const enteroDeUrl = (max: number) =>
  z
    .string('Debe ser un número entero.')
    .regex(/^\d{1,16}$/, 'Debe ser un número entero mayor que cero.')
    .transform(Number)
    .pipe(z.number().min(1, 'Debe ser mayor que cero.').max(max, 'El número es demasiado grande.'))

export const parametroId = z.strictObject({ id: enteroDeUrl(MAX_ENTERO) })
export const sinCuerpo = z.strictObject({})

export const credenciales = z.strictObject({
  correo: texto('Escribe tu correo.').trim().min(1, 'Escribe tu correo.').max(254, 'El correo es demasiado largo.').pipe(z.email('Escribe un correo válido.')),
  // La clave no se recorta: un espacio puede ser parte de ella.
  clave: texto('Escribe tu contraseña.').min(1, 'Escribe tu contraseña.').max(128, 'La contraseña es demasiado larga.'),
})

export const filtroCatalogo = z.strictObject({
  categoriaId: enteroDeUrl(Number.MAX_SAFE_INTEGER).optional(),
  disponible: z
    .enum(['true', 'false'], 'Debe ser true o false.')
    .transform((v) => v === 'true')
    .optional(),
})

export const nuevaSolicitud = z.strictObject({
  equipoId: z.number(textos('Elige un equipo.', 'Debe ser un número entero.')).int('Debe ser un número entero.').min(1, 'Debe ser mayor que cero.').max(MAX_ENTERO, 'El número es demasiado grande.'),
  fechaInicio: fecha('Elige la fecha de inicio.'),
  fechaDevolucion: fecha('Elige la fecha de devolución.'),
})

export const filtroPrestamos = z.strictObject({
  estado: z.enum(['PENDIENTE', 'APROBADO', 'RECHAZADO', 'DEVUELTO'], 'El estado no es válido.').optional(),
})

export const rechazo = z.strictObject({
  motivo: texto('Escribe el motivo del rechazo.').trim().min(1, 'Escribe el motivo del rechazo.').max(500, 'El motivo puede tener máximo 500 caracteres.').refine(sinNulos, 'El motivo tiene caracteres no permitidos.'),
})

export const devolucion = z.strictObject({
  estadoEquipo: z.enum(['BUENO', 'CON_DANOS'], textos('Elige cómo llegó el equipo.', 'El estado del equipo no es válido.')),
})

export const datosEquipo = z.strictObject({
  codigo: texto('Escribe el código.')
    .trim()
    .min(1, 'Escribe el código.')
    .min(2, 'El código debe tener al menos 2 caracteres.')
    .max(20, 'El código puede tener máximo 20 caracteres.')
    .regex(/^[A-Za-z0-9-]+$/, 'Usa solo letras sin tilde, números y guiones.')
    .toUpperCase(),
  nombre: texto('Escribe el nombre.').trim().min(1, 'Escribe el nombre.').max(120, 'El nombre puede tener máximo 120 caracteres.').refine(sinNulos, 'El nombre tiene caracteres no permitidos.'),
  categoriaId: z.number(textos('Elige una categoría.', 'Debe ser un número entero.')).int('Debe ser un número entero.').min(1, 'Elige una categoría.').max(MAX_ENTERO, 'La categoría no existe.'),
})

/** Valida o lanza VALIDACION con el primer problema de cada campo. */
export function validar<T extends z.ZodType>(esquema: T, dato: unknown): z.output<T> {
  const resultado = esquema.safeParse(dato ?? {})
  if (resultado.success) return resultado.data
  const campos = new Map<string, CampoInvalido>()
  for (const problema of resultado.error.issues) {
    const claves = problema.code === 'unrecognized_keys' ? problema.keys : [problema.path.join('.') || 'cuerpo']
    const mensaje = problema.code === 'unrecognized_keys' ? 'Este campo no se admite.' : problema.path.length ? problema.message : 'Se esperaba un objeto JSON.'
    for (const campo of claves) if (!campos.has(campo)) campos.set(campo, { campo, mensaje })
  }
  throw new ErrorNegocio('VALIDACION', { campos: [...campos.values()] })
}
