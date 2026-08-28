export interface AppError {
  originalError: unknown
  title: string
  status: number
  detail: string
  message: string
  errors?: Record<string, string[]>
  traceId?: string
}

export function isAppError(error: unknown): error is AppError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'title' in error &&
    'detail' in error
  )
}
