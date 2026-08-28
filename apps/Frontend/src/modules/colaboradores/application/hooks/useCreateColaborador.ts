import { useMutation, useQueryClient } from '@tanstack/react-query'
import { colaboradorService } from '../../infrastructure/service/colaborador.service'
import type { CreateColaboradorDto } from '../../domain/colaborador.types'

export function useCreateColaborador() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateColaboradorDto) => colaboradorService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colaboradores'] })
    },
  })
}
