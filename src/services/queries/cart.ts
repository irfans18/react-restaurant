import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type {
  ApiResponse,
  CartAddPayload,
  CartEnvelope,
  CartUpdatePayload,
  RestaurantDetail,
  MenuItem,
  CartMenuItem,
  CartRestaurantGroup,
} from '@models'
import { toast } from 'sonner'

const fetchCart = async () => {
  const { data } = await apiClient.get<ApiResponse<CartEnvelope>>('/api/cart')
  return data.data
}

const addToCart = async (payload: CartAddPayload) => {
  const { data } = await apiClient.post<ApiResponse<{ cartItem: unknown }>>('/api/cart', payload)
  return data.data
}

const updateCart = async ({ id, quantity }: CartUpdatePayload) => {
  const { data } = await apiClient.put<ApiResponse<{ cartItem: unknown }>>(`/api/cart/${id}`, {
    quantity,
  })
  return data.data
}

const removeCartItem = async (id: number) => {
  await apiClient.delete(`/api/cart/${id}`)
  return id
}

const clearCart = async () => {
  await apiClient.delete('/api/cart')
}

export const useCartQuery = (enabled: boolean) => {
  return useQuery<CartEnvelope>({
    queryKey: ['cart'],
    queryFn: fetchCart,
    enabled,
  })
}

// Helper function to recalculate cart summary
const recalculateSummary = (cart: CartRestaurantGroup[]): CartEnvelope['summary'] => {
  const totalItems = cart.reduce((sum, group) => sum + group.items.reduce((s, item) => s + item.quantity, 0), 0)
  const totalPrice = cart.reduce((sum, group) => sum + group.subtotal, 0)
  const restaurantCount = cart.length
  return { totalItems, totalPrice, restaurantCount }
}

// Helper function to find menu from restaurant detail cache
const findMenuFromCache = (
  queryClient: ReturnType<typeof useQueryClient>,
  restaurantId: number,
  menuId: number,
): MenuItem | null => {
  // First, try to get restaurant detail directly by ID
  const cache = queryClient.getQueryCache()
  const queries = cache.findAll({ queryKey: ['restaurant'] })

  for (const query of queries) {
    const queryKey = query.queryKey
    // Check if this query is for the restaurant we're looking for
    const queryId = queryKey[1] as string | undefined
    if (queryId === String(restaurantId)) {
      const data = query.state.data as RestaurantDetail | undefined
      if (data?.menus) {
        const menu = data.menus.find((m) => m.id === menuId)
        if (menu) return menu
      }
    }
  }

  // Fallback: check all restaurant queries by data
  for (const query of queries) {
    const data = query.state.data as RestaurantDetail | undefined
    if (data?.id === restaurantId && data.menus) {
      const menu = data.menus.find((m) => m.id === menuId)
      if (menu) return menu
    }
  }

  return null
}

