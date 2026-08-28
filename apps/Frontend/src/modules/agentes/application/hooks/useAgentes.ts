import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { agenteService } from '../../infrastructure/service/agente.service'

interface UseAgentesParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
}

export function useAgentes(params: UseAgentesParams = {}) {
  const { page = 1, limit = 10, search, sortBy, sortDirection } = params

  return useQuery({
    queryKey: ['agentes', { page, limit, search, sortBy, sortDirection }],
    queryFn: () => agenteService.getAll({ page, limit, search, sortBy, sortDirection }),
    placeholderData: keepPreviousData,
  })
}
