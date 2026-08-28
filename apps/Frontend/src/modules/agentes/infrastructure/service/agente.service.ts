/**
 * Adapta la respuesta de agenteApi al contrato CrudService<T> esperado por siesa-ui-kit.
 * El servicio es el único punto donde se transforma el formato de la API.
 */
import type { Agente } from '../../domain/agente.types'
import { agenteApi } from '../api/agente.api'

interface GetAllParams {
  page: number
  limit: number
  search?: string
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
  filters?: Record<string, unknown>
}

export const agenteService = {
  getAll: async (params: GetAllParams) => {
    const queryParams: Record<string, unknown> = {
      page: params.page,
      pageSize: params.limit,
      search: params.search,
      orderBy: params.sortBy,
      orderDesc: params.sortDirection === 'desc',
      ...params.filters,
    }
    const response = await agenteApi.getAll(queryParams)
    return { data: response.items, total: response.totalCount }
  },

  getById: (id: string | number) => agenteApi.getById(id),

  create: (data: Partial<Agente>) =>
    agenteApi.create(data as import('../../domain/agente.types').CreateAgenteDto),

  update: (id: string | number, data: Partial<Agente>) =>
    agenteApi.update(id, data as import('../../domain/agente.types').UpdateAgenteDto),

  delete: (id: string | number) => agenteApi.delete(id),
}
