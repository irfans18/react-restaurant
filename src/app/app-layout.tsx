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
      <footer className="bg-[#0A0D12] text-white">
        <div className="px-4 py-12 md:px-10 lg:px-[120px]">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img src={logo} alt="Foody" className="h-10 w-10" />
                <span className="text-2xl font-display font-bold text-white">Foody</span>
              </div>
              <p className="text-sm text-neutral-300">
                Enjoy homemade flavors & chef's signature dishes, freshly prepared every day. Order online or visit our
                nearest branch.
              </p>
              <div>
                <p className="mb-3 text-sm font-semibold text-white">Follow on Social Media</p>
                <div className="flex gap-3">
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-transparent text-white transition-colors hover:bg-white/10"
                  >
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-transparent text-white transition-colors hover:bg-white/10"
                  >
                    <Instagram className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-transparent text-white transition-colors hover:bg-white/10"
                  >
                    <Linkedin className="h-5 w-5" />
                  </a>
                  <a
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-transparent text-white transition-colors hover:bg-white/10"
                  >
                    <Music className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Middle Column */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">Explore</h3>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    All Food
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Nearby
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Discount
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Best Seller
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Delivery
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Lunch
                  </Link>
                </li>
              </ul>
            </div>

            {/* Right Column */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-white">Help</h3>
              <ul className="space-y-2 text-sm text-neutral-300">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    How to Order
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Payment Methods
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Track My Order
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-neutral-800 px-4 py-6 text-center text-sm text-neutral-400 md:px-10 lg:px-[120px]">
          © {new Date().getFullYear()} Foody. Crafted for the WPH assignment.
        </div>
      </footer>
    </div>
  )
}

export default AppLayout
