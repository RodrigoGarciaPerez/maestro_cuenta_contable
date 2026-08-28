import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { colaboradorService } from '../../infrastructure/service/colaborador.service'

interface UseColaboradoresParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
}

export function useColaboradores(params: UseColaboradoresParams = {}) {
  const { page = 1, limit = 10, search, sortBy, sortDirection } = params

  return useQuery({
    queryKey: ['colaboradores', { page, limit, search, sortBy, sortDirection }],
    queryFn: () => colaboradorService.getAll({ page, limit, search, sortBy, sortDirection }),
    placeholderData: keepPreviousData,
  })
}
