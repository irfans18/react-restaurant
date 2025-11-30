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

type CartContextValue = {
  groups: CartRestaurantGroup[]
  summary: CartSummary
  isLoading: boolean
  addItem: (payload: CartAddPayload) => Promise<void>
  updateItem: (payload: CartUpdatePayload) => Promise<void>
  removeItem: (id: number) => Promise<void>
  clearCart: () => Promise<void>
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

  const value = useMemo(
    () => ({
      groups: data?.cart ?? emptyCart.cart,
      summary: data?.summary ?? emptyCart.summary,
      isLoading,
      addItem,
      updateItem,
      removeItem,
      clearCart,
    }),
    [addItem, clearCart, data, isLoading, removeItem, updateItem],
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
