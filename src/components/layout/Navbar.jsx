import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  const userLinks = [
    { to: '/dashboard', label: '📊 Dashboard' },
    { to: '/bookings',  label: '📋 My Bookings' },
    { to: '/payments',  label: '💳 Payments' },
    { to: '/profile',   label: '👤 Profile' },
  ]

  return (
    <nav className="bg-dark text-white sticky top-0 z-50 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Brand */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="text-2xl">🚗</span>
          <span>Drive<span className="text-primary">India</span></span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/vehicles" className="text-gray-300 hover:text-white transition-colors font-medium">
            Browse Vehicles
          </Link>
          {isAdmin && (
            <Link to="/admin" className="text-primary font-semibold hover:text-primary-600 transition-colors">
              Admin Panel
            </Link>
          )}

          {user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 bg-dark-800 px-4 py-2 rounded-xl hover:bg-dark-900 transition-colors"
              >
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold text-sm">
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <span className="font-medium">{user.name}</span>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50"
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  {userLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary transition-colors"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <div className="border-t border-gray-100">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      🚪 Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="font-medium text-gray-300 hover:text-white transition-colors">Login</Link>
              <Link to="/register" className="btn-primary !py-2 !px-5 text-sm">Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d={mobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-dark-800 border-t border-gray-700 px-4 py-4 space-y-2">
          <Link to="/vehicles" className="block py-2 hover:text-primary transition-colors">Browse Vehicles</Link>
          {user ? (
            <>
              {userLinks.map((l) => (
                <Link key={l.to} to={l.to} className="block py-2 hover:text-primary transition-colors">
                  {l.label}
                </Link>
              ))}
              {isAdmin && <Link to="/admin" className="block py-2 text-primary font-semibold">Admin Panel</Link>}
              <button onClick={handleLogout} className="block py-2 text-red-400 w-full text-left">🚪 Logout</button>
            </>
          ) : (
            <>
              <Link to="/login"    className="block py-2 hover:text-primary transition-colors">Login</Link>
              <Link to="/register" className="block btn-primary text-center mt-2">Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
