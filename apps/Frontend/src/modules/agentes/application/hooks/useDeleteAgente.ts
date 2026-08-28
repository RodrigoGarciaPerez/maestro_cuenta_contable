import { useMutation, useQueryClient } from '@tanstack/react-query'
import { agenteService } from '../../infrastructure/service/agente.service'

export function useDeleteAgente() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => agenteService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agentes'] })
    },
  })
}
