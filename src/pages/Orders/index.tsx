import { useState } from 'react'
import { useOrdersQuery } from '@services/queries/orders'
import type { OrderStatus } from '@models'
import { Button } from '@components/ui/button'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { formatCurrency } from '@lib/utils'
import { useAuth } from '@context/auth-context'

const statusFilters: (OrderStatus | 'all')[] = ['all', 'preparing', 'on_the_way', 'delivered', 'done']

const OrdersPage = () => {
  const [status, setStatus] = useState<(typeof statusFilters)[number]>('all')
  const { user } = useAuth()
  const { data, isLoading } = useOrdersQuery(
    { status: status === 'all' ? undefined : status },
    Boolean(user),
  )

  if (isLoading) {
    return (
      <div className="px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
        <LoadingSkeleton rows={5} />
      </div>
    )
  }

  const orders = data?.orders ?? []

  if (orders.length === 0) {
    return (
      <div className="px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
        <EmptyState title="No orders yet" description="Place your first order to see it here." />
      </div>
    )
  }

  return (
    <div className="space-y-6 px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
      <div className="flex flex-wrap items-center gap-3">
        {statusFilters.map((filter) => (
          <Button
            key={filter}
            variant={status === filter ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setStatus(filter)}
          >
            {filter.replace('_', ' ')}
          </Button>
        ))}
      </div>
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">#{order.transactionId}</p>
                <p className="text-lg font-semibold capitalize">{order.status.replace('_', ' ')}</p>
              </div>
              <p className="text-lg font-semibold">{formatCurrency(order.pricing.totalPrice)}</p>
            </div>
            <div className="mt-4 text-sm text-slate-600">
              {order.restaurants.map((group) => (
                <p key={group.restaurant.id}>
                  {group.restaurant.name} · {group.items.length} items
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default OrdersPage
