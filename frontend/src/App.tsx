import type { ReactNode } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router'
import type { Rol } from './api/tipos.ts'
import { Marco } from './componentes/Marco.tsx'
import { Equipos } from './paginas/encargado/Equipos.tsx'
import { Prestamos } from './paginas/encargado/Prestamos.tsx'
import { Solicitudes } from './paginas/encargado/Solicitudes.tsx'
import { Tablero } from './paginas/encargado/Tablero.tsx'
import { Catalogo } from './paginas/estudiante/Catalogo.tsx'
import { MisPrestamos } from './paginas/estudiante/MisPrestamos.tsx'
import { Ingreso } from './paginas/Ingreso.tsx'
import { NoEncontrada } from './paginas/NoEncontrada.tsx'
import { SinPermiso } from './paginas/SinPermiso.tsx'
import { ProveedorSesion } from './sesion/ProveedorSesion.tsx'
import { inicioDe, RUTAS, useAcceso, useSesion } from './sesion/sesion.ts'

function ConSesion() {
  const { sesion } = useAcceso()
  const { pathname } = useLocation()
  if (!sesion) return <Navigate to="/ingreso" replace state={{ desde: pathname }} />
  return <Marco key={sesion.usuario.id} />
}

function Perfil({ rol }: { rol: Rol }) {
  return useSesion().usuario.rol === rol ? <Outlet /> : <SinPermiso />
}

function Entrada({ children }: { children: ReactNode }) {
  const { sesion } = useAcceso()
  const { state } = useLocation() as { state: { desde?: string } | null }
  if (!sesion) return children
  const { rol } = sesion.usuario
  const desde = state?.desde
  return <Navigate to={desde && RUTAS[rol].includes(desde) ? desde : inicioDe(rol)} replace />
}

const Inicio = () => <Navigate to={inicioDe(useSesion().usuario.rol)} replace />

export function App() {
  return (
    <ProveedorSesion>
      <Routes>
        <Route path="/ingreso" element={<Entrada><Ingreso /></Entrada>} />
        <Route element={<ConSesion />}>
          <Route index element={<Inicio />} />
          <Route element={<Perfil rol="ESTUDIANTE" />}>
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/mis-prestamos" element={<MisPrestamos />} />
          </Route>
          <Route element={<Perfil rol="ENCARGADO" />}>
            <Route path="/solicitudes" element={<Solicitudes />} />
            <Route path="/tablero" element={<Tablero />} />
            <Route path="/prestamos" element={<Prestamos />} />
            <Route path="/equipos" element={<Equipos />} />
          </Route>
          <Route path="*" element={<NoEncontrada />} />
        </Route>
      </Routes>
    </ProveedorSesion>
  )
}
