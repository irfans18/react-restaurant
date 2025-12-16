import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '@context/cart-context'
import { formatCurrency } from '@lib/utils'
import { Button } from '@components/ui/button'
import type { CartRestaurantGroup } from '@models'

type MobileCartSummaryProps = {
  restaurantId: number
}

export const MobileCartSummary = ({ restaurantId }: MobileCartSummaryProps) => {
  const { groups } = useCart()
  const navigate = useNavigate()

  // Find the cart group for the current restaurant
  const currentRestaurantGroup = useMemo(() => {
    return groups.find((group) => group.restaurant.id === restaurantId)
  }, [groups, restaurantId])

  // Calculate item count and total for this restaurant
  const itemCount = useMemo(() => {
    if (!currentRestaurantGroup) return 0
    return currentRestaurantGroup.items.reduce((sum, item) => sum + item.quantity, 0)
  }, [currentRestaurantGroup])

  const totalPayment = currentRestaurantGroup?.subtotal ?? 0

  // Only show if there are items from this restaurant
  if (!currentRestaurantGroup || itemCount === 0) {
    return null
  }

  const handleCheckout = () => {
    // Selected items: items from this restaurant
    const selectedGroups: CartRestaurantGroup[] = [currentRestaurantGroup]
    // Unselected items: items from other restaurants
    const unselectedGroups: CartRestaurantGroup[] = groups.filter(
      (g) => g.restaurant.id !== restaurantId,
    )
    navigate('/checkout', {
      state: {
        selectedGroups,
        unselectedGroups,
      },
    })
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-white shadow-lg md:hidden">
      <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-4">
        {/* Left Section: Cart Summary */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-neutral-900" />
            <span className="text-sm font-medium text-neutral-900">
              {itemCount} {itemCount === 1 ? 'Item' : 'Items'}
            </span>
          </div>
          <span className="mt-1 text-lg font-bold text-neutral-900">{formatCurrency(totalPayment)}</span>
        </div>

        {/* Right Section: Checkout Button */}
        <Button
          onClick={handleCheckout}
          className="shrink-0 rounded-lg bg-primary-100 px-6 py-3 text-base font-semibold text-white hover:bg-primary-100/90"
        >
          Checkout
        </Button>
      </div>
    </div>
  )
}
