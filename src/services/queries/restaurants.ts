import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, Pagination, Restaurant } from '@models'

export type RestaurantQueryParams = {
  location?: string
  range?: number
  priceMin?: number
  priceMax?: number
  rating?: number
  page?: number
  limit?: number
}

type RestaurantListResponse = {
  restaurants: Restaurant[]
  pagination: Pagination
}

const fetchRestaurants = async (params: RestaurantQueryParams = {}) => {
  const { data } = await apiClient.get<ApiResponse<RestaurantListResponse>>('/api/resto', { params })
  return data.data
}

export const useRestaurantsQuery = (params: RestaurantQueryParams) => {
  return useQuery<RestaurantListResponse>({
    queryKey: ['restaurants', params],
    queryFn: () => fetchRestaurants(params),
    placeholderData: (previousData) => previousData,
  })
}

const fetchRecommended = async () => {
  const { data } = await apiClient.get<ApiResponse<{ recommendations: Restaurant[] }>>(
    '/api/resto/recommended',
  )
  return data.data.recommendations
}

export const useRecommendedRestaurantsQuery = () => {
  return useQuery<Restaurant[]>({
    queryKey: ['restaurants', 'recommended'],
    queryFn: fetchRecommended,
  })
}
