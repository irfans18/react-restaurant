import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Button } from '@components/ui/button'
import { CheckCircle2 } from 'lucide-react'
import { formatCurrency } from '@lib/utils'
import dayjs from 'dayjs'
import logo from '/assets/logo.png'

type SuccessPageLocationState = {
  order: {
    transactionId: string
    paymentMethod: string
    pricing: {
      subtotal: number
      serviceFee: number
      deliveryFee: number
      totalPrice: number
    }
    totalItems: number
    createdAt: string
  }
}

const SuccessPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [orderData, setOrderData] = useState<SuccessPageLocationState['order'] | null>(null)

  useEffect(() => {
    const state = location.state as SuccessPageLocationState | null
    if (state?.order) {
      setOrderData(state.order)
    } else {
      // If no order data, redirect to orders page
      navigate('/my/orders', { replace: true })
    }
  }, [location.state, navigate])

  if (!orderData) {
    return null
  }

  const formattedDate = dayjs(orderData.createdAt).format('D MMMM YYYY, HH:mm')

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-4 py-8">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3">
        <img src={logo} alt="Foody" className="h-10 w-10" />
        <span className="text-2xl font-display font-bold text-neutral-900">Foody</span>
      </div>

      {/* Success Card */}
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        {/* Success Icon */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500">
            <CheckCircle2 className="h-12 w-12 text-white" />
          </div>
        </div>

        {/* Title */}
        <h1 className="mb-2 text-center text-2xl font-bold text-neutral-900">Payment Success</h1>
        <p className="mb-6 text-center text-sm text-neutral-600">Your payment has been successfully processed.</p>

        {/* Payment Details */}
        <div className="space-y-3 border-t border-neutral-200 pt-6">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Date</span>
            <span className="font-medium text-neutral-900">{formattedDate}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Payment Method</span>
            <span className="font-medium text-neutral-900">{orderData.paymentMethod}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Price ({orderData.totalItems} items)</span>
            <span className="font-medium text-neutral-900">{formatCurrency(orderData.pricing.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Delivery Fee</span>
            <span className="font-medium text-neutral-900">{formatCurrency(orderData.pricing.deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">Service Fee</span>
            <span className="font-medium text-neutral-900">{formatCurrency(orderData.pricing.serviceFee)}</span>
          </div>
          <div className="border-t border-dashed border-neutral-300 pt-3">
            <div className="flex justify-between">
              <span className="font-semibold text-neutral-900">Total</span>
              <span className="font-semibold text-neutral-900">{formatCurrency(orderData.pricing.totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Button
          className="mt-6 w-full rounded-full bg-primary-100 text-white hover:bg-primary-100/90"
          onClick={() => navigate('/my/orders')}
        >
          See My Orders
        </Button>
      </div>
    </div>
  )
}

export default SuccessPage

