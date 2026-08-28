import { createRouter, RouterProvider } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { queryClient } from '@/config/query-client'
import { ShellAuthProvider } from '@/providers/ShellAuthProvider'
import { routeTree } from './routes/routeTree.gen'
import type { ShellAuthContext } from '@/types/shell-contract'

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

interface AppProps {
  /** Contexto de autenticación inyectado por el Shell en modo MFE */
  authContext?: ShellAuthContext
}

export default function App({ authContext }: AppProps = {}) {
  return (
    <ShellAuthProvider initialAuth={authContext}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster richColors position="top-right" />
      </QueryClientProvider>
    </ShellAuthProvider>
  )
}
