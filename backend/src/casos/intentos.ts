import { ErrorNegocio } from '../dominio/errores.ts'

const VENTANA_MS = 15 * 60_000
const MAX_FALLOS = 5
const MAX_LLAVES = 10_000

/**
 * Límite de inicios de sesión fallidos, en memoria.
 * Cada intento se cuenta como fallo antes de verificar la clave y se descuenta si acierta:
 * así, muchos intentos simultáneos no pasan todos antes de que se registre el primero.
 */
export function crearLimiteIntentos(maxLlaves = MAX_LLAVES) {
  const intentos = new Map<string, number[]>()

  function hacerEspacio(ahora: number) {
    for (const [llave, marcas] of intentos) if ((marcas.at(-1) ?? 0) <= ahora - VENTANA_MS) intentos.delete(llave)
    // Map conserva el orden de llegada: si sigue lleno, sale la llave más antigua.
    while (intentos.size >= maxLlaves) intentos.delete(intentos.keys().next().value!)
  }

  return {
    reservar(llave: string, ahora: number): void {
      const vigentes = (intentos.get(llave) ?? []).filter((t) => t > ahora - VENTANA_MS)
      if (vigentes.length >= MAX_FALLOS) {
        const espera = Math.max(1, Math.ceil((vigentes[0]! + VENTANA_MS - ahora) / 1000))
        throw new ErrorNegocio('DEMASIADOS_INTENTOS', { esperaSegundos: espera })
      }
      if (!intentos.has(llave) && intentos.size >= maxLlaves) hacerEspacio(ahora)
      intentos.set(llave, [...vigentes, ahora])
    },
    /** El intento no llegó a comprobarse (por ejemplo, se cayó la base): no cuenta. */
    descontar(llave: string, marca: number): void {
      const marcas = intentos.get(llave)
      const posicion = marcas?.indexOf(marca) ?? -1
      if (marcas && posicion >= 0) marcas.splice(posicion, 1)
      if (marcas?.length === 0) intentos.delete(llave)
    },
    olvidar(llave: string): void {
      intentos.delete(llave)
    },
    get cantidad() {
      return intentos.size
    },
  }
}
