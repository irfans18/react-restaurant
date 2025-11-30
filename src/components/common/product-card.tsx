import type { MenuItem } from '@models'
import { Card, CardContent } from '@components/ui/card'
import { Button } from '@components/ui/button'
import { formatCurrency } from '@lib/utils'
import { useCart } from '@context/cart-context'
import { Minus, Plus } from 'lucide-react'

type ProductCardProps = {
  item: MenuItem
  restaurantId: number
  onAdd?: (item: MenuItem) => void
}

export const ProductCard = ({ item, restaurantId, onAdd }: ProductCardProps) => {
  const { groups, updateItem, addItem, removeItem } = useCart()
  const restaurantGroup = groups.find((g) => g.restaurant.id === restaurantId)
  const cartItem = restaurantGroup?.items.find((i) => i.menu.id === item.id)
  const quantity = cartItem?.quantity ?? 0

  const handleAdd = () => {
    if (onAdd) {
      onAdd(item)
    } else {
      addItem({
        restaurantId,
        menuId: item.id,
        quantity: 1,
      })
    }
  }

  const handleIncrement = () => {
    if (cartItem) {
      updateItem({
        id: cartItem.id,
        quantity: cartItem.quantity + 1,
      })
    } else {
      handleAdd()
    }
  }

  const handleDecrement = () => {
    if (cartItem) {
      if (cartItem.quantity <= 1) {
        // Remove item if quantity would be 0
        removeItem(cartItem.id)
      } else {
        updateItem({
          id: cartItem.id,
          quantity: cartItem.quantity - 1,
        })
      }
    }
  }

  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
        {item.image ? (
          <img src={item.image} alt={item.foodName} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-neutral-200 text-neutral-400" aria-hidden>
            <span className="text-xs">No image</span>
          </div>
        )}
      </div>
      <CardContent className="space-y-3 p-4">
        <div>
          <p className="font-semibold text-neutral-900 line-clamp-2">{item.foodName}</p>
          <p className="mt-1 text-sm font-semibold text-neutral-900">{formatCurrency(item.price)}</p>
        </div>
        {quantity > 0 ? (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 shrink-0 rounded-full border-neutral-300 p-0 hover:bg-neutral-50"
              onClick={handleDecrement}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="flex-1 text-center text-sm font-semibold text-neutral-900">{quantity}</span>
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 shrink-0 rounded-full border-neutral-300 p-0 hover:bg-neutral-50"
              onClick={handleIncrement}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            className="w-full bg-primary-100 text-white hover:bg-primary-100/90"
            onClick={handleAdd}
          >
            Add
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
