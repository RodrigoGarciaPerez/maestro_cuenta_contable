import { QueryCache, QueryClient, MutationCache } from '@tanstack/react-query'
import { isAppError } from '@/types/app-error'
import { toast } from 'sonner'

function handleError(error: unknown) {
  if (isAppError(error)) {
    toast.error(error.title, { description: error.detail })
  } else if (error instanceof Error) {
    toast.error('Error', { description: error.message })
  } else {
    toast.error('Error inesperado')
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      retry: 1,
    },
  },
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
})
