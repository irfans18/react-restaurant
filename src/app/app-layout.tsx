import { Outlet, Link } from 'react-router-dom'
import { Navbar } from '@components/common/navbar'
import logo from '/assets/logo.png'
import { Facebook, Instagram, Linkedin, Music } from 'lucide-react'

const AppLayout = () => {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-white">
      <Navbar />
      <main className="flex-1 overflow-x-hidden">
        <Outlet />
      </main>
      <footer className="bg-neutral-900 text-white">
        <div className="container py-12">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img src={logo} alt="Foody" className="h-10 w-10" />
                <span className="text-2xl font-display">Foody</span>
              </div>
              <p className="text-sm text-neutral-300">
                Enjoy homemade flavors & chef's signature dishes, freshly prepared every day. Order online or visit our
                nearest branch.
              </p>
              <div>
                <p className="mb-3 text-sm font-semibold">Follow on Social Media</p>
                <div className="flex gap-3">
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 text-white transition-colors hover:bg-neutral-700"
                  >
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 text-white transition-colors hover:bg-neutral-700"
                  >
                    <Instagram className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 text-white transition-colors hover:bg-neutral-700"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 text-white transition-colors hover:bg-neutral-700"
                  >
                    <Music className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Middle Column */}
            <div>
              <h3 className="mb-4 text-lg font-semibold">Explore</h3>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li>
                  <Link to="/" className="hover:text-white">
                    All Food
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Nearby
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Discount
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Best Seller
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Delivery
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Lunch
                  </Link>
                </li>
              </ul>
            </div>

            {/* Right Column */}
            <div>
              <h3 className="mb-4 text-lg font-semibold">Help</h3>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li>
                  <Link to="/" className="hover:text-white">
                    How to Order
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Payment Methods
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Track My Order
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-neutral-800 py-6 text-center text-sm text-neutral-400">
          © {new Date().getFullYear()} Foody. Crafted for the WPH assignment.
        </div>
      </footer>
    </div>
  )
}

export default AppLayout
