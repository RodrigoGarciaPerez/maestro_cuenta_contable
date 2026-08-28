import { useMutation, useQueryClient } from '@tanstack/react-query'
import { colaboradorService } from '../../infrastructure/service/colaborador.service'

export function useDeleteColaborador() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => colaboradorService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colaboradores'] })
    },
  })
}
