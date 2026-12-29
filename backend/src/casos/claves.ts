import { hash, verify } from '@node-rs/argon2'

// Argon2id es el algoritmo por defecto de la librería.
const COSTO = { memoryCost: 19_456, timeCost: 2, parallelism: 1 }

export const codificarClave = (clave: string): Promise<string> => hash(clave, COSTO)
export const verificarClave = (hashGuardado: string, clave: string): Promise<boolean> => verify(hashGuardado, clave)
