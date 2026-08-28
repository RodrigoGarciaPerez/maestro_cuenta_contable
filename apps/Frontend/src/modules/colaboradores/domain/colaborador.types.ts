export interface Colaborador {
  id: number
  identificacion: string
  nombres: string
  apellidos: string
  cargo: 'Analista' | 'Coordinador' | 'Director' | 'Auxiliar' | 'Gerente'
  departamento: 'TI' | 'Comercial' | 'RRHH' | 'Finanzas' | 'Operaciones'
  salario: number
  estado: 'Activo' | 'Inactivo'
}

export interface CreateColaboradorDto {
  identificacion: string
  nombres: string
  apellidos: string
  cargo: Colaborador['cargo']
  departamento: Colaborador['departamento']
  salario: number
  estado: Colaborador['estado']
}

export interface UpdateColaboradorDto extends CreateColaboradorDto {
  id: number
}
