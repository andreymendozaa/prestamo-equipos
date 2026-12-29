import type { Config } from '../config.ts'
import type { Pool } from '../datos/base.ts'
import type { Reloj } from '../reloj.ts'

/** Lo que necesita cualquier operación. Lo arma servidor.ts o la prueba. */
export interface Contexto {
  config: Config
  reloj: Reloj
  pool: Pool
}
