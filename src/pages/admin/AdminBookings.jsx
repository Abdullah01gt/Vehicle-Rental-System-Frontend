import { useState, useEffect } from 'react'
import API from '../../utils/api.js'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import toast from 'react-hot-toast'

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('all')

  useEffect(() => { API.get('/bookings/all').then((r) => { setBookings(r.data.bookings); setLoading(false) }) }, [])

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    await API.put(`/bookings/${id}/cancel`, { reason: 'Cancelled by admin' })
    toast.success('Booking cancelled')
    setBookings((prev) => prev.map((b) => b._id === id ? { ...b, status: 'cancelled' } : b))
  }

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)
  const statusClass = { pending:'badge-pending', confirmed:'badge-confirmed', completed:'badge-completed', cancelled:'badge-cancelled' }
  const payClass    = { paid:'badge-paid', pending:'badge-pending', refunded:'badge-refunded' }

  return (
    <AdminLayout title="Booking Management">
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all','pending','confirmed','completed','cancelled'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium capitalize transition-colors
              ${filter === s ? 'bg-primary text-white' : 'bg-white border border-gray-200 hover:border-primary text-gray-600'}`}>
            {s === 'all' ? `All (${bookings.length})` : s}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? <p className="text-center py-12 text-gray-400">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['ID','User','Vehicle','Dates','Amount','Payment','Status','Action'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-gray-500">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((b) => (
                  <tr key={b._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-xs font-mono text-primary">#{b._id.slice(-6).toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-sm">{b.user?.name}</p>
                      <p className="text-xs text-gray-400">{b.user?.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{b.vehicle?.make} {b.vehicle?.model}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(b.startDate).toLocaleDateString('en-IN')} →<br/>
                      {new Date(b.endDate).toLocaleDateString('en-IN')}
                      <span className="text-primary font-medium block">{b.totalDays}d</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-sm">₹{b.totalAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3"><span className={payClass[b.paymentStatus] || 'badge-pending'}>{b.paymentStatus}</span></td>
                    <td className="px-4 py-3"><span className={statusClass[b.status] || 'badge-pending'}>{b.status}</span></td>
                    <td className="px-4 py-3">
                      {!['cancelled','completed'].includes(b.status) && (
                        <button onClick={() => cancel(b._id)} className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-200 font-medium">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan="8" className="text-center py-10 text-gray-400">No bookings found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
