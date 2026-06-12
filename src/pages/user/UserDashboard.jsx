import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../../utils/api.js'
import { useAuth } from '../../context/AuthContext.jsx'

const statusClass = { pending: 'badge-pending', confirmed: 'badge-confirmed', completed: 'badge-completed', cancelled: 'badge-cancelled' }

export default function UserDashboard() {
  const { user } = useAuth()
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get('/users/dashboard').then((r) => { setData(r.data); setLoading(false) })
  }, [])

  const stats = [
    { label: 'Total Bookings', value: data?.stats?.totalBookings   || 0, color: 'border-blue-500' },
    { label: 'Active',         value: data?.stats?.activeBookings   || 0, color: 'border-green-500' },
    { label: 'Completed',      value: data?.stats?.completedBookings || 0, color: 'border-purple-500' },
    { label: 'Total Spent',    value: `₹${(data?.stats?.totalSpent || 0).toLocaleString('en-IN')}`, color: 'border-primary' },
  ]

  const quickLinks = [
    { to: '/vehicles', icon: '🔍', label: 'Browse Vehicles', bg: 'bg-blue-50 hover:bg-blue-100 text-blue-700' },
    { to: '/bookings', icon: '📋', label: 'My Bookings',      bg: 'bg-green-50 hover:bg-green-100 text-green-700' },
    { to: '/payments', icon: '💳', label: 'Payments',         bg: 'bg-purple-50 hover:bg-purple-100 text-purple-700' },
    { to: '/profile',  icon: '👤', label: 'Profile',          bg: 'bg-orange-50 hover:bg-orange-100 text-orange-700' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-dark">Welcome back, {user?.name}! 👋</h1>
        <p className="text-gray-500 mt-1">Here's your activity summary</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map((s) => (
          <div key={s.label} className={`card p-5 border-l-4 ${s.color}`}>
            <p className="text-sm text-gray-500 font-medium">{s.label}</p>
            <p className="text-3xl font-bold text-dark mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent bookings */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-dark">Recent Bookings</h2>
            <Link to="/bookings" className="text-primary text-sm hover:underline">View all →</Link>
          </div>

          {loading ? (
            <p className="text-gray-400 text-center py-8">Loading...</p>
          ) : data?.bookings?.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p className="text-4xl mb-2">🚗</p>
              <p>No bookings yet.</p>
              <Link to="/vehicles" className="btn-primary mt-4 inline-block text-sm !py-2">Browse Vehicles</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data?.bookings?.map((b) => (
                <Link key={b._id} to={`/bookings/${b._id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <img
                    src={b.vehicle?.images?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=100&h=80&fit=crop'}
                    className="w-16 h-11 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-dark text-sm truncate">{b.vehicle?.make} {b.vehicle?.model}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(b.startDate).toLocaleDateString('en-IN')} – {new Date(b.endDate).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={statusClass[b.status] || 'badge-pending'}>{b.status}</span>
                    <p className="text-sm font-bold text-dark mt-1">₹{b.totalAmount?.toLocaleString('en-IN')}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="card p-6">
          <h2 className="font-bold text-lg text-dark mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {quickLinks.map((l) => (
              <Link key={l.to} to={l.to}
                className={`p-5 rounded-xl ${l.bg} transition-colors text-center`}>
                <div className="text-3xl mb-2">{l.icon}</div>
                <div className="font-semibold text-sm">{l.label}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
