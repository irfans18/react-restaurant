import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import logo from '/assets/logo.png'
import burger from '/assets/burger.png'

type AuthLayoutProps = {
  children: ReactNode
  title: string
  subtitle: string
}

export const AuthLayout = ({ children, title, subtitle }: AuthLayoutProps) => {
  const location = useLocation()
  const isLogin = location.pathname === '/login'

  return (
    <div className="flex min-h-screen">
      {/* Left side - Food image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src={burger} alt="Delicious food" className="w-full h-full object-cover" />
      </div>

      {/* Right side - Auth form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center bg-white p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img src={logo} alt="Foody" className="h-10 w-10" />
            <span className="text-2xl font-bold text-slate-900">Foody</span>
          </div>

          {/* Welcome message */}
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-slate-900">{title}</h1>
            <p className="text-slate-500">{subtitle}</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 rounded-full bg-slate-100 p-1">
            <Link
              to="/login"
              className={`flex-1 rounded-full px-6 py-2 text-center text-sm font-medium transition-colors ${
                isLogin
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className={`flex-1 rounded-full px-6 py-2 text-center text-sm font-medium transition-colors ${
                !isLogin
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign up
            </Link>
          </div>

          {/* Form content */}
          {children}
        </div>
      </div>
    </div>
  )
}

