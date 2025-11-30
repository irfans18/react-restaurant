import { useState, useMemo } from 'react'
import { useOrdersQuery } from '@services/queries/orders'
import type { OrderStatus } from '@models'
import { User, Search, Utensils } from 'lucide-react'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { ReviewFormDialog } from '@components/common/review-form-dialog'
import { useCreateReviewMutation } from '@services/queries/reviews'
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
  } | null>(null)
  const createReviewMutation = useCreateReviewMutation()

  const { data, isLoading, isFetching } = useOrdersQuery(
    { status: status === 'all' ? undefined : status },
    Boolean(user),
  )

  const handleGiveReview = (restaurantId: number, transactionId: string) => {
    setReviewDialog({ open: true, restaurantId, transactionId })
  }

  const handleReviewSubmit = async (payload: Parameters<typeof createReviewMutation.mutateAsync>[0]) => {
    await createReviewMutation.mutateAsync(payload)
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
  }, [data?.orders, searchQuery])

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
                        <span className="font-medium text-slate-900">{group.restaurant?.name ?? 'Unknown Restaurant'}</span>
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

                      {/* Give Review Button - Only for done orders */}
                      {order.status === 'done' && (
                        <div className="mt-4 flex justify-end">
                          <Button
                            onClick={() => handleGiveReview(group.restaurant?.id ?? 0, order.transactionId)}
                            className="bg-brand-500 text-white hover:bg-brand-600"
                          >
                            Give Review
                          </Button>
                        </div>
                      )}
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
        />
      )}
    </>
  )
}

export default OrdersPage
