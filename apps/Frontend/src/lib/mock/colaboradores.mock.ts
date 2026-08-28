import type { Colaborador } from '@/modules/colaboradores/domain/colaborador.types'

const cargos: Colaborador['cargo'][] = ['Analista', 'Coordinador', 'Director', 'Auxiliar', 'Gerente']
const departamentos: Colaborador['departamento'][] = ['TI', 'Comercial', 'RRHH', 'Finanzas', 'Operaciones']

const seed: Colaborador[] = Array.from({ length: 30 }).map((_, i) => ({
  id: i + 1,
  identificacion: String(10000000 + i * 123456).slice(0, 10),
  nombres: `Nombre${i + 1}`,
  apellidos: `Apellido${i + 1}`,
  cargo: cargos[i % cargos.length],
  departamento: departamentos[i % departamentos.length],
  salario: 2000000 + (i % 10) * 500000,
  estado: i % 5 === 0 ? 'Inactivo' : 'Activo',
}))

// Base de datos en memoria (mutable para simular CRUD)
export let colaboradorDb: Colaborador[] = [...seed]

export function resetColaboradorDb() {
  colaboradorDb = [...seed]
}
