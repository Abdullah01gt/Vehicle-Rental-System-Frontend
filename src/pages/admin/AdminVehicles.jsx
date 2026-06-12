import { useState, useEffect } from 'react'
import API from '../../utils/api.js'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import toast from 'react-hot-toast'

export default function AdminVehicles() {
  const [pending, setPending]       = useState([])
  const [all, setAll]               = useState([])
  const [tab, setTab]               = useState('pending')
  const [loading, setLoading]       = useState(true)

  const fetchAll = async () => {
    setLoading(true)
    const [p, a] = await Promise.all([API.get('/admin/vehicles/pending'), API.get('/vehicles?limit=100')])
    setPending(p.data.vehicles); setAll(a.data.vehicles)
    setLoading(false)
  }
  useEffect(() => { fetchAll() }, [])

  const approve = async (id) => { await API.put(`/admin/vehicles/${id}/approve`); toast.success('Approved!'); fetchAll() }
  const del     = async (id) => { if (!window.confirm('Delete?')) return; await API.delete(`/vehicles/${id}`); toast.success('Deleted'); fetchAll() }

  const list = tab === 'pending' ? pending : all

  return (
    <AdminLayout title="Vehicle Management">
      <div className="flex gap-3 mb-6">
        {[['pending', `⏳ Pending (${pending.length})`], ['all', `🚗 All (${all.length})`]].map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-5 py-2 rounded-xl font-medium transition-colors ${tab === k ? 'bg-primary text-white' : 'bg-white border border-gray-200 hover:border-primary text-gray-600'}`}>
            {l}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? <p className="text-center py-12 text-gray-400">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['Vehicle','Type','City','₹/Day','Rating','Status','Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-gray-500">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {list.map((v) => (
                  <tr key={v._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={v.images?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=100&h=70&fit=crop'}
                          className="w-14 h-10 object-cover rounded-lg" />
                        <div>
                          <p className="font-semibold text-sm">{v.make} {v.model} ({v.year})</p>
                          <p className="text-xs text-gray-400">{v.registrationNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">{v.type}</td>
                    <td className="px-4 py-3 text-sm">{v.location?.city}</td>
                    <td className="px-4 py-3 font-semibold text-sm">₹{v.pricePerDay?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-sm">⭐ {v.averageRating || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={v.isApproved ? 'badge-available' : 'badge-pending'}>{v.isApproved ? 'Approved' : 'Pending'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {!v.isApproved && (
                          <button onClick={() => approve(v._id)} className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-200 font-medium">✅ Approve</button>
                        )}
                        <button onClick={() => del(v._id)} className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-200 font-medium">🗑️ Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {list.length === 0 && <tr><td colSpan="7" className="text-center py-10 text-gray-400">No vehicles found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
