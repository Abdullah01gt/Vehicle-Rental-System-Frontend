import { useState, useEffect } from 'react'
import API from '../../utils/api.js'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import toast from 'react-hot-toast'

export default function AdminUsers() {
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { API.get('/admin/users').then((r) => { setUsers(r.data.users); setLoading(false) }) }, [])

  const toggle = async (id) => {
    const { data } = await API.put(`/admin/users/${id}/toggle`)
    toast.success(data.message)
    setUsers((prev) => prev.map((u) => u._id === id ? { ...u, isActive: !u.isActive } : u))
  }

  const filtered = search
    ? users.filter((u) => u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    : users

  return (
    <AdminLayout title="User Management">
      <div className="flex items-center gap-4 mb-6">
        <input className="input max-w-xs text-sm" placeholder="🔍 Search name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <span className="text-gray-400 text-sm">{filtered.length} users</span>
      </div>

      <div className="card overflow-hidden">
        {loading ? <p className="text-center py-12 text-gray-400">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['User','Phone','Role','Joined','Status','Action'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-gray-500">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">{u.name?.[0]?.toUpperCase()}</div>
                        <div>
                          <p className="font-semibold text-sm">{u.name}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{u.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{u.role}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3">
                      <span className={u.isActive ? 'badge-available' : 'badge-cancelled'}>{u.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="px-4 py-3">
                      {u.role !== 'admin' && (
                        <button onClick={() => toggle(u._id)}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium ${u.isActive ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan="6" className="text-center py-10 text-gray-400">No users found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
