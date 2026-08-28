import { useMutation, useQueryClient } from '@tanstack/react-query'
import { colaboradorService } from '../../infrastructure/service/colaborador.service'
import type { UpdateColaboradorDto } from '../../domain/colaborador.types'

export function useUpdateColaborador() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateColaboradorDto }) =>
      colaboradorService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['colaboradores'] })
    },
  })
}
