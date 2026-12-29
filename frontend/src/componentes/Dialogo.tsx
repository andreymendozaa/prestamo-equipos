import { Dialog } from 'radix-ui'
import { useEffect, useState, type ReactNode } from 'react'
import './dialogo.css'

interface Props { titulo: string; descripcion: string; bloqueado?: boolean; alCerrar(): void; children: ReactNode }

/**
 * Radix atrapa el foco y cierra con Escape. Como se abre sin `Dialog.Trigger`, el foco se devuelve
 * aquí al botón que lo abrió. Un clic afuera no lo cierra, para no perder lo escrito. No se usa `Dialog.Overlay` porque
 * inserta una etiqueta <style> que la política de contenido rechaza; el velo y el bloqueo son propios.
 */
export function Dialogo({ titulo, descripcion, bloqueado = false, alCerrar, children }: Props) {
  const [origen] = useState(() => document.activeElement)
  useEffect(() => {
    document.documentElement.classList.add('con-dialogo')
    return () => document.documentElement.classList.remove('con-dialogo')
  }, [])
  return (
    <Dialog.Root open onOpenChange={(abierto) => { if (!abierto && !bloqueado) alCerrar() }}>
      <Dialog.Portal>
        <div className="velo" />
        <Dialog.Content className="dialogo" onInteractOutside={(e) => e.preventDefault()}
          onCloseAutoFocus={() => {
            // Si la confirmación ya tomó el foco, se queda ahí.
            if (document.activeElement === document.body && origen instanceof HTMLElement && origen.isConnected) origen.focus()
          }}>
          <Dialog.Title className="dialogo-titulo">{titulo}</Dialog.Title>
          <Dialog.Description className="dialogo-texto">{descripcion}</Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
