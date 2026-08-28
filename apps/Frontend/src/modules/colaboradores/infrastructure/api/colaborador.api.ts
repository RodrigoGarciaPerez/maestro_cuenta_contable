/**
 * Capa de API para Colaboradores.
 *
 * Actualmente usa datos en memoria para el modo demo.
 * Para conectar al backend real, reemplaza cada método con:
 *   import { apiClient } from '@/config/api-client'
 *   getAll: async (params) => (await apiClient.get('/colaboradores', { params })).data,
 */
import type { Colaborador, CreateColaboradorDto, UpdateColaboradorDto } from '../../domain/colaborador.types'
import { colaboradorDb } from '@/lib/mock/colaboradores.mock'

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export const colaboradorApi = {
  getAll: async (params: Record<string, unknown>): Promise<{ items: Colaborador[]; totalCount: number }> => {
    await delay(350)
    let data = [...colaboradorDb]

    if (params.search && typeof params.search === 'string') {
      const q = params.search.toLowerCase()
      data = data.filter((r) =>
        [r.identificacion, r.nombres, r.apellidos, r.cargo, r.departamento]
          .some((v) => v.toLowerCase().includes(q)),
      )
    }

    if (params.orderBy && typeof params.orderBy === 'string') {
      const key = params.orderBy as keyof Colaborador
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

  getById: async (id: string | number): Promise<Colaborador> => {
    await delay(200)
    const item = colaboradorDb.find((r) => r.id === Number(id))
    if (!item) throw new Error(`Colaborador con id ${id} no encontrado`)
    return item
  },

  create: async (data: CreateColaboradorDto): Promise<Colaborador> => {
    await delay(400)
    const nuevo: Colaborador = { ...data, id: Math.max(0, ...colaboradorDb.map((r) => r.id)) + 1 }
    colaboradorDb.push(nuevo)
    return nuevo
  },

  update: async (id: string | number, data: UpdateColaboradorDto): Promise<Colaborador> => {
    await delay(400)
    const idx = colaboradorDb.findIndex((r) => r.id === Number(id))
    if (idx === -1) throw new Error(`Colaborador con id ${id} no encontrado`)
    colaboradorDb[idx] = { ...colaboradorDb[idx], ...data }
    return colaboradorDb[idx]
  },

  delete: async (id: string | number): Promise<void> => {
    await delay(300)
    const idx = colaboradorDb.findIndex((r) => r.id === Number(id))
    if (idx !== -1) colaboradorDb.splice(idx, 1)
  },
}
