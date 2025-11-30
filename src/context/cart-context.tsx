import { createContext, useCallback, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import {
  useAddToCartMutation,
  useCartQuery,
  useClearCartMutation,
  useRemoveCartMutation,
  useUpdateCartMutation,
} from '@services/queries/cart'
import type {
  CartAddPayload,
  CartEnvelope,
  CartRestaurantGroup,
  CartSummary,
  CartUpdatePayload,
} from '@models'
import { useAuth } from './auth-context'
import { toast } from 'sonner'
import { apiClient } from '@services/api/axios'
import type { ApiResponse } from '@models'
import { useQueryClient } from '@tanstack/react-query'

type CartContextValue = {
  groups: CartRestaurantGroup[]
  summary: CartSummary
  isLoading: boolean
  addItem: (payload: CartAddPayload) => Promise<void>
  updateItem: (payload: CartUpdatePayload) => Promise<void>
  removeItem: (id: number) => Promise<void>
  clearCart: () => Promise<void>
  // Silent operations (no toasts)
  removeItemSilent: (id: number) => Promise<void>
  addItemSilent: (payload: CartAddPayload) => Promise<void>
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

const emptyCart: CartEnvelope = {
  cart: [],
  summary: {
    totalItems: 0,
    totalPrice: 0,
    restaurantCount: 0,
  },
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  const { data, isLoading } = useCartQuery(Boolean(token))
  const addMutation = useAddToCartMutation()
  const updateMutation = useUpdateCartMutation()
  const removeMutation = useRemoveCartMutation()
  const clearMutation = useClearCartMutation()

  const addItem = useCallback(
    async (payload: CartAddPayload) => {
      if (!token) {
        toast.error('Please login to add items')
        throw new Error('authentication required')
      }
      // Toast is shown optimistically in the mutation's onMutate
      await addMutation.mutateAsync(payload)
    },
    [addMutation, token],
  )

  const updateItem = useCallback(
    async (payload: CartUpdatePayload) => {
      await updateMutation.mutateAsync(payload)
    },
    [updateMutation],
  )

  const removeItem = useCallback(
    async (id: number) => {
      await removeMutation.mutateAsync(id)
    },
    [removeMutation],
  )

  const clearCart = useCallback(async () => {
    await clearMutation.mutateAsync()
  }, [clearMutation])

  // Silent remove (no toast)
  const removeItemSilent = useCallback(
    async (id: number) => {
      try {
        await apiClient.delete(`/api/cart/${id}`)
        await queryClient.invalidateQueries({ queryKey: ['cart'] })
      } catch (error: unknown) {
        // Handle 404 gracefully - item might already be removed or doesn't exist
        if (
          error instanceof Error &&
          (error.message.includes('404') || error.message.toLowerCase().includes('not found'))
        ) {
          // Item already removed or doesn't exist, just invalidate to sync
          await queryClient.invalidateQueries({ queryKey: ['cart'] })
          return // Don't throw - this is expected in some cases
        }
        // For other errors, log but don't throw to prevent blocking the flow
        // This allows checkout to continue even if some items fail to remove
        console.warn('Failed to remove item silently (non-critical):', id, error)
      }
    },
    [queryClient],
  )

  // Silent add (no toast)
  const addItemSilent = useCallback(
    async (payload: CartAddPayload) => {
      if (!token) {
        throw new Error('authentication required')
      }
      try {
        await apiClient.post<ApiResponse<{ cartItem: unknown }>>('/api/cart', payload)
        await queryClient.invalidateQueries({ queryKey: ['cart'] })
      } catch (error) {
        console.error('Failed to add item silently:', error)
        throw error
      }
    },
    [queryClient, token],
  )

  const value = useMemo(
    () => ({
      groups: data?.cart ?? emptyCart.cart,
      summary: data?.summary ?? emptyCart.summary,
      isLoading,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      removeItemSilent,
      addItemSilent,
    }),
    [addItem, addItemSilent, clearCart, data, isLoading, removeItem, removeItemSilent, updateItem],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
