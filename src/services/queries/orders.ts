import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, CheckoutPayload, Order, OrderStatus } from '@models'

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}
