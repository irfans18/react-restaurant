import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useOrdersQuery, useUpdateOrderStatusMutation } from '@services/queries/orders'
import type { OrderStatus } from '@models'
import { User, Search, Utensils, Star, CheckCircle2, ArrowRight } from 'lucide-react'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { ReviewFormDialog } from '@components/common/review-form-dialog'
import { useCreateReviewMutation, useMyReviewsQuery, useUpdateReviewMutation } from '@services/queries/reviews'
import { formatCurrency } from '@lib/utils'
import { useAuth } from '@context/auth-context'

const statusFilters: OrderStatus[] = ['preparing', 'on_the_way', 'delivered', 'done', 'cancelled']

const OrdersPage = () => {
  const { user } = useAuth()
  const [status, setStatus] = useState<OrderStatus | 'all'>('done')
  const [searchQuery, setSearchQuery] = useState('')
  const [reviewDialog, setReviewDialog] = useState<{
    open: boolean
    restaurantId: number
    transactionId: string
    reviewId?: number
    defaultValues?: { star?: number; comment?: string }
    mode?: 'create' | 'edit'
  } | null>(null)
  const createReviewMutation = useCreateReviewMutation()
  const updateReviewMutation = useUpdateReviewMutation()
  const updateOrderStatusMutation = useUpdateOrderStatusMutation()

  const { data, isLoading, isFetching } = useOrdersQuery(
    { status: status === 'all' ? undefined : status },
    Boolean(user),
  )

  // Fetch user reviews - only fetch when status is 'done' to optimize
  const { data: reviewsData } = useMyReviewsQuery(
    { limit: 100 }, // Fetch all reviews to match with orders
    Boolean(user) && status === 'done',
  )

  // Create a map of reviews by restaurantId for quick lookup
  // Note: Reviews are matched by restaurantId only since reviews don't include transactionId
  // Reviews have restaurant.id, not restaurantId directly
  const reviewsMap = useMemo(() => {
    const reviews = reviewsData?.reviews ?? []
    type ReviewType = typeof reviews extends (infer U)[] ? U : never
    const map = new Map<number, ReviewType>()
    reviews.forEach((review) => {
      // Reviews have restaurant.id based on the API response structure
      const restaurantId = review.restaurant?.id
      if (restaurantId) {
        // Use restaurantId as key since reviews don't have transactionId
        map.set(restaurantId, review)
      }
    })
    return map
  }, [reviewsData])

  const handleGiveReview = (restaurantId: number, transactionId: string, reviewId?: number, defaultValues?: { star?: number; comment?: string }) => {
    setReviewDialog({
      open: true,
      restaurantId,
      transactionId,
      reviewId,
      defaultValues,
      mode: reviewId ? 'edit' : 'create',
    })
  }

  const handleReviewSubmit = async (payload: Parameters<typeof createReviewMutation.mutateAsync>[0]) => {
    if (reviewDialog?.reviewId && reviewDialog.mode === 'edit') {
      await updateReviewMutation.mutateAsync({
        id: reviewDialog.reviewId,
        payload: {
          star: payload.star,
          comment: payload.comment,
        },
      })
    } else {
      await createReviewMutation.mutateAsync(payload)
    }
    setReviewDialog(null)
  }

  // Get the next status in the progression
  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const statusProgression: Record<OrderStatus, OrderStatus | null> = {
      preparing: 'on_the_way',
      on_the_way: 'delivered',
      delivered: 'done',
      done: null, // Cannot proceed from done
      cancelled: null, // Cannot proceed from cancelled
    }
    return statusProgression[currentStatus] ?? null
  }

  const handleProceedOrder = async (orderId: number, currentStatus: OrderStatus) => {
    const nextStatus = getNextStatus(currentStatus)
    if (nextStatus) {
      await updateOrderStatusMutation.mutateAsync({ id: orderId, status: nextStatus })
    }
  }

  // Filter orders by search query - memoized to prevent unnecessary recalculations
  const orders = useMemo(() => {
    if (!data?.orders) return []
    if (!searchQuery) return data.orders

    const query = searchQuery.toLowerCase()
    return data.orders.filter((order) => {
      return (
        order.transactionId.toLowerCase().includes(query) ||
        order.restaurants?.some(
          (group) =>
            group.restaurant?.name?.toLowerCase().includes(query) ||
            group.items?.some((item) => item.menuName?.toLowerCase().includes(query)),
        )
      )
    })
  }, [data, searchQuery])

  return (
    <>
      <h1 className="mb-6 text-3xl font-display">My Orders</h1>
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11"
          />
        </div>

        {/* Status Filters */}
      <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium text-slate-700">Status</span>
          {statusFilters.map((filter) => {
            const isActive = status === filter
            const displayName =
              filter === 'on_the_way'
                ? 'On the Way'
                : filter.charAt(0).toUpperCase() + filter.slice(1).replace('_', ' ')
            return (
          <Button
            key={filter}
                variant={isActive ? 'default' : 'outline'}
            size="sm"
            onClick={() => setStatus(filter)}
                disabled={isFetching}
                className={
                  isActive
                    ? 'bg-brand-500 text-white hover:bg-brand-600'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }
              >
                {displayName}
          </Button>
            )
          })}
        </div>

        {/* Orders List - Only this section reloads */}
        <div className="relative min-h-[200px]">
          {isLoading ? (
            <LoadingSkeleton rows={5} />
          ) : orders.length === 0 ? (
            <EmptyState title="No orders found" description="Try adjusting your filters or search query." />
          ) : (
            <>
              {isFetching && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-sm">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
              )}
      <div className="space-y-4">
                {orders.map((order) =>
                  order.restaurants?.map((group, groupIndex) => (
                    <div
                      key={`${order.id}-${group.restaurant?.id ?? groupIndex}`}
                      className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft"
                    >
                      {/* Restaurant Header */}
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                          {group.restaurant?.logo ? (
                            <img
                              src={group.restaurant.logo}
                              alt={group.restaurant.name}
                              className="h-full w-full rounded-lg object-cover"
                            />
                          ) : (
                            <User className="h-6 w-6 text-slate-400" />
                          )}
                        </div>
                        <Link
                          to={`/restaurant/${group.restaurant?.id ?? ''}`}
                          className="font-medium text-slate-900 transition-colors hover:text-brand-500"
                        >
                          {group.restaurant?.name ?? 'Unknown Restaurant'}
                        </Link>
                      </div>

                      {/* Order Items */}
                      <div className="space-y-4">
                        {group.items?.map((item, itemIndex) => (
                          <div key={`${item.menuId}-${itemIndex}`} className="flex items-center gap-4">
                            {/* Food Image */}
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100">
                              <Utensils className="h-8 w-8 text-slate-400" />
            </div>

                            {/* Food Details */}
                            <div className="flex-1">
                              <p className="font-medium text-slate-900">{item.menuName}</p>
                              <p className="text-sm text-slate-600">
                                {item.quantity} x {formatCurrency(item.price)}
                              </p>
                            </div>

                            {/* Total */}
                            <div className="text-right">
                              <p className="text-sm text-slate-500">Total</p>
                              <p className="font-semibold text-slate-900">{formatCurrency(item.itemTotal)}</p>
            </div>
          </div>
        ))}
      </div>

                      {/* Payment Summary */}
                      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Subtotal</span>
                          <span className="font-medium text-slate-900">{formatCurrency(order.pricing.subtotal)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Delivery Fee</span>
                          <span className="font-medium text-slate-900">{formatCurrency(order.pricing.deliveryFee)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Service Fee</span>
                          <span className="font-medium text-slate-900">{formatCurrency(order.pricing.serviceFee)}</span>
                        </div>
                        <div className="flex justify-between border-t border-slate-200 pt-2">
                          <span className="font-semibold text-slate-900">Total</span>
                          <span className="text-lg font-bold text-slate-900">{formatCurrency(order.pricing.totalPrice)}</span>
                        </div>
                      </div>

                      {/* Proceed Order Button - Show for orders that can be progressed */}
                      {(() => {
                        const nextStatus = getNextStatus(order.status)
                        if (!nextStatus) return null

                        const nextStatusLabels: Record<OrderStatus, string> = {
                          preparing: 'Mark as On the Way',
                          on_the_way: 'Mark as Delivered',
                          delivered: 'Mark as Done',
                          done: '',
                          cancelled: '',
                        }

                        return (
                          <div className="mt-4 flex justify-end">
                            <Button
                              onClick={() => handleProceedOrder(order.id, order.status)}
                              disabled={updateOrderStatusMutation.isPending}
                              className="bg-brand-500 text-white hover:bg-brand-600"
                            >
                              {nextStatusLabels[order.status]}
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        )
                      })()}

                      {/* Review Section - Only for done orders */}
                      {order.status === 'done' && (() => {
                        // Get restaurantId from order - it's in restaurant.id field
                        const restaurantId = group.restaurant?.id ?? 0
                        // Match review by restaurantId only since reviews don't include transactionId
                        const existingReview = reviewsMap.get(restaurantId)

                        if (existingReview) {
                          return (
                            <div className="mt-4 flex items-center justify-between rounded-lg bg-green-50 p-4">
                              <div className="flex items-center gap-3">
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                <div>
                                  <p className="text-sm font-medium text-green-900">Review Given</p>
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star
                                        key={star}
                                        className={`h-4 w-4 ${
                                          star <= existingReview.star
                                            ? 'fill-amber-400 text-amber-400'
                                            : 'fill-slate-200 text-slate-200'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <Button
                                onClick={() =>
                                  handleGiveReview(restaurantId, order.transactionId, existingReview.id, {
                                    star: existingReview.star,
                                    comment: existingReview.comment,
                                  })
                                }
                                variant="outline"
                                size="sm"
                                className="border-green-300 text-green-700 hover:bg-green-100"
                              >
                                Update Review
                              </Button>
    </div>
                          )
                        }

                        return (
                          <div className="mt-4 flex justify-end">
                            <Button
                              onClick={() => handleGiveReview(restaurantId, order.transactionId)}
                              className="bg-brand-500 text-white hover:bg-brand-600"
                            >
                              Give Review
                            </Button>
                          </div>
                        )
                      })()}
                    </div>
                  )),
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Review Dialog */}
      {reviewDialog && (
        <ReviewFormDialog
          open={reviewDialog.open}
          onOpenChange={(open) => setReviewDialog(open ? reviewDialog : null)}
          restaurantId={reviewDialog.restaurantId}
          transactionId={reviewDialog.transactionId}
          onSubmit={handleReviewSubmit}
          defaultValues={reviewDialog.defaultValues}
          mode={reviewDialog.mode || 'create'}
        />
      )}
    </>
  )
}

export default OrdersPage
