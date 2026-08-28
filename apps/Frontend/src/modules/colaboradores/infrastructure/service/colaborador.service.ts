import type { Colaborador } from '../../domain/colaborador.types'
import { colaboradorApi } from '../api/colaborador.api'

interface GetAllParams {
  page: number
  limit: number
  search?: string
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
  filters?: Record<string, unknown>
}

export const colaboradorService = {
  getAll: async (params: GetAllParams) => {
    const queryParams: Record<string, unknown> = {
      page: params.page,
      pageSize: params.limit,
      search: params.search,
      orderBy: params.sortBy,
      orderDesc: params.sortDirection === 'desc',
      ...params.filters,
    }
    const response = await colaboradorApi.getAll(queryParams)
    return { data: response.items, total: response.totalCount }
  },

  getById: (id: string | number) => colaboradorApi.getById(id),

  create: (data: Partial<Colaborador>) =>
    colaboradorApi.create(data as import('../../domain/colaborador.types').CreateColaboradorDto),

  update: (id: string | number, data: Partial<Colaborador>) =>
    colaboradorApi.update(id, data as import('../../domain/colaborador.types').UpdateColaboradorDto),

  delete: (id: string | number) => colaboradorApi.delete(id),
}
