import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '@services/api/axios'
import type { ApiResponse, Review, ReviewPayload } from '@models'
import { toast } from 'sonner'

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
    onMutate: async (payload: ReviewPayload) => {
      // Show success toast immediately (optimistic)
      const toastId = toast.success('Review submitted!')

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['reviews', String(payload.restaurantId)] })
      await queryClient.cancelQueries({ queryKey: ['my-reviews'] })

      // Snapshot previous values for rollback
      const previousReviews = queryClient.getQueryData<ReviewListResponse>([
        'reviews',
        String(payload.restaurantId),
      ])
      const previousMyReviews = queryClient.getQueryData<MyReviewsResponse>(['my-reviews'])

      // Get user from my-reviews query if available, otherwise use placeholder
      const myReviewsData = previousMyReviews
      const userName = myReviewsData?.reviews[0]?.user?.name ?? 'You'
      const userId = myReviewsData?.reviews[0]?.user?.id ?? 0

      // Create optimistic review
      const optimisticReview: Review = {
        id: Date.now(), // Temporary ID
        star: payload.star,
        comment: payload.comment,
        createdAt: new Date().toISOString(),
        user: {
          id: userId,
          name: userName,
        },
        transactionId: payload.transactionId,
        restaurantId: payload.restaurantId,
      }

      // Optimistically update restaurant reviews
      if (previousReviews) {
        const updatedReviews = {
          ...previousReviews,
          reviews: [optimisticReview, ...previousReviews.reviews],
          pagination: {
            ...previousReviews.pagination,
            total: previousReviews.pagination.total + 1,
          },
        }
        queryClient.setQueryData(['reviews', String(payload.restaurantId)], updatedReviews)
      }

      // Optimistically update my reviews
      if (previousMyReviews) {
        const updatedMyReviews = {
          ...previousMyReviews,
          reviews: [
            {
              ...optimisticReview,
              restaurant: undefined, // Will be populated by server
            },
            ...previousMyReviews.reviews,
          ],
          pagination: {
            ...previousMyReviews.pagination,
            total: previousMyReviews.pagination.total + 1,
          },
        }
        queryClient.setQueryData(['my-reviews'], updatedMyReviews)
      }

      return { previousReviews, previousMyReviews, toastId }
    },
    onError: (_err, variables, context) => {
      // Dismiss the optimistic success toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Rollback to previous state on error
      if (context?.previousReviews) {
        queryClient.setQueryData(['reviews', String(variables.restaurantId)], context.previousReviews)
      }
      if (context?.previousMyReviews) {
        queryClient.setQueryData(['my-reviews'], context.previousMyReviews)
      }
      toast.error('Failed to submit review')
    },
    onSuccess: (_data, variables) => {
      // Refetch to get server truth (includes proper IDs and any server-side calculations)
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
    onMutate: async ({ id, payload }) => {
      // Show success toast immediately (optimistic)
      const toastId = toast.success('Review updated!')

      // Cancel outgoing refetches
      const restaurantId = payload.restaurantId
      if (restaurantId) {
        await queryClient.cancelQueries({ queryKey: ['reviews', String(restaurantId)] })
      }
      await queryClient.cancelQueries({ queryKey: ['reviews'] })
      await queryClient.cancelQueries({ queryKey: ['my-reviews'] })

      // Snapshot previous values for rollback
      const previousReviews = restaurantId
        ? queryClient.getQueryData<ReviewListResponse>(['reviews', String(restaurantId)])
        : undefined
      const previousMyReviews = queryClient.getQueryData<MyReviewsResponse>(['my-reviews'])

      // Optimistically update restaurant reviews
      if (previousReviews) {
        const updatedReviews = {
          ...previousReviews,
          reviews: previousReviews.reviews.map((review) =>
            review.id === id
              ? {
                  ...review,
                  star: payload.star ?? review.star,
                  comment: payload.comment ?? review.comment,
                  updatedAt: new Date().toISOString(),
                }
              : review,
          ),
        }
        queryClient.setQueryData(['reviews', String(restaurantId)], updatedReviews)
      }

      // Optimistically update my reviews
      if (previousMyReviews) {
        const updatedMyReviews = {
          ...previousMyReviews,
          reviews: previousMyReviews.reviews.map((review) =>
            review.id === id
              ? {
                  ...review,
                  star: payload.star ?? review.star,
                  comment: payload.comment ?? review.comment,
                  updatedAt: new Date().toISOString(),
                }
              : review,
          ),
        }
        queryClient.setQueryData(['my-reviews'], updatedMyReviews)
      }

      return { previousReviews, previousMyReviews, toastId, restaurantId }
    },
    onError: (_err, _variables, context) => {
      // Dismiss the optimistic success toast
      if (context?.toastId) {
        toast.dismiss(context.toastId)
      }
      // Rollback to previous state on error
      if (context?.restaurantId && context?.previousReviews) {
        queryClient.setQueryData(['reviews', String(context.restaurantId)], context.previousReviews)
      }
      if (context?.previousMyReviews) {
        queryClient.setQueryData(['my-reviews'], context.previousMyReviews)
      }
      toast.error('Failed to update review')
    },
    onSuccess: (_review, variables) => {
      // Refetch to get server truth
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
    onMutate: async (id: number) => {
      // Show success toast immediately (optimistic)
      const toastId = toast.success('Review deleted')

      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['reviews'] })
      await queryClient.cancelQueries({ queryKey: ['my-reviews'] })

      // Snapshot previous values for rollback
      // We need to find which queries contain this review
      const cache = queryClient.getQueryCache()
      const reviewQueries = cache.findAll({ queryKey: ['reviews'] })
      const myReviewQuery = cache.find({ queryKey: ['my-reviews'] })

      const previousStates: Array<{ queryKey: readonly unknown[]; data: unknown }> = []

      // Store previous states for all review queries
      reviewQueries.forEach((query) => {
        const data = query.state.data as ReviewListResponse | undefined
        if (data) {
          previousStates.push({ queryKey: query.queryKey as readonly unknown[], data })
          // Optimistically remove the review
          const updatedData = {
            ...data,
            reviews: data.reviews.filter((review) => review.id !== id),
            pagination: {
              ...data.pagination,
              total: Math.max(0, data.pagination.total - 1),
            },
          }
          queryClient.setQueryData(query.queryKey, updatedData)
        }
      })

      // Store and update my reviews
      const previousMyReviews = myReviewQuery?.state.data as MyReviewsResponse | undefined
      if (previousMyReviews) {
        previousStates.push({ queryKey: ['my-reviews'], data: previousMyReviews })
        const updatedMyReviews = {
          ...previousMyReviews,
          reviews: previousMyReviews.reviews.filter((review) => review.id !== id),
          pagination: {
            ...previousMyReviews.pagination,
            total: Math.max(0, previousMyReviews.pagination.total - 1),
          },
        }
        queryClient.setQueryData(['my-reviews'], updatedMyReviews)
      }

      return { previousStates, toastId }
    },
    onError: (_err, _id, context) => {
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
      toast.error('Failed to delete review')
    },
    onSuccess: () => {
      // Refetch to get server truth
      queryClient.invalidateQueries({
        queryKey: ['reviews'],
      })
      queryClient.invalidateQueries({
        queryKey: ['my-reviews'],
      })
    },
  })
}
