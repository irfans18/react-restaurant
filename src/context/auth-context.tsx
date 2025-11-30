import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { apiClient, setAuthToken, setLogoutCallback } from '@services/api/axios'
import type {
  ApiResponse,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '@models'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'

type AuthContextValue = {
  user: User | null
  token: string | null
  isBootstrapping: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => void
  refreshProfile: () => Promise<void>
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const TOKEN_KEY = 'foody_token'

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [isBootstrapping, setIsBootstrapping] = useState(!!token)
  const queryClient = useQueryClient()

  const persistToken = useCallback((value: string | null) => {
    if (value) {
      localStorage.setItem(TOKEN_KEY, value)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
    setAuthToken(value)
    setToken(value)
  }, [])

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await apiClient.get<ApiResponse<User>>('/api/auth/profile')
      setUser(data.data)
    } catch (error) {
      console.error(error)
      persistToken(null)
      setUser(null)
    }
  }, [persistToken])

  useEffect(() => {
    if (token) {
      setAuthToken(token)
      refreshProfile().finally(() => setIsBootstrapping(false))
    } else {
      setIsBootstrapping(false)
    }
  }, [refreshProfile, token])

  const login = useCallback(
    async (payload: LoginPayload) => {
      const { data } = await apiClient.post<ApiResponse<{ user: User; token: string }>>(
        '/api/auth/login',
        payload,
      )
      const nextToken = data.data.token
      persistToken(nextToken)
      setUser(data.data.user)
      toast.success('Welcome back!')
      await queryClient.invalidateQueries()
    },
    [persistToken, queryClient],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const { data } = await apiClient.post<ApiResponse<{ user: User; token: string }>>(
        '/api/auth/register',
        payload,
      )
      const nextToken = data.data.token
      persistToken(nextToken)
      setUser(data.data.user)
      toast.success('Account created!')
      await queryClient.invalidateQueries()
    },
    [persistToken, queryClient],
  )

  const logout = useCallback(() => {
    persistToken(null)
    setUser(null)
    queryClient.clear()
  }, [persistToken, queryClient])

  useEffect(() => {
    setLogoutCallback(logout)
    return () => setLogoutCallback(null)
  }, [logout])

  const updateProfile = useCallback(
    async (payload: UpdateProfilePayload) => {
      const { data } = await apiClient.put<ApiResponse<User>>('/api/auth/profile', payload)
      setUser(data.data)
      // Toast is handled optimistically in the profile page
    },
    [],
  )

  const value = useMemo(
    () => ({ user, token, isBootstrapping, login, register, logout, refreshProfile, updateProfile }),
    [user, token, isBootstrapping, login, register, logout, refreshProfile, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
