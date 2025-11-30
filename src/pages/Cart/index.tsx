import { useCart } from '@context/cart-context'
import { LoadingSkeleton } from '@components/common/loading-skeleton'
import { EmptyState } from '@components/common/empty-state'
import { Button } from '@components/ui/button'
import { formatCurrency } from '@lib/utils'
import { Link } from 'react-router-dom'

const CartPage = () => {
  const { groups, summary, isLoading, updateItem, removeItem } = useCart()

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
        <EmptyState title="Cart is empty" description="Add meals to your cart to checkout." action={<Button asChild><Link to="/">Browse restaurants</Link></Button>} />
      </div>
    )
  }

  return (
    <div className="space-y-6 px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
      <h1 className="text-3xl font-display">Your Cart</h1>
      {groups.map((group) => (
        <div key={group.restaurant.id} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">{group.restaurant.name}</p>
              <p className="text-sm text-slate-500">{group.items.length} items</p>
            </div>
            <p className="text-lg font-semibold">{formatCurrency(group.subtotal)}</p>
          </div>
          <div className="mt-4 space-y-3">
            {group.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-2xl border border-slate-100 p-3">
                <div>
                  <p className="font-medium">{item.menu.foodName}</p>
                  <p className="text-sm text-slate-500">{formatCurrency(item.menu.price)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (item.quantity <= 1) {
                        removeItem(item.id)
                      } else {
                        updateItem({ id: item.id, quantity: item.quantity - 1 })
                      }
                    }}
                  >
                    -
                  </Button>
                  <span className="w-6 text-center">{item.quantity}</span>
                  <Button size="sm" variant="outline" onClick={() => updateItem({ id: item.id, quantity: item.quantity + 1 })}>
                    +
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => removeItem(item.id)}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
        <div>
          <p className="text-sm text-slate-500">Total</p>
          <p className="text-2xl font-display">{formatCurrency(summary.totalPrice)}</p>
        </div>
        <Button asChild>
          <Link to="/checkout">Checkout</Link>
        </Button>
      </div>
    </div>
  )
}

export default CartPage
