import { useEffect, useState, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@components/ui/button'
import { CartDrawer } from './cart-drawer'
import { useAuth } from '@context/auth-context'
import { User, ShoppingBag } from 'lucide-react'
import { useCart } from '@context/cart-context'
import logo from '/assets/logo.png'

export const Navbar = () => {
  const { user } = useAuth()
  const { summary } = useCart()
  const location = useLocation()
  const [isScrolled, setIsScrolled] = useState(false)

  // Check if we're on the home page (only page with hero image that needs transparent navbar)
  const isHomePage = useMemo(() => location.pathname === '/', [location.pathname])

  useEffect(() => {
    // Only track scroll for home page
    if (!isHomePage) {
      // For non-home pages, always show white background - no need to track scroll
      return
    }

    // For home page, check scroll position
    const checkScroll = () => {
      const scrollPosition = window.scrollY
      setIsScrolled(scrollPosition > 20)
    }

    // Check immediately on mount and location change
    checkScroll()

    // Also listen for scroll events
    window.addEventListener('scroll', checkScroll)
    return () => window.removeEventListener('scroll', checkScroll)
  }, [location.pathname, isHomePage]) // Re-check when location changes

  // On home page: show transparent when at top, white when scrolled
  // On all other pages (detail, cart, checkout, orders, profile, etc.): always show white background with dark text
  // This matches the detail page behavior for all non-home pages
  // Calculate directly from location - for non-home pages, always true regardless of scroll state
  const shouldShowWhiteBackground = useMemo(() => {
    // For non-home pages, always show white background
    if (!isHomePage) {
      return true
    }
    // For home page, depend on scroll state
    return isScrolled
  }, [isHomePage, isScrolled])

  const headerClasses = `fixed top-0 z-40 w-full transition-all duration-300 ${
    shouldShowWhiteBackground
      ? 'bg-white border-b border-neutral-200 shadow-sm'
      : 'bg-transparent border-b border-transparent'
  }`

  const textColorClasses = shouldShowWhiteBackground ? 'text-neutral-900' : 'text-white'
  const textHoverClasses = shouldShowWhiteBackground ? 'hover:text-neutral-600' : 'hover:text-neutral-300'

  return (
    <header key={location.pathname} className={headerClasses}>
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-10 lg:px-[120px]">
        <Link to="/" className={`flex shrink-0 items-center gap-3 ${textColorClasses}`}>
          <img src={logo} alt="Foody" className="h-10 w-10" />
          <span className="text-2xl font-display font-bold">Foody</span>
        </Link>
        <div className="flex shrink-0 items-center gap-4">
          {user ? (
            <>
              <CartDrawer>
                <button
                  className={`relative flex items-center transition-colors ${textColorClasses} ${textHoverClasses}`}
                >
                  <ShoppingBag className="h-6 w-6" />
                  {summary.totalItems > 0 && (
                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-white">
                      {summary.totalItems > 9 ? '9+' : summary.totalItems}
                    </span>
                  )}
                </button>
              </CartDrawer>
              <Link
                to="/my/profile"
                className={`flex items-center gap-2 transition-colors ${textColorClasses} ${textHoverClasses}`}
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    shouldShowWhiteBackground ? 'bg-neutral-200' : 'bg-neutral-800'
                  }`}
                >
                  <User className="h-5 w-5" />
                </div>
                <span className="font-medium">{user.name}</span>
              </Link>
            </>
          ) : (
            <>
              <Button
                className={`rounded-full border transition-all ${
                  shouldShowWhiteBackground
                    ? 'bg-primary-100 hover:bg-primary-100/90 text-white border-primary-100'
                    : 'bg-primary-100 hover:bg-primary-100/90 text-white border-white/20'
                }`}
                asChild
              >
                <Link to="/login">Sign in</Link>
              </Button>
              <Button
                className={`rounded-full border transition-all ${
                  shouldShowWhiteBackground
                    ? 'bg-white hover:bg-neutral-50 text-neutral-900 border-neutral-300'
                    : 'bg-white hover:bg-white/90 text-neutral-900 border-neutral-300'
                }`}
                asChild
              >
                <Link to="/register">Sign up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
