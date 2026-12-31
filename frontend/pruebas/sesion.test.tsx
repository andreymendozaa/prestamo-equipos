import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { equipos, error, noAutenticado, pendienteAdmin, sesion, tablero } from './ejemplos.ts'
import { abrir } from './servidor.tsx'

const menu = () => within(screen.getByRole('navigation', { name: 'Menú principal' })).getAllByRole('link').map((a) => a.textContent)
async function llenar() {
  await userEvent.type(await screen.findByLabelText('Correo'), 'estudiante1@example.com')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'clave-de-ejemplo')
  await userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
}

describe('HU-001: sesión y perfiles', () => {
  it('CA-01: entra a la pantalla inicial de su perfil y no guarda el token en el navegador', async () => {
    const s = abrir('/', null, { 'POST /sesion': [200, sesion('ESTUDIANTE')], 'GET /equipos': [200, equipos] })
    await llenar()
    expect(await screen.findByRole('heading', { level: 1, name: /Elige un equipo/ })).toBeVisible()
    expect(s.de('POST /sesion')[0]).toMatchObject({ cuerpo: { correo: 'estudiante1@example.com', clave: 'clave-de-ejemplo' }, opciones: { credentials: 'same-origin' } })
    expect(localStorage.length + sessionStorage.length).toBe(0)
  })
  it('CA-02: muestra el mensaje genérico y conserva el correo', async () => {
    abrir('/ingreso', null, { 'POST /sesion': [401, error('CREDENCIALES_INVALIDAS', 'El correo o la contraseña no son correctos.')] })
    await llenar()
    expect(await screen.findByRole('alert')).toHaveTextContent('El correo o la contraseña no son correctos.')
    expect(screen.getByLabelText('Correo')).toHaveValue('estudiante1@example.com')
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeEnabled()
  })
  it('CA-61: el error por campo del servidor queda junto al campo y lo enfoca', async () => {
    abrir('/ingreso', null, { 'POST /sesion': [400, error('VALIDACION', 'Revisa los datos marcados.', [{ campo: 'correo', mensaje: 'Escribe un correo válido.' }])] })
    await llenar()
    await waitFor(() => expect(screen.getByLabelText('Correo')).toHaveAccessibleDescription('Escribe un correo válido.'))
    expect(screen.getByLabelText('Correo')).toHaveFocus()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
  it('CA-35: los campos vacíos se marcan junto al campo y no se envía nada', async () => {
    const s = abrir('/ingreso', null)
    await userEvent.click(await screen.findByRole('button', { name: 'Iniciar sesión' }))
    expect(screen.getByLabelText('Correo')).toHaveAccessibleDescription('Escribe tu correo.')
    expect(screen.getByLabelText('Correo')).toHaveFocus()
    expect(s.de('POST')).toHaveLength(0)
  })
  it('CA-04: cada perfil ve solo sus opciones', async () => {
    abrir('/catalogo', 'ESTUDIANTE', { 'GET /equipos': [200, []] })
    await screen.findByRole('navigation', { name: 'Menú principal' })
    expect(menu()).toEqual(['Catálogo', 'Mis préstamos'])
  })
  it('CA-04: menú del encargado', async () => {
    const s = abrir('/', 'ENCARGADO', { 'GET /admin/tablero': [200, tablero()], 'GET /admin/prestamos': [200, [pendienteAdmin]] })
    expect(await screen.findByRole('heading', { level: 1, name: 'Martes 12 de enero' })).toBeVisible()
    await waitFor(() => expect(menu()).toEqual(['Tablero', 'Solicitudes 1 pendiente', 'Préstamos', 'Equipos']))
    expect(s.de('GET /admin')).toHaveLength(2)
  })
  it('CA-34: una ruta ajena muestra "sin permiso" con enlace al inicio y no consulta datos', async () => {
    const s = abrir('/solicitudes', 'ESTUDIANTE')
    expect(await screen.findByRole('heading', { name: 'Esta página es de otro perfil' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ir a mi inicio' })).toHaveAttribute('href', '/catalogo')
    expect(s.de('GET /admin')).toHaveLength(0)
  })
  it('una ruta inexistente muestra "no encontrada"', async () => {
    abrir('/otra', 'ENCARGADO')
    expect(await screen.findByRole('heading', { name: 'No encontramos esta página' })).toBeVisible()
    expect(document.title).toBe('Página no encontrada | Préstamo de equipos')
  })
  it('CA-34: con la sesión vencida vuelve al inicio de sesión y lo explica', async () => {
    abrir('/catalogo', 'ESTUDIANTE', { 'GET /equipos': [401, noAutenticado] })
    expect(await screen.findByText(/Tu sesión terminó/)).toBeVisible()
    expect(screen.getByLabelText('Correo')).toBeVisible()
  })
  it('sale enviando el token CSRF', async () => {
    const s = abrir('/catalogo', 'ESTUDIANTE', { 'GET /equipos': [200, []], 'DELETE /sesion': [204] })
    await userEvent.click(await screen.findByRole('button', { name: 'Salir' }))
    expect(await screen.findByLabelText('Contraseña')).toBeVisible()
    expect(s.de('DELETE /sesion')[0]?.encabezados['X-CSRF-Token']).toBe('ejemplo-de-token-csrf')
  })
  it('CA-33: si no se puede consultar la sesión, permite reintentar', async () => {
    let vez = 0
    abrir('/catalogo', null, { 'GET /sesion': () => (vez++ ? [200, sesion('ESTUDIANTE')] : 'red'), 'GET /equipos': [200, equipos] })
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    await waitFor(() => expect(screen.getByText('Cámara de prueba A')).toBeVisible())
  })
})
