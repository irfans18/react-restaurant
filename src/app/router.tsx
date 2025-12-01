import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from './app-layout'
import HomePage from '@pages/Home'
import RestaurantPage from '@pages/Restaurant'
import CartPage from '@pages/Cart'
import CheckoutPage from '@pages/Checkout'
import OrdersPage from '@pages/Orders'
import CategoryPage from '@pages/Category'
import LoginPage from '@pages/Auth/login'
import RegisterPage from '@pages/Auth/register'
import ProfilePage from '@pages/Profile'
import SuccessPage from '@pages/Success'
import { ProtectedRoute } from '@components/common/protected-route'
import { MyAccountLayout } from '@components/common/my-account-layout'
import ErrorElement from '@components/common/error-element'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <ErrorElement />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/category', element: <CategoryPage /> },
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
        path: '/my',
        element: (
          <ProtectedRoute>
            <MyAccountLayout />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            element: <Navigate to="/my/profile" replace />,
          },
          {
            path: 'profile',
            element: <ProfilePage />,
          },
          {
            path: 'orders',
            element: <OrdersPage />,
          },
        ],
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
  {
    path: '/success',
    element: <SuccessPage />,
    errorElement: <ErrorElement />,
  },
])
