import { createBrowserRouter } from 'react-router-dom'
import AppLayout from './app-layout'
import HomePage from '@pages/Home'
import RestaurantPage from '@pages/Restaurant'
import CartPage from '@pages/Cart'
import CheckoutPage from '@pages/Checkout'
import OrdersPage from '@pages/Orders'
import LoginPage from '@pages/Auth/login'
import RegisterPage from '@pages/Auth/register'
import ProfilePage from '@pages/Profile'
import { ProtectedRoute } from '@components/common/protected-route'

const ErrorElement = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
    <h1 className="text-3xl font-display">Something went wrong</h1>
    <p className="text-slate-600">Please refresh the page or try again later.</p>
  </div>
)

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <ErrorElement />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/restaurant/:id', element: <RestaurantPage /> },
      { path: '/cart', element: <CartPage /> },
      {
        path: '/checkout',
        element: (
          <ProtectedRoute>
            <CheckoutPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/orders',
        element: (
          <ProtectedRoute>
            <OrdersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  {
    path: '/login',
    element: <LoginPage />,
    errorElement: <ErrorElement />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
    errorElement: <ErrorElement />,
  },
])
