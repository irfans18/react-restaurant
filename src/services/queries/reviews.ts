import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, Review, ReviewPayload } from '@models'

type ReviewQueryParams = {
  page?: number
  limit?: number
  rating?: number
}

type ReviewListResponse = {
  reviews: Review[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  statistics?: Record<string, number>
}

const fetchReviews = async (restaurantId: string, params?: ReviewQueryParams) => {
  const { data } = await apiClient.get<ApiResponse<ReviewListResponse>>(
    `/api/review/restaurant/${restaurantId}`,
    { params },
  )
  return data.data
}

export const useReviewsQuery = (restaurantId?: string, params?: ReviewQueryParams) => {
  return useQuery<ReviewListResponse>({
    queryKey: ['reviews', restaurantId, params],
    queryFn: () => fetchReviews(restaurantId!, params),
    enabled: Boolean(restaurantId),
  })
}

type MyReview = Review & {
  restaurant?: {
    id: number
    name: string
    logo?: string
  }
}

type MyReviewsResponse = {
  reviews: MyReview[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const fetchMyReviews = async (params?: ReviewQueryParams) => {
  const { data } = await apiClient.get<ApiResponse<MyReviewsResponse>>('/api/review/my-reviews', { params })
  return data.data
}

export const useMyReviewsQuery = (params?: ReviewQueryParams, enabled = true) => {
  return useQuery<MyReviewsResponse>({
    queryKey: ['my-reviews', params],
    queryFn: () => fetchMyReviews(params),
    enabled,
  })
}

const createReview = async (payload: ReviewPayload) => {
  const { data } = await apiClient.post<ApiResponse<{ review: Review }>>('/api/review', payload)
  return data.data.review
}

const updateReview = async (id: number, payload: Partial<ReviewPayload>) => {
  const { data } = await apiClient.put<ApiResponse<{ review: Review }>>(`/api/review/${id}`, payload)
  return data.data.review
}

const deleteReview = async (id: number) => {
  await apiClient.delete(`/api/review/${id}`)
  return id
}

export const useCreateReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createReview,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', String(variables.restaurantId)] })
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] })
    },
  })
}

export const useUpdateReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ReviewPayload> }) =>
      updateReview(id, payload),
    onSuccess: (_review, variables) => {
      if ('payload' in variables && variables.payload?.restaurantId) {
        queryClient.invalidateQueries({
          queryKey: ['reviews', String(variables.payload.restaurantId)],
        })
      } else {
        queryClient.invalidateQueries({ queryKey: ['reviews'] })
      }
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] })
    },
  })
}

export const useDeleteReviewMutation = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteReview,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ['reviews'],
      }),
  })
}
