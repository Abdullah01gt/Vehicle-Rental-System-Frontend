import { useState, useEffect } from 'react'
import API from '../../utils/api.js'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import toast from 'react-hot-toast'

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { API.get('/reviews/pending').then((r) => { setReviews(r.data.reviews); setLoading(false) }) }, [])

  const moderate = async (id, status) => {
    await API.put(`/reviews/${id}/moderate`, { status })
    toast.success(`Review ${status}!`)
    setReviews((prev) => prev.filter((r) => r._id !== id))
  }

  const del = async (id) => {
    if (!window.confirm('Delete this review?')) return
    await API.delete(`/reviews/${id}`)
    toast.success('Deleted')
    setReviews((prev) => prev.filter((r) => r._id !== id))
  }

  return (
    <AdminLayout title="Review Moderation">
      <p className="text-gray-500 mb-5">{reviews.length} reviews awaiting approval</p>

      {loading ? <p className="text-center py-12 text-gray-400">Loading...</p>
        : reviews.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-5xl mb-3">✅</p>
            <h3 className="text-xl font-bold text-dark">All caught up!</h3>
            <p className="text-gray-400 mt-1">No pending reviews to moderate</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="card p-5">
                <div className="flex items-start gap-4 mb-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                    {r.user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-dark">{r.user?.name}</span>
                      <span className="text-gray-400 text-sm">{r.user?.email}</span>
                      <span className="text-yellow-400">{'⭐'.repeat(r.rating)}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Vehicle: {r.vehicle?.make} {r.vehicle?.model} •{' '}
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-4 border-l-4 border-primary">
                  <p className="text-gray-600 leading-relaxed">{r.comment}</p>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => moderate(r._id, 'approved')} className="btn-primary !py-2 !px-4 text-sm">✅ Approve</button>
                  <button onClick={() => moderate(r._id, 'rejected')} className="bg-red-100 text-red-700 hover:bg-red-200 px-4 py-2 rounded-xl font-semibold text-sm transition-colors">❌ Reject</button>
                  <button onClick={() => del(r._id)} className="btn-ghost text-sm ml-auto">🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </AdminLayout>
  )
}
