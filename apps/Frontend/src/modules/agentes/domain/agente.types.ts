export interface Agente {
  id: number
  codigo: string
  nombre: string
  correo: string
  telefono: string
  especialidad: 'Ventas' | 'Soporte' | 'Operaciones' | 'Desarrollo'
  estado: 'Activo' | 'Inactivo' | 'Suspendido'
  fechaIngreso: string
}

export interface CreateAgenteDto {
  codigo: string
  nombre: string
  correo: string
  telefono: string
  especialidad: Agente['especialidad']
  estado: Agente['estado']
  fechaIngreso: string
}

export interface UpdateAgenteDto extends CreateAgenteDto {
  id: number
}
