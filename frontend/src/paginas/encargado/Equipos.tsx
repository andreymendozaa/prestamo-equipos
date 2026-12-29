import { useRef, useState, type FormEvent } from 'react'
import { aErrorApi } from '../../api/cliente.ts'
import { crearEquipo, desactivarEquipo, editarEquipo, habilitarEquipo, listarCategorias, listarEquiposAdmin } from '../../api/servicios.ts'
import type { EquipoAdmin } from '../../api/tipos.ts'
import { Boton } from '../../componentes/Boton.tsx'
import { Campo, Selector } from '../../componentes/Campo.tsx'
import { Dialogo } from '../../componentes/Dialogo.tsx'
import { AvisoError, AvisoListo, Cargando, ErrorCarga, ErrorEnvio, Vacio } from '../../componentes/Estados.tsx'
import { Etiqueta } from '../../componentes/Etiqueta.tsx'
import { useConteoDeRespaldo } from '../../componentes/Marco.tsx'
import { Tabla, type Columna } from '../../componentes/Tabla.tsx'
import { Titulo } from '../../componentes/Titulo.tsx'
import { coincide } from '../../util/texto.ts'
import { useConsulta } from '../../util/useConsulta.ts'
import { useEnvio } from '../../util/useEnvio.ts'

const ESTADOS = { disponible: 'Disponible', ocupado: 'Ocupado', danado: 'Dañado', desactivado: 'Desactivado' } as const
type Estado = keyof typeof ESTADOS
const estadoDe = (e: EquipoAdmin): Estado => (!e.activo ? 'desactivado' : e.conDanos ? 'danado' : e.disponible ? 'disponible' : 'ocupado')

type Abierto = { que: 'crear' } | { que: 'editar' | 'desactivar'; equipo: EquipoAdmin }

