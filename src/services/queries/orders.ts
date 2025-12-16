import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, CheckoutPayload, Order, OrderStatus, CartEnvelope } from '@models'
import { toast } from 'sonner'

type OrdersQueryParams = {
  status?: OrderStatus
  page?: number
  limit?: number
}

type OrdersResponse = {
  orders: Order[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

type ApiOrderRestaurantGroup = {
  restaurantId: number
  restaurantName: string
  items: Array<{
    menuId: number
    menuName: string
    price: number
    quantity: number
    itemTotal: number
  }>
  subtotal: number
}

type ApiOrder = {
  id: number
  transactionId: string
  status: OrderStatus
  paymentMethod: string
  pricing: {
    subtotal: number
    serviceFee: number
    deliveryFee: number
    totalPrice: number
  }
  restaurants: ApiOrderRestaurantGroup[]
  createdAt: string
  updatedAt?: string
}

type ApiOrdersResponse = {
  orders: ApiOrder[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const fetchOrders = async (params?: OrdersQueryParams) => {
  const { data } = await apiClient.get<ApiResponse<ApiOrdersResponse>>('/api/order/my-order', { params })
  
  // Transform API response to match our Order type
  const transformedOrders: Order[] = data.data.orders.map((apiOrder) => ({
    id: apiOrder.id,
    transactionId: apiOrder.transactionId,
    status: apiOrder.status,
    paymentMethod: apiOrder.paymentMethod,
    pricing: apiOrder.pricing,
    restaurants: (apiOrder.restaurants ?? []).map((group) => ({
      restaurant: {
        id: group.restaurantId ?? 0,
        name: group.restaurantName ?? 'Unknown Restaurant',
        logo: undefined, // API doesn't return logo in orders
      },
      items: (group.items ?? []).map((item) => ({
        menuId: item.menuId,
        menuName: item.menuName,
        price: item.price,
        quantity: item.quantity,
        itemTotal: item.itemTotal,
      })),
      subtotal: group.subtotal ?? 0,
    })),
    createdAt: apiOrder.createdAt,
    updatedAt: apiOrder.updatedAt,
  }))

  return {
    orders: transformedOrders,
    pagination: data.data.pagination,
  }
}

export const useOrdersQuery = (params?: OrdersQueryParams, enabled = false) => {
  return useQuery<OrdersResponse>({
    queryKey: ['orders', params],
    queryFn: () => fetchOrders(params),
    enabled,
  })
}

const checkout = async (payload: CheckoutPayload) => {
  const { data } = await apiClient.post<ApiResponse<{ transaction: Order }>>('/api/order/checkout', payload)
  return data.data.transaction
}

export const useCheckoutMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: checkout,
    onMutate: async (payload: CheckoutPayload) => {
      // Show loading toast (not success yet - we'll show success on actual success)
      const toastId = toast.loading('Placing your order...')

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['cart'] })
      await queryClient.cancelQueries({ queryKey: ['orders'] })

      // Snapshot previous cart for reference (but don't clear it yet)
      const previousCart = queryClient.getQueryData<CartEnvelope>(['cart'])

      // Get current orders to optimistically add the new order
      const previousOrders = queryClient.getQueryData<OrdersResponse>(['orders'])

      // Create optimistic order (will be replaced by server response)
      if (previousCart && previousCart.cart.length > 0) {
        // Calculate fees (matching checkout page logic)
        const deliveryFee = 10000
        const serviceFee = 1000
        const subtotal = previousCart.summary.totalPrice
        const totalPrice = subtotal + deliveryFee + serviceFee

        const optimisticOrder: Order = {
          id: Date.now(), // Temporary ID
          transactionId: `TEMP-${Date.now()}`,
          status: 'preparing',
          paymentMethod: payload.paymentMethod,
          pricing: {
            subtotal,
            serviceFee,
            deliveryFee,
            totalPrice,
          },
          restaurants: previousCart.cart.map((group) => ({
            restaurant: group.restaurant,
            items: group.items.map((item) => ({
              menuId: item.menu.id,
              menuName: item.menu.foodName,
              price: item.menu.price,
              quantity: item.quantity,
              itemTotal: item.itemTotal,
            })),
            subtotal: group.subtotal,
          })),
          createdAt: new Date().toISOString(),
        }

        // Optimistically add order to the list
        if (previousOrders) {
          const updatedOrders = {
            ...previousOrders,
            orders: [optimisticOrder, ...previousOrders.orders],
            pagination: {
              ...previousOrders.pagination,
              total: previousOrders.pagination.total + 1,
            },
          }
          queryClient.setQueryData(['orders'], updatedOrders)
        }
      }

      return { previousCart, previousOrders, toastId }
    },
    onError: (_err, _variables, context) => {
      // Dismiss the loading toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Rollback optimistic order updates on error
      if (context?.previousOrders) {
        queryClient.setQueryData(['orders'], context.previousOrders)
      }
      // Cart stays as is on error (no rollback needed since we didn't clear it)
      toast.error('Failed to place order')
    },
    onSuccess: (_data, _variables, context) => {
      // Dismiss loading toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Show success toast
      toast.success('Order placed successfully!')
      
      // Now clear the cart after successful order placement
      // This ensures users don't see empty cart state during processing
      const emptyCart: CartEnvelope = {
        cart: [],
        summary: {
          totalItems: 0,
          totalPrice: 0,
          restaurantCount: 0,
        },
      }
      queryClient.setQueryData(['cart'], emptyCart)
      
      // Refetch to get server truth (includes proper IDs and any server-side calculations)
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

const updateOrderStatus = async (id: number, status: OrderStatus) => {
  const { data } = await apiClient.put<ApiResponse<{ order: ApiOrder }>>(`/api/order/${id}/status`, { status })
  
  // Transform API response to match our Order type
  const apiOrder = data.data.order
  const transformedOrder: Order = {
    id: apiOrder.id,
    transactionId: apiOrder.transactionId,
    status: apiOrder.status,
    paymentMethod: apiOrder.paymentMethod,
    pricing: apiOrder.pricing,
    restaurants: (apiOrder.restaurants ?? []).map((group) => ({
      restaurant: {
        id: group.restaurantId ?? 0,
        name: group.restaurantName ?? 'Unknown Restaurant',
        logo: undefined,
      },
      items: (group.items ?? []).map((item) => ({
        menuId: item.menuId,
        menuName: item.menuName,
        price: item.price,
        quantity: item.quantity,
        itemTotal: item.itemTotal,
      })),
      subtotal: group.subtotal ?? 0,
    })),
    createdAt: apiOrder.createdAt,
    updatedAt: apiOrder.updatedAt,
  }
  
  return transformedOrder
}

export const useUpdateOrderStatusMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) => updateOrderStatus(id, status),
    onMutate: async ({ id, status }) => {
      // Show success toast immediately (optimistic)
      const statusMessages: Record<OrderStatus, string> = {
        preparing: 'Order marked as preparing',
        on_the_way: 'Order is on the way!',
        delivered: 'Order has been delivered',
        done: 'Order completed',
        cancelled: 'Order cancelled',
      }
      const toastId = toast.success(statusMessages[status])

      // Cancel outgoing refetches for all order queries
      await queryClient.cancelQueries({ queryKey: ['orders'] })

      // Get all order queries from cache to update optimistically
      const queryCache = queryClient.getQueryCache()
      const orderQueries = queryCache.findAll({ queryKey: ['orders'] })

      // Store previous states for rollback
      const previousStates: Array<{ queryKey: unknown[]; data: unknown }> = []

      orderQueries.forEach((query) => {
        const previousData = query.state.data as OrdersResponse | undefined
        if (previousData) {
          previousStates.push({ queryKey: [...query.queryKey], data: previousData })

          // Find and optimistically update the order
          const updatedOrders = previousData.orders.map((order) =>
            order.id === id
              ? {
                  ...order,
                  status,
                  updatedAt: new Date().toISOString(),
                }
              : order,
          )

          // Update the query data optimistically
          queryClient.setQueryData(query.queryKey, {
            ...previousData,
            orders: updatedOrders,
          })
        }
      })

      return { previousStates, toastId }
    },
    onError: (_err, _variables, context) => {
      // Dismiss the optimistic success toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }

      // Rollback to previous state on error
      if (context?.previousStates) {
        context.previousStates.forEach(({ queryKey, data }) => {
          queryClient.setQueryData(queryKey, data)
        })
      }

      toast.error('Failed to update order status')
    },
    onSuccess: () => {
      // Refetch to get server truth
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}
