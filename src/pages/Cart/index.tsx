import { useCart } from '@context/cart-context'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { Button } from '@components/ui/button'
import { formatCurrency } from '@lib/utils'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Minus, Utensils, ChevronRight } from 'lucide-react'
import type { CartRestaurantGroup } from '@models'

const CartPage = () => {
  const { groups, isLoading, updateItem, removeItem } = useCart()
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
        <LoadingSkeleton rows={5} />
      </div>
    )
  }

  if (groups.length === 0) {
    return (
      <div className="px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
        <EmptyState
          title="Cart is empty"
          description="Add meals to your cart to checkout."
          action={
            <Button asChild>
              <Link to="/">Browse restaurants</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const handleIncrement = (itemId: number, currentQuantity: number) => {
    updateItem({ id: itemId, quantity: currentQuantity + 1 })
  }

  const handleDecrement = (itemId: number, currentQuantity: number) => {
    if (currentQuantity > 1) {
      updateItem({ id: itemId, quantity: currentQuantity - 1 })
    } else {
      removeItem(itemId)
    }
  }

  return (
    <div className="space-y-6 px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
      <h1 className="text-display-lg font-extrabold text-neutral-900">My Cart</h1>

      {groups.map((group) => (
        <div key={group.restaurant.id} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          {/* Restaurant Header */}
          <Link
            to={`/restaurant/${group.restaurant.id}`}
            className="flex items-center justify-between mb-6 group"
          >
            <div className="flex items-center gap-3">
              <Utensils className="h-5 w-5 text-primary-100" />
              <h2 className="text-lg font-semibold text-neutral-900 group-hover:text-primary-100 transition-colors">
                {group.restaurant.name}
              </h2>
            </div>
            <ChevronRight className="h-5 w-5 text-neutral-400 group-hover:text-primary-100 transition-colors" />
          </Link>

          {/* Food Items */}
          <div className="space-y-0">
            {group.items.map((item, index) => (
              <div key={item.id}>
                <div className="flex items-center gap-4 py-4">
                  {/* Food Image */}
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                    {item.menu.image ? (
                      <img
                        src={item.menu.image}
                        alt={item.menu.foodName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-neutral-200 text-neutral-400">
                        <Utensils className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  {/* Food Name and Price */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-neutral-900 truncate">{item.menu.foodName}</p>
                    <p className="mt-1 text-sm font-semibold text-neutral-900">{formatCurrency(item.menu.price)}</p>
                  </div>

                  {/* Quantity Selector */}
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-8 w-8 shrink-0 rounded-full border-neutral-300 bg-white p-0 text-primary-100 hover:bg-neutral-50 hover:border-primary-100"
                      onClick={() => handleDecrement(item.id, item.quantity)}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center text-sm font-semibold text-neutral-900 border border-neutral-300 rounded-full py-1 bg-white">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 w-8 shrink-0 rounded-full bg-primary-100 p-0 text-white hover:bg-primary-100/90"
                      onClick={() => handleIncrement(item.id, item.quantity)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Dashed Separator (except for last item) */}
                {index < group.items.length - 1 && (
                  <div className="border-t border-dashed border-neutral-300"></div>
                )}
              </div>
            ))}
          </div>

          {/* Total and Checkout Button */}
          <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4">
            <div>
              <p className="text-sm text-neutral-600">Total</p>
              <p className="mt-1 text-lg font-semibold text-neutral-900">{formatCurrency(group.subtotal)}</p>
            </div>
            <Button
              className="rounded-full bg-primary-100 text-white hover:bg-primary-100/90"
              onClick={() => {
                // Selected items: items from this restaurant
                const selectedGroups: CartRestaurantGroup[] = [group]
                // Unselected items: items from other restaurants
                const unselectedGroups: CartRestaurantGroup[] = groups.filter(
                  (g) => g.restaurant.id !== group.restaurant.id,
                )
                navigate('/checkout', {
                  state: {
                    selectedGroups,
                    unselectedGroups,
                  },
                })
              }}
            >
              Checkout
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default CartPage
