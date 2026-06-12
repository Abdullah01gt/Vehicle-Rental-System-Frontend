import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../../utils/api.js'
import AdminLayout from '../../components/admin/AdminLayout.jsx'

export default function AdminDashboard() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    API.get('/admin/dashboard').then((r) => { setData(r.data); setLoading(false) })
  }, [])

  const stats = [
    { label: 'Total Users',      value: data?.stats?.totalUsers,    color: 'border-blue-500',   to: '/admin/users' },
    { label: 'Active Vehicles',  value: data?.stats?.totalVehicles, color: 'border-green-500',  to: '/admin/vehicles' },
    { label: 'Total Bookings',   value: data?.stats?.totalBookings, color: 'border-purple-500', to: '/admin/bookings' },
    { label: 'Pending Reviews',  value: data?.stats?.pendingReviews,color: 'border-yellow-500', to: '/admin/reviews' },
    { label: 'Pending Vehicles', value: data?.stats?.pendingVehicles,color:'border-orange-500', to: '/admin/vehicles' },
    { label: 'Total Revenue',    value: `₹${((data?.stats?.totalRevenue||0)/1000).toFixed(0)}K`, color: 'border-primary', to: '/admin/transactions' },
  ]

  return (
    <AdminLayout title="Dashboard Overview">
      {loading ? (
        <p className="text-center py-16 text-gray-400">Loading stats...</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
            {stats.map((s) => (
              <Link key={s.label} to={s.to}
                className={`bg-white rounded-2xl p-5 border-t-4 ${s.color} shadow-sm hover:shadow-md transition-shadow`}>
                <p className="text-sm text-gray-500 font-medium">{s.label}</p>
                <p className="text-2xl font-extrabold text-dark mt-1">{s.value ?? '—'}</p>
              </Link>
            ))}
          </div>

          {data?.stats?.pendingReviews > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <p className="font-semibold text-yellow-800">{data.stats.pendingReviews} reviews waiting for moderation</p>
                <Link to="/admin/reviews" className="text-primary text-sm hover:underline">Review them →</Link>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent bookings */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg text-dark">Recent Transactions</h2>
                <Link to="/admin/transactions" className="text-primary text-sm hover:underline">View all →</Link>
              </div>
              <div className="space-y-3">
                {data?.recentBookings?.map((b) => (
                  <div key={b._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {b.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{b.user?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{b.vehicle?.make} {b.vehicle?.model}</p>
                    </div>
                    <p className="font-bold text-sm text-dark">₹{b.totalAmount?.toLocaleString('en-IN')}</p>
                  </div>
                ))}
                {!data?.recentBookings?.length && <p className="text-gray-400 text-center py-4">No transactions yet</p>}
              </div>
            </div>

            {/* Monthly revenue bars */}
            <div className="card p-6">
              <h2 className="font-bold text-lg text-dark mb-4">Monthly Revenue</h2>
              <div className="space-y-3">
                {data?.monthlyRevenue?.slice(-6).map((m) => {
                  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
                  const maxRev = Math.max(...(data.monthlyRevenue.map((x) => x.revenue) || [1]))
                  const pct    = Math.round((m.revenue / maxRev) * 100)
                  return (
                    <div key={`${m._id.year}-${m._id.month}`} className="flex items-center gap-3">
                      <span className="text-xs text-gray-400 w-8">{months[m._id.month - 1]}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                        <div className="h-full bg-primary rounded-full flex items-center px-2 transition-all"
                          style={{ width: `${pct}%` }}>
                          <span className="text-white text-xs font-semibold whitespace-nowrap">
                            ₹{(m.revenue / 1000).toFixed(0)}K
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  )
}
