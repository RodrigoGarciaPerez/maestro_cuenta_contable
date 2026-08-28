import type { Agente } from '@/modules/agentes/domain/agente.types'

const especialidades: Agente['especialidad'][] = ['Ventas', 'Soporte', 'Operaciones', 'Desarrollo']
const estados: Agente['estado'][] = ['Activo', 'Activo', 'Activo', 'Inactivo', 'Suspendido']

const seed: Agente[] = Array.from({ length: 25 }).map((_, i) => ({
  id: i + 1,
  codigo: `AGT-${String(i + 1).padStart(4, '0')}`,
  nombre: `Agente ${i + 1}`,
  correo: `agente${i + 1}@siesa.com`,
  telefono: `+57 300 ${String(1000000 + i).slice(1)}`,
  especialidad: especialidades[i % especialidades.length],
  estado: estados[i % estados.length],
  fechaIngreso: new Date(2020 + (i % 5), i % 12, (i % 28) + 1).toISOString().split('T')[0],
}))

// Base de datos en memoria (mutable para simular CRUD)
export let agenteDb: Agente[] = [...seed]

export function resetAgenteDb() {
  agenteDb = [...seed]
}
