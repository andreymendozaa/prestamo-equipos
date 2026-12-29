import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { equiposAdmin, error, pendienteAdmin } from './ejemplos.ts'
import { abrir, type Rutas } from './servidor.tsx'

const iniciar = async (rutas: Rutas = {}) => {
  const s = abrir('/equipos', 'ENCARGADO', { 'GET /admin/equipos': [200, equiposAdmin], 'GET /admin/prestamos?estado=PENDIENTE': [200, [pendienteAdmin]], ...rutas })
  await screen.findByRole('table')
  return s
}
const dialogo = () => within(screen.getByRole('dialog'))
const nuevo = { id: 12, codigo: 'MIC-12', nombre: 'Trípode nuevo', categoria: { id: 2, nombre: 'Trípodes' }, activo: true, conDanos: false, disponible: true }
const abrirCrear = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Crear equipo' }))
  await dialogo().findByRole('option', { name: 'Trípodes' })
}
const llenar = async () => {
  await userEvent.type(dialogo().getByLabelText('Código'), 'MIC-12')
  await userEvent.type(dialogo().getByLabelText('Nombre'), 'Trípode nuevo')
  await userEvent.selectOptions(dialogo().getByLabelText('Categoría'), 'Trípodes')
  await userEvent.click(dialogo().getByRole('button', { name: 'Crear equipo' }))
}

describe('HU-006 y HU-013: equipos', () => {
  it('muestra los cuatro estados, filtra y cuenta las pendientes en el menú', async () => {
    await iniciar()
    const filas = () => screen.getAllByRole('row').slice(1).map((f) => f.textContent)
    ;['Disponible', 'Ocupado', 'Dañado', 'Desactivado'].forEach((e, i) => expect(filas()[i]).toContain(e))
    expect(screen.queryByRole('button', { name: 'Desactivar Trípode de prueba B, TRI-04' })).toBeNull()
    expect(await within(screen.getByRole('navigation', { name: 'Menú principal' })).findByRole('link', { name: 'Solicitudes 1 pendiente' })).toBeVisible()
    await userEvent.selectOptions(screen.getByLabelText('Estado'), 'Dañado')
    expect(filas()).toHaveLength(1)
    await userEvent.type(screen.getByLabelText('Buscar'), 'cam')
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(filas()).toHaveLength(4)
  })
  it('CA-23: los campos vacíos se marcan y no se envía', async () => {
    const s = await iniciar()
    await abrirCrear()
    await userEvent.click(dialogo().getByRole('button', { name: 'Crear equipo' }))
    expect(dialogo().getByLabelText('Código')).toHaveAccessibleDescription('Escribe el código.')
    expect(dialogo().getByLabelText('Nombre')).toHaveAccessibleDescription('Escribe el nombre.')
    expect(dialogo().getByLabelText('Categoría')).toHaveAccessibleDescription('Elige una categoría.')
    expect(dialogo().getByLabelText('Código')).toHaveFocus()
    expect(s.de('POST')).toHaveLength(0)
  })
  it('CA-22 y CA-23: el código repetido queda junto al campo; al corregir se crea', async () => {
    let vez = 0
    const s = await iniciar({ 'POST /admin/equipos': () => (vez++ ? [201, nuevo] : [400, error('VALIDACION', 'Revisa los datos marcados.', [{ campo: 'codigo', mensaje: 'Ya existe un equipo con ese código.' }])]) })
    await abrirCrear()
    await llenar()
    await waitFor(() => expect(dialogo().getByLabelText('Código')).toHaveAccessibleDescription('Ya existe un equipo con ese código.'))
    expect(dialogo().getByLabelText('Código')).toHaveFocus()
    expect(dialogo().getByLabelText('Nombre')).toHaveValue('Trípode nuevo')
    await userEvent.type(dialogo().getByLabelText('Código'), '3')
    expect(screen.queryByRole('alert')).toBeNull()
    await userEvent.click(dialogo().getByRole('button', { name: 'Crear equipo' }))
    expect(await screen.findByText('Equipo creado.')).toBeVisible()
    expect(s.de('POST')[1]?.cuerpo).toEqual({ codigo: 'MIC-123', nombre: 'Trípode nuevo', categoriaId: 2 })
    expect(s.de('GET /admin/equipos')).toHaveLength(2)
  })
  it('CA-22: edita con los datos actuales', async () => {
    const s = await iniciar({ 'PUT /admin/equipos/1': [200, { ...equiposAdmin[0], nombre: 'Cámara de prueba A2' }] })
    await userEvent.click(screen.getByRole('button', { name: 'Editar Cámara de prueba A, CAM-01' }))
    await dialogo().findByRole('option', { name: 'Cámaras' })
    expect(dialogo().getByLabelText('Categoría')).toHaveValue('1')
    await userEvent.type(dialogo().getByLabelText('Nombre'), '2')
    await userEvent.click(dialogo().getByRole('button', { name: 'Guardar cambios' }))
    expect(await screen.findByText('Cambios guardados.')).toBeVisible()
    expect(s.de('PUT')[0]?.cuerpo).toEqual({ codigo: 'CAM-01', nombre: 'Cámara de prueba A2', categoriaId: 1 })
  })
  it('CA-24 y CA-47: desactivar pide confirmación y el 409 queda en el diálogo', async () => {
    let vez = 0
    await iniciar({ 'POST /admin/equipos/2/desactivar': () => (vez++ ? [200, { ...equiposAdmin[1], activo: false }] : [409, error('EQUIPO_CON_PRESTAMOS', 'El equipo tiene préstamos por devolver y no se puede desactivar.')]) })
    await userEvent.click(screen.getByRole('button', { name: 'Desactivar Cámara de prueba B, CAM-02' }))
    await userEvent.click(dialogo().getByRole('button', { name: 'Desactivar' }))
    expect(await dialogo().findByRole('alert')).toHaveTextContent('El equipo tiene préstamos por devolver y no se puede desactivar.')
    await userEvent.click(dialogo().getByRole('button', { name: 'Desactivar' }))
    expect(await screen.findByText('Equipo desactivado.')).toBeVisible()
  })
  it('CA-46: habilita un equipo dañado', async () => {
    const s = await iniciar({ 'POST /admin/equipos/3/habilitar': [200, { ...equiposAdmin[2], conDanos: false, disponible: true }] })
    await userEvent.click(screen.getByRole('button', { name: 'Habilitar Trípode de prueba A, TRI-03' }))
    expect(await screen.findByText('Equipo habilitado.')).toBeVisible()
    expect(s.de('POST')).toHaveLength(1)
  })
  it('CA-32 y CA-33: vacío y error con reintento', async () => {
    let vez = 0
    abrir('/equipos', 'ENCARGADO', { 'GET /admin/equipos': () => (vez++ ? [200, []] : 'red'), 'GET /admin/prestamos': [200, []] })
    await userEvent.click(await screen.findByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Todavía no hay equipos.')).toBeVisible()
  })
})
