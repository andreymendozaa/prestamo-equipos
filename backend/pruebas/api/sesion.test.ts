import { describe, expect, it } from 'vitest'
import { CLAVE, HOY, montar } from './apoyo.ts'

const lineas: string[] = []
const e = montar({}, { write: (l) => void lineas.push(l) })
const MINUTO = 60_000

describe('HU-001: inicio de sesión', () => {
  it('CA-01: con datos correctos crea la sesión y la cookie protegida', async () => {
    const p = await e.persona('ESTUDIANTE', false)
    const r = await e.entrar(` ${p.correo.toUpperCase()} `, CLAVE)
    expect(r.statusCode).toBe(200)
    expect(r.json()).toEqual({
      usuario: { id: p.id, nombre: expect.any(String), rol: 'ESTUDIANTE' },
      csrfToken: expect.any(String),
      expiraEn: '2027-01-12T23:00:00.000Z',
      reglas: { hoy: HOY, maxDiasPrestamo: 7, maxPrestamosActivos: e.config.limitePrestamosActivos },
    })
    const cookie = r.cookies[0]!
    expect(cookie).toMatchObject({ name: 'sesion', httpOnly: true, sameSite: 'Strict', path: '/', maxAge: 28_800 })
    expect(Buffer.from(cookie.value, 'base64url')).toHaveLength(32)
    // En la base solo queda el resumen del token.
    const { rows } = await e.pool.query('SELECT token_hash FROM sesiones')
    expect(rows).toHaveLength(1)
    expect(rows[0].token_hash).toMatch(/^[0-9a-f]{64}$/)

    const consulta = await e.app.inject({ url: '/api/sesion', cookies: { sesion: cookie.value } })
    expect(consulta.json()).toEqual(r.json())
  })

  it('CA-02: correo inexistente, clave incorrecta y cuenta inactiva responden igual', async () => {
    const p = await e.persona('ESTUDIANTE', false)
    const inactiva = await e.persona('ESTUDIANTE', false)
    await e.pool.query('UPDATE usuarios SET activo = false WHERE id = $1', [inactiva.id])
    const respuestas = [await e.entrar('nadie@example.com', CLAVE), await e.entrar(p.correo, 'otra-clave'), await e.entrar(inactiva.correo, CLAVE)]
    for (const r of respuestas) {
      expect(r.statusCode).toBe(401)
      expect(r.cookies).toEqual([])
      expect({ ...r.json(), idRastreo: '' }).toEqual({ codigo: 'CREDENCIALES_INVALIDAS', mensaje: 'El correo o la contraseña no son correctos.', campos: [], idRastreo: '' })
    }
  })

  it('CA-05: la clave se guarda con Argon2id y ninguna respuesta la incluye', async () => {
    const p = await e.persona('ESTUDIANTE', false)
    const { rows } = await e.pool.query('SELECT hash_clave FROM usuarios WHERE id = $1', [p.id])
    expect(rows[0].hash_clave).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/)
    const r = await e.entrar(p.correo, CLAVE)
    expect(r.body).not.toContain('argon2')
    expect(r.body).not.toContain(CLAVE)
  })

  it('datos inválidos: 400 con el campo', async () => {
    const r = await e.app.inject({ method: 'POST', url: '/api/sesion', payload: { correo: 'no-es-correo', rol: 'ENCARGADO' } })
    expect(r.statusCode).toBe(400)
    expect(r.json().campos.map((c: { campo: string }) => c.campo).sort()).toEqual(['clave', 'correo', 'rol'])
  })

  it('una sesión vencida deja de servir a las 8 horas', async () => {
    const p = await e.persona('ESTUDIANTE')
    e.avanzar(8 * 60 * MINUTO - 1)
    expect((await e.pedir('GET', '/sesion', p)).statusCode).toBe(200)
    e.avanzar(1)
    const r = await e.pedir('GET', '/sesion', p)
    expect(r.statusCode).toBe(401)
    expect(r.json().codigo).toBe('NO_AUTENTICADO')
  })

  it('GET /sesion: 204 sin cookie y 401 con una cookie inventada', async () => {
    const sinCookie = await e.pedir('GET', '/sesion')
    expect([sinCookie.statusCode, sinCookie.body]).toEqual([204, ''])
    const inventada = await e.app.inject({ url: '/api/sesion', cookies: { sesion: 'inventada' } })
    expect([inventada.statusCode, inventada.json().codigo]).toEqual([401, 'NO_AUTENTICADO'])
  })

  it('una sesión cerrada deja de servir y borra la cookie', async () => {
    const p = await e.persona('ESTUDIANTE')
    const r = await e.pedir('DELETE', '/sesion', p)
    expect(r.statusCode).toBe(204)
    expect(r.cookies[0]).toMatchObject({ name: 'sesion', value: '' })
    expect((await e.pedir('GET', '/sesion', p)).statusCode).toBe(401)
  })

  it('al desactivar la cuenta, su sesión abierta deja de servir', async () => {
    const p = await e.persona('ESTUDIANTE')
    await e.pool.query('UPDATE usuarios SET activo = false WHERE id = $1', [p.id])
    expect((await e.pedir('GET', '/sesion', p)).statusCode).toBe(401)
  })
})

describe('límite de intentos', () => {
  it('tras 5 fallos responde 429, incluso con la clave correcta, y se libera a los 15 minutos', async () => {
    const p = await e.persona('ESTUDIANTE', false)
    const otra = await e.persona('ESTUDIANTE', false)
    for (let i = 0; i < 5; i++) expect((await e.entrar(p.correo, 'mala')).statusCode).toBe(401)
    e.avanzar(5 * MINUTO)
    const r = await e.entrar(p.correo, CLAVE)
    expect(r.statusCode).toBe(429)
    expect(r.json().codigo).toBe('DEMASIADOS_INTENTOS')
    expect(r.headers['retry-after']).toBe('600')
    expect((await e.entrar(otra.correo, CLAVE)).statusCode).toBe(200)
    e.avanzar(10 * MINUTO)
    expect((await e.entrar(p.correo, CLAVE)).statusCode).toBe(200)
  })

  it('20 intentos simultáneos: solo 5 llegan a comprobar la clave', async () => {
    const p = await e.persona('ESTUDIANTE', false)
    const codigos = (await Promise.all(Array.from({ length: 20 }, () => e.entrar(p.correo, 'mala')))).map((r) => r.statusCode)
    expect(codigos.filter((c) => c === 401)).toHaveLength(5)
    expect(codigos.filter((c) => c === 429)).toHaveLength(15)
  })
})

it('los registros no llevan correos, claves, cookies ni parámetros de consulta', async () => {
  const p = await e.persona('ESTUDIANTE')
  lineas.length = 0
  await e.entrar(p.correo, CLAVE)
  await e.pedir('GET', '/equipos?disponible=true', p)
  const texto = lineas.join('')
  expect(texto).toContain('"ruta":"/api/equipos"')
  for (const secreto of [p.correo, CLAVE, p.encabezados.cookie, p.encabezados['x-csrf-token'], 'disponible']) expect(texto).not.toContain(secreto)
})
