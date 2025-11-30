import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { MapPin, FileText, LogOut, User } from 'lucide-react'
import { useAuth } from '@context/auth-context'

export const MyAccountLayout = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!user) return null

  const isActive = (path: string) => {
    if (path === '/my/profile') {
      return location.pathname === '/my/profile' || location.pathname === '/my'
    }
    return location.pathname === path || location.pathname.startsWith(path + '/')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pt-[120px] md:px-10 lg:px-[120px]">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Left Sidebar */}
        <div className="lg:col-span-1">
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-soft">
            <div className="flex flex-col items-center gap-4 pb-6">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
                <User className="h-10 w-10 text-slate-600" />
              </div>
              <div className="text-center">
                <p className="font-medium text-slate-900">{user.name}</p>
              </div>
            </div>
            <nav className="space-y-2">
              <Link
                to="/checkout"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-slate-700 transition-colors hover:bg-slate-50"
              >
                <MapPin className="h-5 w-5" />
                <span>Delivery Address</span>
              </Link>
              <Link
                to="/my/profile"
                className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors hover:bg-slate-50 ${
                  isActive('/my/profile')
                    ? 'text-brand-500'
                    : 'text-slate-700'
                }`}
              >
                <User className={`h-5 w-5 ${isActive('/my/profile') ? 'text-brand-500' : ''}`} />
                <span className={isActive('/my/profile') ? 'text-brand-500' : ''}>Profile</span>
              </Link>
              <Link
                to="/my/orders"
                className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-colors hover:bg-slate-50 ${
                  isActive('/my/orders')
                    ? 'text-brand-500'
                    : 'text-slate-700'
                }`}
              >
                <FileText className={`h-5 w-5 ${isActive('/my/orders') ? 'text-brand-500' : ''}`} />
                <span className={isActive('/my/orders') ? 'text-brand-500' : ''}>My Orders</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </div>

        {/* Right Column - Content */}
        <div className="lg:col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

