export const env = {
  API_URL: import.meta.env.VITE_API_URL as string | undefined,
  DEV_COMPANY_ID: import.meta.env.VITE_DEV_COMPANY_ID as string | undefined,
  IS_STANDALONE: import.meta.env.VITE_STANDALONE === 'true',
} as const
