import { describe, expect, it } from 'vitest'
import { dia, montar } from './apoyo.ts'

const e = montar()
const nombres = (r: { json(): { nombre: string }[] }) => r.json().map((x) => x.nombre)

describe('HU-002: catálogo', () => {
  async function preparar() {
    const estudiante = await e.persona('ESTUDIANTE')
    const otro = await e.persona('ESTUDIANTE')
    const camaras = await e.categoria('Cámaras')
    const tripodes = await e.categoria('Trípodes')
    const libre = await e.equipo({ categoriaId: camaras, nombre: 'Águila' })
    const ocupado = await e.equipo({ categoriaId: camaras, nombre: 'Búho' })
    const vencido = await e.equipo({ categoriaId: tripodes, nombre: 'Cóndor' })
    const danado = await e.equipo({ categoriaId: tripodes, nombre: 'Delfín', conDanos: true })
    const desactivado = await e.equipo({ categoriaId: tripodes, nombre: 'Erizo', activo: false })
    await e.prestamo(otro.id, ocupado, -1, 2, 'APROBADO')
    await e.prestamo(otro.id, ocupado, 5, 6, 'APROBADO')
    await e.prestamo(otro.id, ocupado, 8, 9)
    await e.prestamo(otro.id, vencido, -5, -2, 'APROBADO')
    await e.prestamo(otro.id, libre, 3, 4, 'APROBADO')
    return { estudiante, camaras, tripodes, libre, ocupado, vencido, danado, desactivado }
  }

  it('CA-06: lista por nombre los no desactivados, con su disponibilidad y sin decir quién los tiene', async () => {
    const d = await preparar()
    const r = await e.pedir('GET', '/equipos', d.estudiante)
    expect(r.statusCode).toBe(200)
    expect(nombres(r)).toEqual(['Águila', 'Búho', 'Cóndor', 'Delfín'])
    const [libre, ocupado, vencido, danado] = r.json()
    expect(libre).toMatchObject({ disponible: true, conDanos: false, pendientePorDevolver: false, fechasOcupadas: [{ desde: dia(3), hasta: dia(4) }] })
    expect(ocupado).toEqual({
      id: d.ocupado, codigo: expect.any(String), nombre: 'Búho', categoria: { id: d.camaras, nombre: 'Cámaras' },
      disponible: false, conDanos: false, pendientePorDevolver: false,
      fechasOcupadas: [{ desde: dia(-1), hasta: dia(2) }, { desde: dia(5), hasta: dia(6) }],
    })
    expect(vencido).toMatchObject({ disponible: false, pendientePorDevolver: true, fechasOcupadas: [{ desde: dia(-5), hasta: dia(0) }] })
    expect(danado).toMatchObject({ disponible: false, conDanos: true })
    expect(r.body).not.toContain('Persona')
    expect((await e.pedir('GET', `/equipos/${d.ocupado}`, d.estudiante)).json()).toEqual(ocupado)
  })

  it('CA-07: los filtros se combinan', async () => {
    const d = await preparar()
    const buscar = async (consulta: string) => nombres(await e.pedir('GET', `/equipos?${consulta}`, d.estudiante))
    expect(await buscar(`categoriaId=${d.camaras}`)).toEqual(['Águila', 'Búho'])
    expect(await buscar('disponible=true')).toEqual(['Águila'])
    expect(await buscar('disponible=false')).toEqual(['Búho', 'Cóndor', 'Delfín'])
    expect(await buscar(`categoriaId=${d.camaras}&disponible=false`)).toEqual(['Búho'])
  })

  it('CA-08: sin coincidencias devuelve una lista vacía, aunque el número sea enorme', async () => {
    const d = await preparar()
    expect((await e.pedir('GET', `/equipos?categoriaId=${d.tripodes}&disponible=true`, d.estudiante)).json()).toEqual([])
    expect((await e.pedir('GET', '/equipos?categoriaId=3000000000', d.estudiante)).json()).toEqual([])
  })

  it.each(['categoriaId=abc', 'categoriaId=0', 'categoriaId=1.5', 'disponible=si', 'disponible=true&disponible=false', 'otro=1'])('filtro inválido "%s": 400', async (consulta) => {
    const r = await e.pedir('GET', `/equipos?${consulta}`, await e.persona('ESTUDIANTE'))
    expect([r.statusCode, r.json().campos.length]).toEqual([400, 1])
  })

  it('un equipo desactivado responde igual que uno inexistente; un id mal escrito, 400', async () => {
    const d = await preparar()
    expect((await e.pedir('GET', `/equipos/${d.desactivado}`, d.estudiante)).json().codigo).toBe('NO_ENCONTRADO')
    for (const id of ['abc', '0', '-1', '2147483648']) expect((await e.pedir('GET', `/equipos/${id}`, d.estudiante)).statusCode).toBe(400)
  })

  it('las categorías salen por nombre para ambos perfiles', async () => {
    const d = await preparar()
    for (const quien of [d.estudiante, await e.persona('ENCARGADO')]) expect(nombres(await e.pedir('GET', '/categorias', quien))).toEqual(['Cámaras', 'Trípodes'])
  })
})
