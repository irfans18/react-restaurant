import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@components/ui/button'
import { Input } from '@components/ui/input'
import { Textarea } from '@components/ui/textarea'
import { useCart } from '@context/cart-context'
import { useCheckoutMutation } from '@services/queries/orders'
import { useNavigate } from 'react-router-dom'
import { formatCurrency } from '@lib/utils'
import { toast } from 'sonner'

const schema = z.object({
  paymentMethod: z.string().min(2, 'Payment method is required'),
  deliveryAddress: z.string().min(10, 'Provide a delivery address'),
  notes: z.string().optional(),
})

type CheckoutFormValues = z.infer<typeof schema>

const CheckoutPage = () => {
  const { summary, groups } = useCart()
  const checkoutMutation = useCheckoutMutation()
  const navigate = useNavigate()
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      paymentMethod: 'Bank Transfer',
      deliveryAddress: '',
      notes: '',
    },
  })

  const onSubmit = async (values: CheckoutFormValues) => {
    await checkoutMutation.mutateAsync(values)
    toast.success('Order placed successfully')
    navigate('/orders')
  }

  return (
    <div className="grid gap-8 px-4 py-8 pt-[120px] md:px-10 lg:px-[120px] lg:grid-cols-[2fr_1fr]">
      <section className="space-y-6">
        <h1 className="text-3xl font-display">Checkout</h1>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div>
            <label className="text-sm font-medium">Payment Method</label>
            <Input {...form.register('paymentMethod')} />
            {form.formState.errors.paymentMethod && (
              <p className="text-sm text-red-500">{form.formState.errors.paymentMethod.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Delivery Address</label>
            <Textarea rows={4} {...form.register('deliveryAddress')} />
            {form.formState.errors.deliveryAddress && (
              <p className="text-sm text-red-500">{form.formState.errors.deliveryAddress.message}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Notes</label>
            <Textarea rows={3} {...form.register('notes')} />
          </div>
          <Button type="submit" disabled={checkoutMutation.isPending}>
            {checkoutMutation.isPending ? 'Processing...' : 'Place order'}
          </Button>
        </form>
      </section>
      <aside className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
        <h2 className="text-xl font-display">Order Summary</h2>
        <div className="mt-4 space-y-2 text-sm text-slate-600">
          {groups.map((group) => (
            <div key={group.restaurant.id}>
              <p className="font-medium">{group.restaurant.name}</p>
              {group.items.map((item) => (
                <p key={item.id}>
                  {item.menu.foodName} × {item.quantity} · {formatCurrency(item.itemTotal)}
                </p>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between">
            <span>Items</span>
            <span>{summary.totalItems}</span>
          </div>
          <div className="flex justify-between font-semibold text-lg">
            <span>Total</span>
            <span>{formatCurrency(summary.totalPrice)}</span>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default CheckoutPage
