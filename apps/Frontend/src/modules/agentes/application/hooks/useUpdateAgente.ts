import { useMutation, useQueryClient } from '@tanstack/react-query'
import { agenteService } from '../../infrastructure/service/agente.service'
import type { UpdateAgenteDto } from '../../domain/agente.types'

export function useUpdateAgente() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAgenteDto }) =>
      agenteService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agentes'] })
    },
  })
}
