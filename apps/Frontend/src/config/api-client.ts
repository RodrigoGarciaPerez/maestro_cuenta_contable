import axios from 'axios'
import type { AppError } from '@/types/app-error'

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1'

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — agrega headers de autenticación cuando el backend esté disponible
apiClient.interceptors.request.use((config) => {
  const companyId = import.meta.env.VITE_DEV_COMPANY_ID
  if (companyId) config.headers['X-Company-Id'] = companyId
  return config
})

// Response interceptor — normaliza errores a AppError
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data
    const appError: AppError = {
      originalError: error,
      title: data?.title ?? 'Error inesperado',
      detail: data?.detail ?? data?.message ?? error.message ?? 'Ocurrió un error',
      message: data?.detail ?? data?.message ?? error.message ?? 'Ocurrió un error',
      status: error.response?.status ?? 0,
      errors: data?.errors,
      traceId: data?.traceId,
    }
    return Promise.reject(appError)
  },
)