export const useAddToCartMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addToCart,
    onMutate: async (newItem: CartAddPayload) => {
      // Show success toast immediately (optimistic)
      const toastId = toast.success('Added to cart')

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['cart'] })

      // Snapshot previous value for rollback
      const previousCart = queryClient.getQueryData<CartEnvelope>(['cart'])

      if (previousCart) {
        const quantity = newItem.quantity ?? 1
        const menu = findMenuFromCache(queryClient, newItem.restaurantId, newItem.menuId)

        // Find existing restaurant group
        let existingGroup = previousCart.cart.find((group) => group.restaurant.id === newItem.restaurantId)

        if (existingGroup) {
          // Find existing item in group
          const existingItem = existingGroup.items.find((item) => item.menu.id === newItem.menuId)

          if (existingItem) {
            // Increment quantity of existing item
            existingItem.quantity += quantity
            existingItem.itemTotal = existingItem.menu.price * existingItem.quantity
          } else {
            // Add new item to existing group
            if (menu) {
              const newCartItem: CartMenuItem = {
                id: Date.now(), // Temporary ID, will be replaced by server
                menu: {
                  id: menu.id,
                  foodName: menu.foodName,
                  price: menu.price,
                  type: menu.type,
                  image: menu.image,
                },
                quantity,
                itemTotal: menu.price * quantity,
              }
              existingGroup.items.push(newCartItem)
            } else {
              // If menu not found in cache, we can't do full optimistic update
              // Just increment total items count - server will provide full data
              previousCart.summary.totalItems += quantity
              queryClient.setQueryData(['cart'], previousCart)
              // toastId is already defined at the start of onMutate
              return { previousCart, toastId }
            }
          }

          // Recalculate group subtotal
          existingGroup.subtotal = existingGroup.items.reduce((sum, item) => sum + item.itemTotal, 0)
        } else {
          // Create new restaurant group
          if (menu) {
            const restaurant = queryClient.getQueryData<RestaurantDetail>(['restaurant', String(newItem.restaurantId)])
            const newGroup: CartRestaurantGroup = {
              restaurant: {
                id: newItem.restaurantId,
                name: restaurant?.name ?? '',
                logo: restaurant?.logo,
              },
              items: [
                {
                  id: Date.now(), // Temporary ID
                  menu: {
                    id: menu.id,
                    foodName: menu.foodName,
                    price: menu.price,
                    type: menu.type,
                    image: menu.image,
                  },
                  quantity,
                  itemTotal: menu.price * quantity,
                },
              ],
              subtotal: menu.price * quantity,
            }
            previousCart.cart.push(newGroup)
          } else {
            // If menu not found, just update summary count
            previousCart.summary.totalItems += quantity
            queryClient.setQueryData(['cart'], previousCart)
            // toastId is already defined at the start of onMutate
            return { previousCart, toastId }
          }
        }

        // Recalculate summary
        previousCart.summary = recalculateSummary(previousCart.cart)

        // Optimistically update the cache
        queryClient.setQueryData(['cart'], previousCart)
      }

      return { previousCart, toastId }
    },
    onError: (err, newItem, context) => {
      // Dismiss the optimistic success toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Rollback to previous state on error
      if (context?.previousCart) {
        queryClient.setQueryData(['cart'], context.previousCart)
      }
      toast.error('Failed to add item to cart')
    },
    onSuccess: () => {
      // Refetch to get server truth (includes proper IDs and any server-side calculations)
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useUpdateCartMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateCart,
    onMutate: async ({ id, quantity }) => {
      // Show success toast immediately (optimistic)
      const toastId = toast.success('Cart updated')

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['cart'] })

      // Snapshot previous value for rollback
      const previousCart = queryClient.getQueryData<CartEnvelope>(['cart'])

      if (previousCart) {
        // Find and update item optimistically
        for (const group of previousCart.cart) {
          const item = group.items.find((item) => item.id === id)
          if (item) {
            item.quantity = quantity
            item.itemTotal = item.menu.price * quantity

            // Recalculate group subtotal
            group.subtotal = group.items.reduce((sum, i) => sum + i.itemTotal, 0)
            break
          }
        }

        // Recalculate summary
        previousCart.summary = recalculateSummary(previousCart.cart)

        // Optimistically update the cache
        queryClient.setQueryData(['cart'], previousCart)
      }

      return { previousCart, toastId }
    },
    onError: (err, variables, context) => {
      // Dismiss the optimistic success toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Rollback to previous state on error
      if (context?.previousCart) {
        queryClient.setQueryData(['cart'], context.previousCart)
      }
      toast.error('Failed to update cart item')
    },
    onSuccess: () => {
      // Refetch to get server truth
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useRemoveCartMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: removeCartItem,
    onMutate: async (id: number) => {
      // Show success toast immediately (optimistic)
      const toastId = toast.success('Removed from cart')

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['cart'] })

      // Snapshot previous value for rollback
      const previousCart = queryClient.getQueryData<CartEnvelope>(['cart'])

      if (previousCart) {
        // Find and remove item optimistically
        for (let i = 0; i < previousCart.cart.length; i++) {
          const group = previousCart.cart[i]
          const itemIndex = group.items.findIndex((item) => item.id === id)

          if (itemIndex !== -1) {
            // Remove the item
            group.items.splice(itemIndex, 1)

            // If group is now empty, remove the group
            if (group.items.length === 0) {
              previousCart.cart.splice(i, 1)
            } else {
              // Recalculate group subtotal
              group.subtotal = group.items.reduce((sum, item) => sum + item.itemTotal, 0)
            }
            break
          }
        }

        // Recalculate summary
        previousCart.summary = recalculateSummary(previousCart.cart)

        // Optimistically update the cache
        queryClient.setQueryData(['cart'], previousCart)
      }

      return { previousCart, toastId }
    },
    onError: (err, id, context) => {
      // Dismiss the optimistic success toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Rollback to previous state on error
      if (context?.previousCart) {
        queryClient.setQueryData(['cart'], context.previousCart)
      }
      toast.error('Failed to remove item from cart')
    },
    onSuccess: () => {
      // Refetch to get server truth
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}

export const useClearCartMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: clearCart,
    onMutate: async () => {
      // Show success toast immediately (optimistic)
      const toastId = toast.success('Cart cleared')

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['cart'] })

      // Snapshot previous value for rollback
      const previousCart = queryClient.getQueryData<CartEnvelope>(['cart'])

      // Optimistically clear the cart
      const emptyCart: CartEnvelope = {
        cart: [],
        summary: {
          totalItems: 0,
          totalPrice: 0,
          restaurantCount: 0,
        },
      }
      queryClient.setQueryData(['cart'], emptyCart)

      return { previousCart, toastId }
    },
    onError: (err, variables, context) => {
      // Dismiss the optimistic success toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Rollback to previous state on error
      if (context?.previousCart) {
        queryClient.setQueryData(['cart'], context.previousCart)
      }
      toast.error('Failed to clear cart')
    },
    onSuccess: () => {
      // Refetch to get server truth
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}
