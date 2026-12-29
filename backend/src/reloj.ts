/** "Hoy" y "ahora" entran por aquí para que las pruebas puedan fijar la fecha. */
export interface Reloj {
  ahora(): Date
  /** Día actual en la zona del negocio, como AAAA-MM-DD. */
  hoy(): string
}

export function crearReloj(zonaHoraria: string, ahora: () => Date = () => new Date()): Reloj {
  // en-CA produce AAAA-MM-DD
  const formato = new Intl.DateTimeFormat('en-CA', { timeZone: zonaHoraria, year: 'numeric', month: '2-digit', day: '2-digit' })
  return { ahora, hoy: () => formato.format(ahora()) }
}
