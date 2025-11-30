import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, RestaurantDetail } from '@models'

export type RestaurantDetailParams = {
  limitMenu?: number
  limitReview?: number
}

const fetchRestaurantDetail = async (id: string, params?: RestaurantDetailParams) => {
  const { data } = await apiClient.get<ApiResponse<RestaurantDetail>>(`/api/resto/${id}`, { params })
  return data.data
}

export const useRestaurantDetailQuery = (id?: string, params?: RestaurantDetailParams) => {
  return useQuery<RestaurantDetail>({
    queryKey: ['restaurant', id, params],
    queryFn: () => fetchRestaurantDetail(id!, params),
    enabled: Boolean(id),
  })
}
