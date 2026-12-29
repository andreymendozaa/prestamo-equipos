import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { activoAdmin, error, futuroAdmin, pendienteAdmin, tablero, vencidoAdmin } from './ejemplos.ts'
import { abrir, type Rutas } from './servidor.tsx'

const iniciar = async (rutas: Rutas = {}) => {
  const s = abrir('/tablero', 'ENCARGADO', { 'GET /admin/tablero': [200, tablero()], 'GET /admin/prestamos?estado=PENDIENTE': [200, [pendienteAdmin]], ...rutas })
  await screen.findByRole('heading', { level: 1, name: 'Martes 12 de enero' })
  return s
}
const pistas = () => within(screen.getByRole('region', { name: 'Línea de tiempo' })).getAllByRole('listitem').map((l) => l.textContent)

describe('HU-007: tablero', () => {
  it('CA-25 y CA-26: cantidades, lista con lo vencido arriba y texto equivalente', async () => {
    await iniciar()
    expect(screen.getByText('Un equipo no ha vuelto a tiempo y una solicitud espera respuesta.')).toBeVisible()
    expect(screen.getByRole('button', { name: '1 vencido' })).toBeVisible()
    expect(screen.getByRole('button', { name: '3 préstamos activos' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '1 equipo disponible' })).toBeVisible()
    expect(pistas()).toHaveLength(3)
    expect(pistas()[0]).toContain('Estudiante Dos, 4 días de atraso')
    expect(screen.getByRole('img', { name: 'Estudiante Uno del 11 al 14 de enero. Solicitud pendiente de Estudiante Tres del 13 al 15 de enero, se cruza con un préstamo aprobado.' })).toBeVisible()
    expect(screen.getByText('Se cruza con un préstamo aprobado del 11 al 14 de enero.')).toBeVisible()
    expect(screen.getByRole('link', { name: /Revisar la solicitud de Estudiante Tres/ })).toHaveAttribute('href', '/solicitudes?solicitud=20')
  })
  it('las cifras filtran la línea de tiempo y los disponibles se pueden listar', async () => {
    await iniciar()
    await userEvent.click(screen.getByRole('button', { name: '1 vencido' }))
    expect(pistas()).toHaveLength(1)
    await userEvent.click(screen.getByRole('button', { name: '1 equipo disponible' }))
    expect(pistas()[0]).toContain('Cámara de prueba A')
    const disponibles = within(screen.getByRole('region', { name: 'Disponibles hoy' }))
    await userEvent.click(disponibles.getByText('Cámaras'))
    expect(disponibles.getByText('Cámara de prueba A, CAM-01')).toBeVisible()
  })
  it('avisa junto al préstamo cuando el equipo no se puede entregar', async () => {
    await iniciar({ 'GET /admin/tablero': [200, tablero({ activos: [activoAdmin, { ...futuroAdmin, impedimento: 'EQUIPO_CON_DANOS' }] })] })
    const [normal, conAviso] = pistas()
    expect(conAviso).toContain('Estudiante Tres, desde el 19 de eneroEl equipo volvió con daños')
    expect(normal).not.toContain('volvió con daños')
  })
  it('sin datos muestra los vacíos y no ofrece devolver', async () => {
    await iniciar({ 'GET /admin/tablero': [200, tablero({ activos: [], vencidos: [], disponibles: [] })], 'GET /admin/prestamos?estado=PENDIENTE': [200, []] })
    expect(screen.getByText('No hay préstamos activos.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Registrar devolución' })).toBeNull()
  })
  it('CA-33: error con reintento', async () => {
    let vez = 0
    abrir('/tablero', 'ENCARGADO', { 'GET /admin/tablero': () => (vez++ ? [200, tablero()] : 'red'), 'GET /admin/prestamos': [200, []] })
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Martes 12 de enero')).toBeVisible()
  })
  it('CA-19 y CA-27: devuelve lo vencido y el tablero se vuelve a consultar', async () => {
    let devuelto = false
    const s = await iniciar({
      'GET /admin/tablero': () => [200, devuelto ? tablero({ activos: [activoAdmin, futuroAdmin], vencidos: [] }) : tablero()],
      'POST /admin/prestamos/9/devolver': () => { devuelto = true; return [200, { ...vencidoAdmin, estado: 'DEVUELTO', vencido: false, estadoEquipo: 'BUENO', devueltoEn: '2027-01-12T16:30:00Z' }] },
    })
    await userEvent.click(screen.getByRole('button', { name: /Registrar devolución de Trípode/ }))
    await userEvent.click(screen.getByRole('radio', { name: 'Bueno' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Registrar devolución' }))
    expect(await screen.findByText('Devolución registrada.')).toBeVisible()
    expect(await screen.findByRole('button', { name: '0 vencidos' })).toBeVisible()
    expect(s.de('POST')[0]?.cuerpo).toEqual({ estadoEquipo: 'BUENO' })
    await waitFor(() => expect(screen.getByText('Devolución registrada.').closest('.aviso')).toHaveFocus())
  })
  it('la acción principal pide elegir el préstamo', async () => {
    const s = await iniciar()
    await userEvent.click(screen.getByRole('button', { name: 'Registrar devolución' }))
    const d = within(screen.getByRole('dialog'))
    await userEvent.click(d.getByRole('button', { name: 'Registrar devolución' }))
    expect(d.getByLabelText('Préstamo')).toHaveAccessibleDescription('Elige el préstamo que vas a devolver.')
    expect(d.getByLabelText('Préstamo')).toHaveFocus()
    expect(s.de('POST')).toHaveLength(0)
  })
})

describe('HU-005: préstamos y devoluciones', () => {
  const lista = [activoAdmin, futuroAdmin, vencidoAdmin, pendienteAdmin,
    { ...activoAdmin, id: 30, estado: 'DEVUELTO', devueltoEn: '2027-01-12T16:30:00Z', estadoEquipo: 'CON_DANOS' }, { ...activoAdmin, id: 31, estado: 'RECHAZADO', motivoRechazo: 'En mantenimiento.' }]
  const prestamos = async (rutas: Rutas = {}) => {
    const s = abrir('/prestamos', 'ENCARGADO', { 'GET /admin/prestamos': [200, lista], ...rutas })
    await screen.findByRole('table')
    return s
  }
  const filas = () => screen.getAllByRole('row').slice(1).map((f) => f.textContent)

  it('filtra por situación y busca por persona, equipo o código sin tildes', async () => {
    const s = await prestamos()
    expect(filas()).toHaveLength(3)
    expect(filas()[0]).toContain('4 días de atraso')
    await userEvent.type(screen.getByLabelText('Buscar'), 'tripode')
    expect(filas()).toHaveLength(1)
    await userEvent.clear(screen.getByLabelText('Buscar'))
    await userEvent.type(screen.getByLabelText('Buscar'), 'cam-01 tres')
    expect(filas()[0]).toContain('Estudiante Tres')
    await userEvent.type(screen.getByLabelText('Buscar'), 'zzz')
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }))
    for (const [vista, texto] of [['Futuros', 'Todavía no empieza'], ['Devueltos', 'llegó con daños'], ['Rechazados', 'Motivo: En mantenimiento.']] as const) {
      await userEvent.click(screen.getByRole('button', { name: vista }))
      expect(filas()).toHaveLength(1)
      expect(filas()[0]).toContain(texto)
    }
    expect(s.de('GET /admin')).toHaveLength(1)
  })
  it('avisa si el equipo no ha vuelto de otro préstamo, sin cambiar el estado', async () => {
    await prestamos({ 'GET /admin/prestamos': [200, [activoAdmin, { ...futuroAdmin, impedimento: 'EQUIPO_SIN_DEVOLVER' }]] })
    expect(filas()[1]).toContain('El equipo no ha vuelto de otro préstamo')
    expect(filas()[1]).toContain('Aprobado')
    expect(screen.getAllByText('El equipo no ha vuelto de otro préstamo')).toHaveLength(1)
  })
  it('CA-20: sin estado del equipo no envía y lo dice; CA-46: explica qué pasa con daños', async () => {
    const s = await prestamos()
    await userEvent.click(screen.getByRole('button', { name: /Registrar devolución de Trípode/ }))
    const d = within(screen.getByRole('dialog'))
    for (const r of d.getAllByRole('radio')) expect(r).not.toBeChecked()
    await userEvent.click(d.getByRole('button', { name: 'Registrar devolución' }))
    expect(d.getByRole('group', { name: 'Estado del equipo' })).toHaveAccessibleDescription('Elige en qué estado llegó el equipo.')
    expect(s.de('POST')).toHaveLength(0)
    await userEvent.click(d.getByRole('radio', { name: 'Con daños' }))
    expect(d.getByText(/nadie podrá solicitarlo hasta que lo habilites/)).toBeVisible()
  })
  it('CA-21: con 409 el motivo queda en el diálogo y se puede actualizar la lista', async () => {
    const s = await prestamos({ 'POST /admin/prestamos/9/devolver': [409, error('ESTADO_NO_PERMITE', 'Este préstamo ya cambió de estado. Actualiza la lista.')] })
    await userEvent.click(screen.getByRole('button', { name: /Registrar devolución de Trípode/ }))
    await userEvent.click(screen.getByRole('radio', { name: 'Bueno' }))
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Registrar devolución' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Este préstamo ya cambió de estado.')
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar la lista' }))
    await waitFor(() => expect(s.de('GET /admin/prestamos')).toHaveLength(2))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
