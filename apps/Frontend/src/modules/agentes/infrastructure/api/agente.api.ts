/**
 * Capa de API para Agentes.
 *
 * Actualmente usa datos en memoria para el modo demo.
 * Para conectar al backend real, reemplaza cada método con:
 *   import { apiClient } from '@/config/api-client'
 *   getAll: async (params) => (await apiClient.get('/agentes', { params })).data,
 */
import type { Agente, CreateAgenteDto, UpdateAgenteDto } from '../../domain/agente.types'
import { agenteDb } from '@/lib/mock/agentes.mock'

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export const agenteApi = {
  getAll: async (params: Record<string, unknown>): Promise<{ items: Agente[]; totalCount: number }> => {
    await delay(350)
    let data = [...agenteDb]

    if (params.search && typeof params.search === 'string') {
      const q = params.search.toLowerCase()
      data = data.filter((r) =>
        [r.codigo, r.nombre, r.correo, r.especialidad, r.estado]
          .some((v) => v.toLowerCase().includes(q)),
      )
    }

    if (params.orderBy && typeof params.orderBy === 'string') {
      const key = params.orderBy as keyof Agente
      const desc = params.orderDesc === true
      data = [...data].sort((a, b) => {
        const av = String(a[key]), bv = String(b[key])
        return desc ? bv.localeCompare(av) : av.localeCompare(bv)
      })
    }

    const totalCount = data.length
    const page = Number(params.page ?? 1)
    const pageSize = Number(params.pageSize ?? 10)
    const start = (page - 1) * pageSize

    return { items: data.slice(start, start + pageSize), totalCount }
  },

  getById: async (id: string | number): Promise<Agente> => {
    await delay(200)
    const item = agenteDb.find((r) => r.id === Number(id))
    if (!item) throw new Error(`Agente con id ${id} no encontrado`)
    return item
  },

  create: async (data: CreateAgenteDto): Promise<Agente> => {
    await delay(400)
    const nuevo: Agente = { ...data, id: Math.max(0, ...agenteDb.map((r) => r.id)) + 1 }
    agenteDb.push(nuevo)
    return nuevo
  },

  update: async (id: string | number, data: UpdateAgenteDto): Promise<Agente> => {
    await delay(400)
    const idx = agenteDb.findIndex((r) => r.id === Number(id))
    if (idx === -1) throw new Error(`Agente con id ${id} no encontrado`)
    agenteDb[idx] = { ...agenteDb[idx], ...data }
    return agenteDb[idx]
  },

  delete: async (id: string | number): Promise<void> => {
    await delay(300)
    const idx = agenteDb.findIndex((r) => r.id === Number(id))
    if (idx !== -1) agenteDb.splice(idx, 1)
  },
}
