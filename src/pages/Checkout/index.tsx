import { useState, useMemo, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@components/ui/button'
import { useCart } from '@context/cart-context'
import { useCheckoutMutation } from '@services/queries/orders'
import { useNavigate, useLocation } from 'react-router-dom'
import { formatCurrency } from '@lib/utils'
import { toast } from 'sonner'
import { useAuth } from '@context/auth-context'
import { MapPin, Phone, Plus, Minus, Utensils } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import type { CartSummary, CartRestaurantGroup } from '@models'

const schema = z.object({
  paymentMethod: z.string().min(2, 'Payment method is required'),
  deliveryAddress: z.string().min(10, 'Provide a delivery address'),
  notes: z.string().optional(),
})

type CheckoutFormValues = z.infer<typeof schema>

type PaymentMethod = 'BNI' | 'BRI' | 'BCA' | 'Mandiri'

type CheckoutLocationState = {
  selectedGroups?: CartRestaurantGroup[]
  unselectedGroups?: CartRestaurantGroup[]
}

const CheckoutPage = () => {
  const { groups, updateItem, removeItem, removeItemSilent, addItemSilent } = useCart()
  const { user } = useAuth()
  const checkoutMutation = useCheckoutMutation()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BNI')
  const [deliveryAddress, setDeliveryAddress] = useState('JL. Sudirman No. 25, Jakarta Pusat, 10220')
  const [showAddressDialog, setShowAddressDialog] = useState(false)
  const [selectedGroups, setSelectedGroups] = useState<CartRestaurantGroup[]>([])
  const [unselectedGroups, setUnselectedGroups] = useState<CartRestaurantGroup[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      paymentMethod: 'BNI',
      deliveryAddress: 'JL. Sudirman No. 25, Jakarta Pusat, 10220',
      notes: '',
    },
  })

  // Get selected/unselected groups from location state or fallback to all groups
  const locationState = useMemo(() => {
    const state = location.state as CheckoutLocationState | null
    if (state?.selectedGroups && state?.unselectedGroups) {
      return { selectedGroups: state.selectedGroups, unselectedGroups: state.unselectedGroups }
    }
    // Fallback: if no state, treat all items as selected
    return { selectedGroups: groups, unselectedGroups: [] }
  }, [location.state, groups])

  useEffect(() => {
    setSelectedGroups(locationState.selectedGroups)
    setUnselectedGroups(locationState.unselectedGroups)
  }, [locationState])

  // Compute filteredGroups directly from current cart data, filtered by selected restaurant IDs
  // This ensures the payment summary always reflects the current cart state
  const filteredGroups = useMemo(() => {
    if (locationState.selectedGroups.length > 0) {
      // Get restaurant IDs from initially selected groups
      const selectedRestaurantIds = new Set(locationState.selectedGroups.map((g) => g.restaurant.id))
      
      // Filter current cart groups by selected restaurant IDs
      // This ensures we always use the latest cart data (with updated quantities, prices, etc.)
      return groups.filter((g) => selectedRestaurantIds.has(g.restaurant.id))
    }
    return groups
  }, [groups, locationState.selectedGroups])

  // Sync selectedGroups state for unselected items tracking (used during checkout)
  useEffect(() => {
    if (locationState.selectedGroups.length > 0) {
      const selectedRestaurantIds = new Set(locationState.selectedGroups.map((g) => g.restaurant.id))
      const updatedSelectedGroups = groups.filter((g) => selectedRestaurantIds.has(g.restaurant.id))
      setSelectedGroups(updatedSelectedGroups)
      
      // Update unselectedGroups to reflect current cart state
      const updatedUnselectedGroups = groups.filter((g) => !selectedRestaurantIds.has(g.restaurant.id))
      setUnselectedGroups(updatedUnselectedGroups)
    }
  }, [groups, locationState.selectedGroups])

  // Calculate filtered summary
  const filteredSummary = useMemo((): CartSummary => {
    const totalItems = filteredGroups.reduce((sum, group) => {
      return sum + group.items.reduce((itemSum, item) => itemSum + item.quantity, 0)
    }, 0)
    const totalPrice = filteredGroups.reduce((sum, group) => sum + group.subtotal, 0)
    return {
      totalItems,
      totalPrice,
      restaurantCount: filteredGroups.length,
    }
  }, [filteredGroups])

  // Calculate fees (these would typically come from API or config)
  const deliveryFee = 10000
  const serviceFee = 1000
  const totalPrice = filteredSummary.totalPrice + deliveryFee + serviceFee

  const handleQuantityChange = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) return
    updateItem({
      id: itemId,
      quantity: newQuantity,
    })
  }

  const handleIncrement = (itemId: number, currentQuantity: number) => {
    handleQuantityChange(itemId, currentQuantity + 1)
  }

  const handleDecrement = (itemId: number, currentQuantity: number) => {
    if (currentQuantity > 1) {
      handleQuantityChange(itemId, currentQuantity - 1)
    } else {
      // Remove item when quantity reaches 0
      removeItem(itemId)
    }
  }

  const onSubmit = async () => {
    if (!deliveryAddress) {
      toast.error('Please provide a delivery address')
      return
    }

    if (isProcessing) {
      return // Prevent double submission
    }

    setIsProcessing(true) // Optimistic UI: Show loading state immediately

    const paymentMethodName =
      paymentMethod === 'BNI'
        ? 'Bank Negara Indonesia'
        : paymentMethod === 'BRI'
          ? 'Bank Rakyat Indonesia'
          : paymentMethod === 'BCA'
            ? 'Bank Central Asia'
            : 'Mandiri'

    try {
      // Step 1: Remove unselected items silently (no toast)
      const unselectedItemIds: number[] = []
      for (const group of unselectedGroups) {
        for (const item of group.items) {
          unselectedItemIds.push(item.id)
        }
      }

      // Store unselected items data for re-adding later
      const unselectedItemsData: Array<{ restaurantId: number; menuId: number; quantity: number }> = []
      for (const group of unselectedGroups) {
        for (const item of group.items) {
          unselectedItemsData.push({
            restaurantId: group.restaurant.id,
            menuId: item.menu.id,
            quantity: item.quantity,
          })
        }
      }

      // Step 1: Remove unselected items silently (no toast)
      // Remove all unselected items from cart so only selected items remain
      // Handle errors gracefully - items might already be removed
      const removePromises = unselectedItemIds.map((itemId) =>
        removeItemSilent(itemId).catch((error) => {
          // Silently handle errors - item might already be removed
          console.warn('Item might already be removed:', itemId, error)
        }),
      )
      await Promise.all(removePromises)

      // Wait for cart to be fully updated on server before placing order
      // This ensures only selected items are in the cart when checkout happens
      await queryClient.refetchQueries({ queryKey: ['cart'] })

      // Step 2: Place order (now cart only contains selected items)
      // The checkout API will process only the items currently in the cart (selected items)
      const order = await checkoutMutation.mutateAsync({
        paymentMethod: paymentMethodName,
        deliveryAddress,
        notes: form.getValues('notes'),
      })

      // Step 3: Re-add unselected items silently (no toast)
      // Restore unselected items back to cart after successful order
      const addPromises = unselectedItemsData.map((itemData) =>
        addItemSilent(itemData).catch((error) => {
          console.error('Failed to re-add item:', error)
          // Continue even if re-adding fails
        }),
      )
      await Promise.all(addPromises)

      // Step 4: Navigate to success page with order data
      navigate('/success', {
        state: {
          order: {
            transactionId: order.transactionId,
            paymentMethod: paymentMethodName,
            pricing: order.pricing,
            totalItems: filteredSummary.totalItems,
            createdAt: order.createdAt,
          },
        },
        replace: true,
      })
    } catch {
      setIsProcessing(false) // Reset on error
      toast.error('Failed to place order. Please try again.')
      // Try to re-add unselected items if order failed
      if (unselectedGroups.length > 0) {
        for (const group of unselectedGroups) {
          for (const item of group.items) {
            try {
              await addItemSilent({
                restaurantId: group.restaurant.id,
                menuId: item.menu.id,
                quantity: item.quantity,
              })
            } catch (err) {
              console.error('Failed to restore item:', err)
            }
          }
        }
      }
    }
  }

  if (filteredGroups.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
        <p className="text-lg text-neutral-600">Your cart is empty</p>
        <Button asChild>
          <Link to="/cart">Go to Cart</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
      <h1 className="mb-8 text-display-lg font-extrabold text-neutral-900">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
        {/* Left Column: Delivery Address and Cart Items */}
        <div className="space-y-6">
          {/* Delivery Address Card */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-primary-100" />
              <h2 className="text-lg font-semibold text-neutral-900">Delivery Address</h2>
            </div>
            <div className="mt-4 space-y-2">
              <p className="text-neutral-700">{deliveryAddress}</p>
              <div className="flex items-center gap-2 text-neutral-600">
                <Phone className="h-4 w-4" />
                <span>{user?.phone || '0812-3456-7890'}</span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              className="mt-4 rounded-full border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50"
              onClick={() => setShowAddressDialog(true)}
            >
              Change
            </Button>
          </div>

          {/* Cart Items Cards */}
          {filteredGroups.map((group) => (
            <div key={group.restaurant.id} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Utensils className="h-5 w-5 text-primary-100" />
                  <h2 className="text-lg font-semibold text-neutral-900">{group.restaurant.name}</h2>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50"
                  asChild
                >
                  <Link to={`/restaurant/${group.restaurant.id}`}>Add item</Link>
                </Button>
              </div>
              <div className="mt-6 space-y-4">
                {group.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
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
                    <div className="flex-1">
                      <p className="font-medium text-neutral-900">{item.menu.foodName}</p>
                      <p className="mt-1 text-sm font-semibold text-neutral-900">{formatCurrency(item.menu.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-8 w-8 shrink-0 rounded-full border-neutral-300 p-0 hover:bg-neutral-50 disabled:opacity-50"
                        onClick={() => handleDecrement(item.id, item.quantity)}
                        disabled={isProcessing || checkoutMutation.isPending}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center text-sm font-semibold text-neutral-900">{item.quantity}</span>
                      <Button
                        type="button"
                        size="sm"
                        className="h-8 w-8 shrink-0 rounded-full bg-primary-100 p-0 text-white hover:bg-primary-100/90 disabled:opacity-50"
                        onClick={() => handleIncrement(item.id, item.quantity)}
                        disabled={isProcessing || checkoutMutation.isPending}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Payment Section (Sticky) */}
        <div className="lg:sticky lg:top-[120px] lg:h-fit">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            {/* Payment Method Section */}
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">Payment Method</h2>
              <div className="mt-4 space-y-3">
                {(['BNI', 'BRI', 'BCA', 'Mandiri'] as PaymentMethod[]).map((method) => (
                  <label
                    key={method}
                    className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg border-2 p-4 transition-colors ${
                      paymentMethod === method
                        ? 'border-primary-100 bg-primary-50'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Bank Logo */}
                      <div
                        className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg ${
                          method === 'BNI'
                            ? 'bg-red-600'
                            : method === 'BRI'
                              ? 'bg-blue-600'
                              : method === 'BCA'
                                ? 'bg-blue-500'
                                : 'bg-gradient-to-br from-orange-500 to-blue-600'
                        } flex items-center justify-center`}
                      >
                        {method === 'BNI' ? (
                          <div className="relative flex h-full w-full items-center justify-center">
                            <div className="absolute left-1 top-1 h-4 w-4 rounded-sm bg-white"></div>
                            <div className="absolute right-1 bottom-1 h-4 w-4 rounded-sm bg-white"></div>
                          </div>
                        ) : method === 'BRI' ? (
                          <div className="flex h-full w-full items-center justify-center">
                            <div className="h-8 w-8 rounded-full border-2 border-white"></div>
                          </div>
                        ) : method === 'BCA' ? (
                          <div className="flex h-full w-full items-center justify-center">
                            <span className="text-sm font-bold text-white">BCA</span>
                          </div>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <div className="flex flex-col gap-0.5">
                              <div className="h-2 w-6 rounded-sm bg-white"></div>
                              <div className="h-2 w-4 rounded-sm bg-white"></div>
                            </div>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-neutral-900">
                          {method === 'BNI'
                            ? 'Bank Negara Indonesia'
                            : method === 'BRI'
                              ? 'Bank Rakyat Indonesia'
                              : method === 'BCA'
                                ? 'Bank Central Asia'
                                : 'Mandiri'}
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                      className="h-5 w-5 shrink-0 accent-primary-100"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Dashed Separator */}
            <div className="my-6 border-t border-dashed border-neutral-300"></div>

            {/* Payment Summary Section */}
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">Payment Summary</h2>
              <div className="mt-4 space-y-3">
                <div className="flex justify-between text-neutral-700">
                  <span>Price ({filteredSummary.totalItems} items)</span>
                  <span className="font-medium">{formatCurrency(filteredSummary.totalPrice)}</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Delivery Fee</span>
                  <span className="font-medium">{formatCurrency(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-neutral-700">
                  <span>Service Fee</span>
                  <span className="font-medium">{formatCurrency(serviceFee)}</span>
                </div>
                <div className="border-t border-neutral-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-neutral-900">Total</span>
                    <span className="text-lg font-semibold text-neutral-900">{formatCurrency(totalPrice)}</span>
                  </div>
                </div>
              </div>
              <Button
                type="button"
                className="mt-6 w-full rounded-full bg-primary-100 text-white hover:bg-primary-100/90 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={onSubmit}
                disabled={isProcessing || checkoutMutation.isPending}
              >
                {isProcessing || checkoutMutation.isPending ? 'Processing...' : 'Buy'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Address Change Dialog */}
      {showAddressDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <h3 className="text-lg font-semibold text-neutral-900">Change Delivery Address</h3>
            <textarea
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="mt-4 w-full rounded-lg border border-neutral-300 p-3"
              rows={4}
              placeholder="Enter delivery address"
            />
            <div className="mt-4 flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setShowAddressDialog(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="flex-1 bg-primary-100 text-white hover:bg-primary-100/90"
                onClick={() => {
                  form.setValue('deliveryAddress', deliveryAddress)
                  setShowAddressDialog(false)
                }}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CheckoutPage
