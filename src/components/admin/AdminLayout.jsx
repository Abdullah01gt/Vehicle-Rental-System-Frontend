import { NavLink, Link } from 'react-router-dom'

const navLinks = [
  { to: '/admin',              label: '📊 Dashboard',    end: true },
  { to: '/admin/vehicles',     label: '🚗 Vehicles' },
  { to: '/admin/users',        label: '👥 Users' },
  { to: '/admin/bookings',     label: '📋 Bookings' },
  { to: '/admin/reviews',      label: '⭐ Reviews' },
  { to: '/admin/transactions', label: '💳 Transactions' },
]

export default function AdminLayout({ children, title }) {
  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-gray-50">
      {/* Sidebar */}
      <aside className="w-56 bg-dark text-white flex-shrink-0 flex flex-col">
        <div className="p-5 border-b border-gray-700">
          <p className="text-primary font-bold text-sm tracking-widest uppercase">Admin</p>
          <p className="text-white font-bold text-lg mt-0.5">DriveIndia</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-gray-400 hover:bg-dark-800 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <Link to="/" className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Back to Site
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="bg-white border-b border-gray-200 px-8 py-4">
          <h1 className="text-2xl font-bold text-dark">{title}</h1>
        </div>
        <div className="p-8">{children}</div>
      </main>
    </div>
  )
}
