import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { error, solicitud } from './ejemplos.ts'
import { abrir, type Rutas } from './servidor.tsx'

const otro = solicitud({ id: 5, estado: 'APROBADO', estudiante: { id: 3, nombre: 'Estudiante Dos' }, fechaInicio: '2027-01-17', fechaDevolucion: '2027-01-20' })
const iniciar = async (rutas: Rutas = {}, pendiente = solicitud()) => {
  const s = abrir('/solicitudes', 'ENCARGADO', { 'GET /admin/prestamos?estado=PENDIENTE': [200, [pendiente]], 'GET /admin/prestamos?estado=APROBADO': [200, [otro]], ...rutas })
  await userEvent.click(await screen.findByRole('button', { name: /Revisar la solicitud de Estudiante Uno/ }))
  return s
}

describe('HU-004: solicitudes', () => {
  it('CA-14: aprueba, lo confirma y quita la solicitud', async () => {
    const s = await iniciar({ 'POST /admin/prestamos/11/aprobar': [200, solicitud({ estado: 'APROBADO' })] })
    await userEvent.click(screen.getByRole('button', { name: 'Aprobar' }))
    expect(await screen.findByText('Solicitud aprobada.')).toBeVisible()
    expect(await screen.findByText('No hay solicitudes por decidir.')).toBeVisible()
    expect(s.de('POST')).toHaveLength(1)
    expect(s.de('POST')[0]).toMatchObject({ cuerpo: undefined, encabezados: { 'X-CSRF-Token': 'ejemplo-de-token-csrf' } })
  })
  it('CA-15: advierte el cruce y, con 409, muestra el motivo y la solicitud sigue ahí', async () => {
    await iniciar({ 'POST /admin/prestamos/11/aprobar': [409, error('FECHAS_CRUZADAS', 'El equipo ya tiene un préstamo aprobado en esas fechas.')] },
      solicitud({ cruce: { desde: '2027-01-17', hasta: '2027-01-20' } }))
    expect(screen.getByText('Se cruza con un préstamo aprobado del 17 al 20 de enero, de Estudiante Dos.')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Aprobar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('El equipo ya tiene un préstamo aprobado en esas fechas.')
    expect(screen.getByRole('button', { name: 'Aprobar' })).toBeEnabled()
  })
  it('CA-18: si otra persona ya decidió, ofrece actualizar la lista', async () => {
    const s = await iniciar({ 'POST /admin/prestamos/11/aprobar': [409, error('ESTADO_NO_PERMITE', 'Este préstamo ya cambió de estado. Actualiza la lista.')] })
    await userEvent.click(screen.getByRole('button', { name: 'Aprobar' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Actualizar la lista' }))
    await waitFor(() => expect(s.de('GET /admin/prestamos?estado=PENDIENTE')).toHaveLength(2))
  })
  it('CA-48: si el equipo está desactivado no se aprueba, pero se puede rechazar con motivo', async () => {
    const s = await iniciar({
      'POST /admin/prestamos/11/aprobar': [409, error('EQUIPO_DESACTIVADO', 'El equipo está desactivado y no se puede prestar.')],
      'POST /admin/prestamos/11/rechazar': [200, solicitud({ estado: 'RECHAZADO', motivoRechazo: 'Equipo retirado.' })],
    })
    await userEvent.click(screen.getByRole('button', { name: 'Aprobar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('El equipo está desactivado y no se puede prestar.')
    await userEvent.click(screen.getByRole('button', { name: 'Rechazar' }))
    await userEvent.type(await screen.findByLabelText('Motivo'), 'Equipo retirado.')
    await userEvent.click(screen.getByRole('button', { name: 'Rechazar solicitud' }))
    expect(await screen.findByText('Solicitud rechazada.')).toBeVisible()
    expect(s.de('POST').map((l) => l.ruta)).toEqual(['/admin/prestamos/11/aprobar', '/admin/prestamos/11/rechazar'])
  })
  it('CA-16: sin motivo no envía; con motivo rechaza', async () => {
    const s = await iniciar({ 'POST /admin/prestamos/11/rechazar': [200, solicitud({ estado: 'RECHAZADO', motivoRechazo: 'En mantenimiento.' })] })
    await userEvent.click(screen.getByRole('button', { name: 'Rechazar' }))
    const dialogo = within(await screen.findByRole('dialog', { name: 'Rechazar solicitud' }))
    await userEvent.type(dialogo.getByLabelText('Motivo'), '   ')
    await userEvent.click(dialogo.getByRole('button', { name: 'Rechazar solicitud' }))
    expect(dialogo.getByLabelText('Motivo')).toHaveAccessibleDescription('Escribe el motivo del rechazo.')
    expect(s.de('POST')).toHaveLength(0)
    await userEvent.type(dialogo.getByLabelText('Motivo'), 'En mantenimiento.')
    await userEvent.click(dialogo.getByRole('button', { name: 'Rechazar solicitud' }))
    expect(await screen.findByText('Solicitud rechazada.')).toBeVisible()
    expect(s.de('POST')[0]?.cuerpo).toEqual({ motivo: 'En mantenimiento.' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('CA-33: un fallo al rechazar queda en el diálogo y conserva el motivo; Escape lo cierra', async () => {
    await iniciar({ 'POST /admin/prestamos/11/rechazar': 'red' })
    await userEvent.click(screen.getByRole('button', { name: 'Rechazar' }))
    await userEvent.type(await screen.findByLabelText('Motivo'), 'En mantenimiento.')
    await userEvent.click(screen.getByRole('button', { name: 'Rechazar solicitud' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('No hay conexión con el servidor.')
    expect(screen.getByLabelText('Motivo')).toHaveValue('En mantenimiento.')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Rechazar' })).toHaveFocus())
  })
  it('abre la solicitud que pide el tablero y avisa si ya fue decidida', async () => {
    const rutas: Rutas = { 'GET /admin/prestamos?estado=PENDIENTE': [200, [solicitud()]], 'GET /admin/prestamos?estado=APROBADO': [200, []] }
    abrir('/solicitudes?solicitud=11', 'ENCARGADO', rutas)
    expect(await screen.findByRole('button', { name: 'Aprobar' })).toBeVisible()
    expect(screen.getByRole('button', { name: /Cerrar la solicitud de Estudiante Uno/ })).toHaveFocus()
    cleanup()
    abrir('/solicitudes?solicitud=99', 'ENCARGADO', rutas)
    expect(await screen.findByText('La solicitud que buscas ya fue decidida.')).toBeVisible()
  })
  it('CA-33: error de carga con reintento', async () => {
    let vez = 0
    abrir('/solicitudes', 'ENCARGADO', { 'GET /admin/prestamos': () => (vez++ < 2 ? 'red' : [200, []]) })
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('No hay solicitudes por decidir.')).toBeVisible()
  })
})
