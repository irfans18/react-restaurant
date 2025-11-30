import type { ReactNode } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@components/ui/sheet'
import { Button } from '@components/ui/button'
import { useCart } from '@context/cart-context'
import { formatCurrency } from '@lib/utils'
import { Link } from 'react-router-dom'
import { LoadingSkeleton } from './loading-skeleton'

type CartDrawerProps = {
  children?: ReactNode
}

export const CartDrawer = ({ children }: CartDrawerProps) => {
  const { groups, summary, isLoading } = useCart()

  return (
    <Sheet>
      <SheetTrigger asChild>{children || <Button variant="outline">Cart ({summary.totalItems})</Button>}</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Your cart</SheetTitle>
          <SheetDescription>
            {summary.restaurantCount} restaurants · {summary.totalItems} items
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-4 overflow-y-auto pb-16">
          {isLoading ? (
            <LoadingSkeleton rows={4} />
          ) : groups.length === 0 ? (
            <p className="text-sm text-slate-500">No items yet.</p>
          ) : (
            groups.map((group) => (
              <div key={group.restaurant.id} className="rounded-2xl border border-slate-100 p-4">
                <p className="font-medium">{group.restaurant.name}</p>
                <div className="mt-3 space-y-2 text-sm text-slate-600">
                  {group.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <p>
                        {item.menu.foodName} x {item.quantity}
                      </p>
                      <span className="font-semibold">{formatCurrency(item.itemTotal)}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-right text-sm font-semibold text-slate-900">
                  Subtotal {formatCurrency(group.subtotal)}
                </p>
              </div>
            ))
          )}
        </div>
        <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total</p>
            <p className="text-xl font-semibold">{formatCurrency(summary.totalPrice)}</p>
          </div>
          <div className="flex justify-end">
            {groups.length === 0 ? (
              <Button disabled>Go to cart</Button>
            ) : (
              <Button asChild>
                <Link to="/cart">Go to cart</Link>
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
