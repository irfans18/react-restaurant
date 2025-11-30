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

const fetchOrders = async (params?: OrdersQueryParams) => {
  const { data } = await apiClient.get<ApiResponse<OrdersResponse>>('/api/order/my-order', { params })
  return data.data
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
