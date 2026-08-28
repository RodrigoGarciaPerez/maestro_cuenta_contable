import { createContext, useContext, type ReactNode } from 'react'
import type { ShellAuthContext } from '@/types/shell-contract'

// Todas las permissions habilitadas en modo standalone/demo
const DEMO_ALL_PERMISSIONS = true

const defaultContext: ShellAuthContext = {
  user: { id: '1', name: 'Administrador', email: 'admin@siesa.com' },
  permissions: [],
  hasPermission: () => DEMO_ALL_PERMISSIONS,
  isMfeMode: false,
}

const ShellAuthContextInternal = createContext<ShellAuthContext>(defaultContext)

interface ShellAuthProviderProps {
  children: ReactNode
  /** Contexto inyectado por el Shell en modo MFE */
  initialAuth?: ShellAuthContext
}

export function ShellAuthProvider({ children, initialAuth }: ShellAuthProviderProps) {
  const value = initialAuth ?? defaultContext
  return (
    <ShellAuthContextInternal.Provider value={value}>
      {children}
    </ShellAuthContextInternal.Provider>
  )
}

export function useShellAuth(): ShellAuthContext {
  return useContext(ShellAuthContextInternal)
}
