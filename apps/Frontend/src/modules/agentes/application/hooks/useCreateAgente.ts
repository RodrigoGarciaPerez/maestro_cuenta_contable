import { useMutation, useQueryClient } from '@tanstack/react-query'
import { agenteService } from '../../infrastructure/service/agente.service'
import type { CreateAgenteDto } from '../../domain/agente.types'

export function useCreateAgente() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateAgenteDto) => agenteService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agentes'] })
    },
  })
}
