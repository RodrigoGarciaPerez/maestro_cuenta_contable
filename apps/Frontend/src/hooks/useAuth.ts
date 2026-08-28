import { useShellAuth } from '@/providers/ShellAuthProvider'

export interface AuthState {
  hasPermission: (permission: string) => boolean
  user: { name: string; email: string }
  permissions: string[]
}

/**
 * Hook unificado de autenticación.
 * En modo MFE usa el contexto inyectado por el Shell.
 * En modo standalone concede todos los permisos (demo).
 */
export function useAuth(): AuthState {
  const shellAuth = useShellAuth()

  return {
    hasPermission: shellAuth.hasPermission,
    user: { name: shellAuth.user.name, email: shellAuth.user.email },
    permissions: shellAuth.permissions,
  }
}
