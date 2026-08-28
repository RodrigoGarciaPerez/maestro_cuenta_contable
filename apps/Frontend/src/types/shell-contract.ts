export interface ShellUser {
  id: string
  name: string
  email: string
}

export interface ShellAuthContext {
  user: ShellUser
  permissions: string[]
  hasPermission: (permission: string) => boolean
  isMfeMode: boolean
}

export interface ShellCustomProps {
  authContext: ShellAuthContext
  bffBaseUrl: string
  domElement: HTMLElement
}