export function Equipos() {
  const consulta = useConsulta('equipos', listarEquiposAdmin)
  const [estado, setEstado] = useState<Estado | ''>('')
  const [busqueda, setBusqueda] = useState('')
  const [abierto, setAbierto] = useState<Abierto | null>(null)
  const [listo, setListo] = useState<{ n: number; titulo: string; texto: string } | null>(null)
  const habilitar = useEnvio()
  useConteoDeRespaldo()

  const { datos, error } = consulta
  const filas = (datos ?? []).filter((e) => (!estado || estadoDe(e) === estado) && coincide(busqueda, e.nombre, e.codigo, e.categoria.nombre))
  const cerrar = () => setAbierto(null)
  const alGuardar = (titulo: string, texto: string) => {
    cerrar()
    setListo((l) => ({ n: (l?.n ?? 0) + 1, titulo, texto }))
    consulta.recargar()
  }
  const alActualizar = () => { cerrar(); habilitar.limpiarError(); consulta.reintentar() }

  const columnas: Columna<EquipoAdmin>[] = [
    { titulo: 'Código', celda: (e) => <span>{e.codigo}</span> },
    { titulo: 'Nombre', tipo: 'titular', celda: (e) => <span>{e.nombre}</span> },
    { titulo: 'Categoría', celda: (e) => <span>{e.categoria.nombre}</span> },
    { titulo: 'Estado', celda: (e) => <Etiqueta tipo={estadoDe(e)}>{ESTADOS[estadoDe(e)]}</Etiqueta> },
    {
      titulo: 'Acciones', tipo: 'accion',
      celda: (e) => (
        <div className="acciones">
          {estadoDe(e) === 'danado' && (
            <Boton aria-label={`Habilitar ${e.nombre}, ${e.codigo}`} disabled={habilitar.enviando}
              onClick={() => habilitar.enviar(() => habilitarEquipo(e.id), (r) => alGuardar('Equipo habilitado.', `${r.nombre} ya se puede volver a prestar.`))}>Habilitar</Boton>
          )}
          <Boton aria-label={`Editar ${e.nombre}, ${e.codigo}`} onClick={() => setAbierto({ que: 'editar', equipo: e })}>Editar</Boton>
          {e.activo && <Boton variante="destructivo" aria-label={`Desactivar ${e.nombre}, ${e.codigo}`} onClick={() => setAbierto({ que: 'desactivar', equipo: e })}>Desactivar</Boton>}
        </div>
      ),
    },
  ]

  return (
    <>
      <Titulo>Equipos</Titulo>
      <div className="titulo">
        <div><h1>Equipos</h1><p>El inventario que ven los estudiantes en el catálogo.</p></div>
        <Boton variante="principal" onClick={() => setAbierto({ que: 'crear' })}>Crear equipo</Boton>
      </div>
      {listo && <AvisoListo key={listo.n} titulo={listo.titulo}>{listo.texto}</AvisoListo>}
      {habilitar.error && <ErrorEnvio titulo="No se habilitó el equipo." error={habilitar.error} alActualizar={alActualizar} />}
      <div className="filtros">
        <Campo etiqueta="Buscar" type="search" placeholder="Nombre o código" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        <Selector etiqueta="Estado" value={estado} onChange={(e) => setEstado(e.target.value as Estado | '')}>
          <option value="">Todos</option>
          {Object.entries(ESTADOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </Selector>
        <p className="cuenta" role="status">{datos && `${filas.length} ${filas.length === 1 ? 'equipo' : 'equipos'}`}</p>
      </div>
      {!datos && !error && <Cargando texto="Cargando equipos…" />}
      {!datos && error && <ErrorCarga titulo="No se pudieron cargar los equipos." error={error} alReintentar={consulta.reintentar} />}
      {datos && error && <AvisoError accion={<Boton onClick={consulta.recargar}>Reintentar</Boton>}>No se pudo actualizar la lista. Puede haber cambios que no ves.</AvisoError>}
      {datos && filas.length === 0 && (datos.length === 0
        ? <Vacio titulo="Todavía no hay equipos.">Crea el primero para que los estudiantes lo vean en el catálogo.</Vacio>
        : <Vacio titulo="Ningún equipo coincide con la búsqueda." accion={<Boton onClick={() => { setBusqueda(''); setEstado('') }}>Limpiar filtros</Boton>}>Prueba con otro nombre, código o estado.</Vacio>)}
      {filas.length > 0 && <Tabla nombre="Equipos" columnas={columnas} filas={filas} />}

      {abierto?.que === 'desactivar' && <Desactivar equipo={abierto.equipo} alCerrar={cerrar} alGuardar={alGuardar} alActualizar={alActualizar} />}
      {abierto && abierto.que !== 'desactivar' && <Formulario equipo={abierto.que === 'editar' ? abierto.equipo : undefined} alCerrar={cerrar} alGuardar={alGuardar} alActualizar={alActualizar} />}
    </>
  )
}

interface PropsDialogo { alCerrar(): void; alGuardar(titulo: string, texto: string): void; alActualizar(): void }
type Errores = Partial<Record<'codigo' | 'nombre' | 'categoriaId', string>>

/** Anticipa los límites del contrato. El código repetido solo lo sabe el backend. */
function validar(codigo: string, nombre: string, categoriaId: string): Errores {
  const e: Errores = {}
  if (!codigo) e.codigo = 'Escribe el código.'
  else if (!/^[A-Za-z0-9-]{2,20}$/.test(codigo)) e.codigo = 'Usa de 2 a 20 letras sin tilde, números o guiones.'
  if (!nombre) e.nombre = 'Escribe el nombre.'
  if (!categoriaId) e.categoriaId = 'Elige una categoría.'
  return e
}

function Formulario({ equipo, alCerrar, alGuardar, alActualizar }: PropsDialogo & { equipo?: EquipoAdmin }) {
  const categorias = useConsulta('categorias', listarCategorias)
  const [codigo, setCodigo] = useState(equipo?.codigo ?? '')
  const [nombre, setNombre] = useState(equipo?.nombre ?? '')
  const [categoriaId, setCategoriaId] = useState(equipo ? String(equipo.categoria.id) : '')
  const [errores, setErrores] = useState<Errores>({})
  const { enviando, error, enviar, limpiarError } = useEnvio()
  const formulario = useRef<HTMLFormElement>(null)
  const enfocar = (e: Errores) => {
    const primero = (['codigo', 'nombre', 'categoriaId'] as const).find((c) => e[c])
    if (primero) formulario.current?.querySelector<HTMLElement>(`[name=${primero}]`)?.focus()
    return Boolean(primero)
  }
  const deCampo = Boolean(errores.codigo || errores.nombre || errores.categoriaId)

  const alEnviar = (evento: FormEvent) => {
    evento.preventDefault()
    const datos = { codigo: codigo.trim(), nombre: nombre.trim(), categoriaId: Number(categoriaId) }
    const e = validar(datos.codigo, datos.nombre, categoriaId)
    setErrores(e)
    if (enfocar(e)) return
    void enviar(
      async () => {
        try { return await (equipo ? editarEquipo(equipo.id, datos) : crearEquipo(datos)) } catch (x) {
          const f = aErrorApi(x)
          const delServidor: Errores = { codigo: f.campo('codigo'), nombre: f.campo('nombre'), categoriaId: f.campo('categoriaId') }
          setErrores(delServidor)
          enfocar(delServidor)
          throw f
        }
      },
      (r) => alGuardar(equipo ? 'Cambios guardados.' : 'Equipo creado.', `${r.nombre}, ${r.codigo}.`),
    )
  }
  const quitar = (c: keyof Errores) => { limpiarError(); setErrores((e) => ({ ...e, [c]: undefined })) }

  return (
    <Dialogo titulo={equipo ? 'Editar equipo' : 'Crear equipo'} bloqueado={enviando} alCerrar={alCerrar}
      descripcion={equipo ? `${equipo.nombre}, ${equipo.codigo}.` : 'Quedará disponible en el catálogo al guardarlo.'}>
      <form ref={formulario} onSubmit={alEnviar} noValidate>
        <Campo etiqueta="Código" name="codigo" required maxLength={20} autoComplete="off" ayuda="El del inventario, por ejemplo CAM-01." value={codigo} error={errores.codigo} readOnly={enviando}
          onChange={(e) => { setCodigo(e.target.value); quitar('codigo') }} />
        <Campo etiqueta="Nombre" name="nombre" required maxLength={120} autoComplete="off" value={nombre} error={errores.nombre} readOnly={enviando}
          onChange={(e) => { setNombre(e.target.value); quitar('nombre') }} />
        <Selector etiqueta="Categoría" name="categoriaId" required value={categorias.datos ? categoriaId : ''} error={errores.categoriaId}
          onChange={(e) => { setCategoriaId(e.target.value); quitar('categoriaId') }}>
          <option value="">{categorias.datos ? 'Elige una categoría' : categorias.error ? 'No disponible' : 'Cargando categorías…'}</option>
          {categorias.datos?.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </Selector>
        {!categorias.datos && categorias.error && <AvisoError accion={<Boton onClick={categorias.reintentar}>Reintentar</Boton>}>No se pudieron cargar las categorías.</AvisoError>}
        {error && !deCampo && <ErrorEnvio titulo={equipo ? 'No se guardaron los cambios.' : 'No se creó el equipo.'} error={error} alActualizar={alActualizar} />}
        <div className="acciones">
          <Boton type="submit" variante="principal" enviando={enviando && 'Guardando…'} disabled={!categorias.datos}>{equipo ? 'Guardar cambios' : 'Crear equipo'}</Boton>
          <Boton disabled={enviando} onClick={alCerrar}>Cancelar</Boton>
        </div>
      </form>
    </Dialogo>
  )
}

function Desactivar({ equipo, alCerrar, alGuardar, alActualizar }: PropsDialogo & { equipo: EquipoAdmin }) {
  const { enviando, error, enviar } = useEnvio()
  return (
    <Dialogo titulo={`¿Desactivar ${equipo.nombre}?`} bloqueado={enviando} alCerrar={alCerrar}
      descripcion={`${equipo.codigo} saldrá del catálogo y nadie podrá pedirlo. Su historial se conserva. Esta versión no permite volver a activarlo.`}>
      {error && <ErrorEnvio titulo="No se desactivó el equipo." error={error} alActualizar={alActualizar} />}
      <div className="acciones">
        <Boton variante="destructivo" enviando={enviando && 'Desactivando…'}
          onClick={() => enviar(() => desactivarEquipo(equipo.id), (r) => alGuardar('Equipo desactivado.', `${r.nombre} ya no aparece en el catálogo.`))}>Desactivar</Boton>
        <Boton disabled={enviando} onClick={alCerrar}>Cancelar</Boton>
      </div>
    </Dialogo>
  )
}
