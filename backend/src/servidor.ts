import { crearApp } from './app.ts'
import { codificarClave } from './casos/claves.ts'
import { leerConfig } from './config.ts'
import { crearPool } from './datos/base.ts'
import { migrar } from './datos/migrador.ts'
import { sembrar } from './datos/semilla.ts'
import { crearReloj } from './reloj.ts'

const config = leerConfig()
const pool = crearPool(config.base)
const aplicadas = await migrar(pool)
if (aplicadas.length) console.log(`Migraciones aplicadas: ${aplicadas.join(', ')}`)

const reloj = crearReloj(config.zonaHoraria)
if (await sembrar(pool, { claveDemo: config.claveDemo, hoy: reloj.hoy(), codificar: codificarClave })) console.log('Datos de ejemplo cargados')

const app = await crearApp({ config, pool, reloj })
await app.listen({ port: config.puerto, host: '0.0.0.0' })
console.log(`Aplicación lista en el puerto ${config.puerto}`)

for (const senal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(senal, async () => {
    await app.close()
    await pool.end()
    process.exit(0)
  })
}
