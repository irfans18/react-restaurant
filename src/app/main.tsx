import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { AuthProvider } from '@context/auth-context'
import { FilterProvider } from '@context/filter-context'
import { CartProvider } from '@context/cart-context'
import { Toaster } from 'sonner'
import 'sonner/dist/styles.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})

const Providers = ({ children }: { children: ReactNode }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <FilterProvider>
          <CartProvider>
            {children}
            <Toaster richColors position="top-right" />
          </CartProvider>
        </FilterProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export const AppProviders = () => {
  const app = useMemo(
    () => (
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    ),
    [],
  )

  return app
}
