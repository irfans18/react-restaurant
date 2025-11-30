import axios from 'axios'
import type { AxiosError } from 'axios'
import { env } from '@config/config'

let authToken: string | null = null
let logoutCallback: (() => void) | null = null

export const setAuthToken = (token: string | null) => {
  authToken = token
}

export const getAuthToken = () => authToken

export const setLogoutCallback = (callback: (() => void) | null) => {
  logoutCallback = callback
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  if (authToken && config.headers) {
    config.headers.Authorization = `Bearer ${authToken}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (logoutCallback) {
        logoutCallback()
      }
      setAuthToken(null)
    }
    // For 404 errors, include status code in message for easier handling
    const message =
      (error.response?.data as { message?: string })?.message || 
      (error.response?.status === 404 ? '404 Not Found' : error.message) || 
      'Unexpected error'
    return Promise.reject(new Error(message))
  },
)

export const extractErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message
  }
  return 'Something went wrong'
}
