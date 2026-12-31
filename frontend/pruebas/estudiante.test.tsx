import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { devuelto, equipos, error, propio, rechazado, vencido } from './ejemplos.ts'
import { abrir, type Rutas } from './servidor.tsx'

const catalogo = (rutas: Rutas = {}) => abrir('/catalogo', 'ESTUDIANTE', { 'GET /equipos': [200, equipos], ...rutas })

describe('HU-002: catálogo', () => {
  it('CA-06: muestra nombre, categoría, disponibilidad y los días ocupados como texto', async () => {
    catalogo()
    expect(await screen.findByText('Cámara de prueba A')).toBeVisible()
    expect(screen.getByText('CAM-01, cámaras')).toBeVisible()
    expect(screen.getByText('Disponible')).toBeVisible()
    expect(screen.getByText('Ocupado hasta el 14')).toBeVisible()
    expect(screen.getByRole('img', { name: 'Ocupado del 19 al 21 de enero. Libre los demás días.' })).toBeVisible()
    expect(screen.getByRole('button', { name: /Solicitar Trípode/ })).toBeDisabled()
    expect(screen.getByText('Tienes 0 de 3 préstamos activos')).toBeVisible()
  })
  it('CA-07 y CA-08: combina filtros, muestra el vacío y permite limpiarlos', async () => {
    const s = catalogo({ 'GET /equipos?categoriaId=2': [200, [equipos[2]]], 'GET /equipos?categoriaId=2&disponible=true': [200, []] })
    await userEvent.click(await screen.findByRole('button', { name: 'Trípodes' }))
    await waitFor(() => expect(screen.queryByText('Cámara de prueba A')).toBeNull())
    await userEvent.selectOptions(screen.getByLabelText('Disponibilidad'), 'Disponibles hoy')
    expect(await screen.findByText('No hay equipos de la categoría Trípodes disponibles hoy.')).toBeVisible()
    expect(s.de('GET /equipos').at(-1)?.ruta).toBe('/equipos?categoriaId=2&disponible=true')
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(await screen.findByText('Cámara de prueba A')).toBeVisible()
  })
  it('una respuesta vieja no pisa la del filtro nuevo', async () => {
    let soltar!: (r: [number, unknown]) => void
    const s = catalogo({ 'GET /equipos': new Promise<[number, unknown]>((r) => { soltar = r }), 'GET /equipos?categoriaId=2': [200, [equipos[2]]] })
    await userEvent.click(await screen.findByRole('button', { name: 'Trípodes' }))
    await screen.findByText('Trípode de prueba A')
    soltar([200, equipos])
    await new Promise((r) => setTimeout(r, 20))
    expect(screen.queryByText('Cámara de prueba A')).toBeNull()
    expect(s.de('GET /equipos')[0]?.opciones.signal?.aborted).toBe(true)
  })
  it('CA-32 y CA-33: muestra cargando, luego el error, y reintenta', async () => {
    // La respuesta se retiene: si llegara sola, "Cargando" podría irse antes de comprobarlo.
    let soltar!: (r: [number, unknown]) => void
    let vez = 0
    catalogo({ 'GET /equipos': () => (vez++ ? [200, equipos] : new Promise<[number, unknown]>((r) => { soltar = r })) })
    expect(await screen.findByText('Cargando equipos…')).toBeVisible()
    soltar([500, error('ERROR_INTERNO', 'Algo falló de nuestro lado. Inténtalo de nuevo.')])
    expect(await screen.findByText('No se pudo cargar el catálogo.')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Cámara de prueba A')).toBeVisible()
  })
  it('un 403 del backend muestra "sin permiso"', async () => {
    catalogo({ 'GET /equipos': [403, error('SIN_PERMISO', 'Tu perfil no tiene permiso para esta acción.')] })
    expect(await screen.findByRole('heading', { name: 'Esta página es de otro perfil' })).toBeVisible()
  })
})

describe('HU-003: solicitar', () => {
  const abrirEquipo = async () => userEvent.click(await screen.findByRole('button', { name: /Solicitar Cámara de prueba A/ }))
  const fechas = (inicio: string, fin: string) => {
    fireEvent.change(screen.getByLabelText('Inicio'), { target: { value: inicio } })
    fireEvent.change(screen.getByLabelText('Devolución'), { target: { value: fin } })
  }
  const enviar = () => userEvent.click(screen.getByRole('button', { name: 'Enviar solicitud' }))

  it('CA-09: elige días en el calendario, enlazado con los campos, y envía una sola vez', async () => {
    let soltar!: (r: [number, unknown]) => void
    const s = catalogo({ 'POST /prestamos': new Promise<[number, unknown]>((r) => { soltar = r }) })
    await abrirEquipo()
    await userEvent.click(screen.getByRole('button', { name: 'viernes 15 de enero' }))
    await userEvent.click(screen.getByRole('button', { name: 'lunes 18 de enero' }))
    expect(screen.getByLabelText('Inicio')).toHaveValue('2027-01-15')
    expect(screen.getByLabelText('Devolución')).toHaveValue('2027-01-18')
    expect(screen.getByText('Son 4 días. Devuélvelo a más tardar el lunes 18 de enero.')).toBeVisible()
    const boton = screen.getByRole('button', { name: 'Enviar solicitud' })
    // Dentro del mismo act, el segundo envío llega antes de que la pantalla se redibuje.
    act(() => { fireEvent.submit(boton.closest('form')!); fireEvent.submit(boton.closest('form')!) })
    expect(await screen.findByRole('button', { name: 'Enviando…' })).toBeDisabled()
    soltar([201, propio()])
    expect(await screen.findByText('Solicitud enviada.')).toBeVisible()
    expect(s.de('POST /prestamos')).toHaveLength(1)
    expect(s.de('POST /prestamos')[0]).toMatchObject({ cuerpo: { equipoId: 1, fechaInicio: '2027-01-15', fechaDevolucion: '2027-01-18' }, encabezados: { 'X-CSRF-Token': 'ejemplo-de-token-csrf' } })
  })
  it('CA-12: sin fechas marca los dos campos y no envía', async () => {
    const s = catalogo()
    await abrirEquipo()
    await enviar()
    expect(screen.getByLabelText('Inicio')).toHaveAccessibleDescription('Elige la fecha de inicio.')
    expect(screen.getByLabelText('Devolución')).toHaveAccessibleDescription('Elige la fecha de devolución.')
    expect(s.de('POST')).toHaveLength(0)
  })
  it('CA-10: el error por campo del backend queda junto al campo y conserva las fechas', async () => {
    catalogo({ 'POST /prestamos': [400, error('VALIDACION', 'Revisa los datos marcados.', [{ campo: 'fechaDevolucion', mensaje: 'El préstamo puede durar máximo 7 días.' }])] })
    await abrirEquipo()
    fechas('2027-01-15', '2027-01-21')
    await enviar()
    await waitFor(() => expect(screen.getByLabelText('Devolución')).toHaveAccessibleDescription('El préstamo puede durar máximo 7 días.'))
    expect(screen.getByLabelText('Devolución')).toHaveFocus()
    expect(screen.getByLabelText('Inicio')).toHaveValue('2027-01-15')
  })
  it('CA-11: anticipa el préstamo vencido y muestra la decisión del backend (409)', async () => {
    catalogo({ 'GET /prestamos': [200, [vencido]], 'POST /prestamos': [409, error('PRESTAMO_VENCIDO', 'Tienes un préstamo vencido. Devuélvelo para solicitar otro equipo.')] })
    expect(await screen.findByText(/debía volver el 8 de enero/)).toBeVisible()
    await abrirEquipo()
    fechas('2027-01-15', '2027-01-16')
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('Tienes un préstamo vencido. Devuélvelo para solicitar otro equipo.')
  })
  it('CAP-01: avisa el límite que envía el backend', async () => {
    catalogo({ 'GET /prestamos': [200, [1, 2, 3].map((id) => propio({ id, estado: 'APROBADO' }))] })
    expect(await screen.findByText('Tienes 3 de 3 préstamos activos')).toBeVisible()
    expect(screen.getByText(/Llegaste al límite de 3/)).toBeVisible()
  })
  it('S-03: avisa si pisa días ocupados, pero deja enviar', async () => {
    catalogo({ 'POST /prestamos': [201, propio()] })
    await abrirEquipo()
    fechas('2027-01-18', '2027-01-20')
    expect(screen.getByText(/está ocupado del 19 al 21 de enero/)).toBeVisible()
    await enviar()
    expect(await screen.findByText('Solicitud enviada.')).toBeVisible()
  })
  it('CA-33: sin red conserva lo escrito y se puede volver a enviar', async () => {
    let vez = 0
    catalogo({ 'POST /prestamos': () => (vez++ ? [201, propio()] : 'red') })
    await abrirEquipo()
    fechas('2027-01-15', '2027-01-18')
    await enviar()
    expect(await screen.findByRole('alert')).toHaveTextContent('No perdiste lo que escribiste.')
    expect(screen.getByLabelText('Inicio')).toHaveValue('2027-01-15')
    await enviar()
    expect(await screen.findByText('Solicitud enviada.')).toBeVisible()
  })
  it('avanza el calendario de a 14 días y sigue al campo de fecha', async () => {
    catalogo()
    await abrirEquipo()
    await userEvent.click(screen.getByRole('button', { name: 'Dos semanas siguientes' }))
    expect(screen.getByText('25 de enero al 7 de febrero')).toBeVisible()
    fireEvent.change(screen.getByLabelText('Inicio'), { target: { value: '2027-03-03' } })
    expect(screen.getByRole('button', { name: /3 de marzo, inicio/ })).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('HU-008: mis préstamos', () => {
  it('CA-28 y CA-29: muestra cada estado, lo vencido primero y el motivo como texto', async () => {
    abrir('/mis-prestamos', 'ESTUDIANTE', { 'GET /prestamos': [200, [propio(), devuelto, rechazado, vencido]] })
    const enCurso = await screen.findByRole('region', { name: 'En curso' })
    const filas = within(enCurso).getAllByRole('listitem')
    expect(filas[0]).toHaveTextContent('Vencido')
    expect(filas[1]).toHaveTextContent('Pendiente')
    const cerrados = screen.getByRole('region', { name: 'Cerrados' })
    expect(cerrados).toHaveTextContent('Motivo: El equipo estará en <b>mantenimiento</b>.')
    expect(cerrados).toHaveTextContent('Lo devolviste el 5 de enero.')
    expect(screen.getByRole('img', { name: 'Debía volver el 8 de enero, 4 días de atraso.' })).toBeVisible()
  })
  it('vacío: invita a buscar un equipo', async () => {
    abrir('/mis-prestamos', 'ESTUDIANTE')
    expect(await screen.findByRole('link', { name: 'Buscar un equipo' })).toHaveAttribute('href', '/catalogo')
  })
  it('CA-33: error con reintento', async () => {
    let vez = 0
    abrir('/mis-prestamos', 'ESTUDIANTE', { 'GET /prestamos': () => (vez++ ? [200, [rechazado]] : 'red') })
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Rechazado')).toBeVisible()
  })
})
