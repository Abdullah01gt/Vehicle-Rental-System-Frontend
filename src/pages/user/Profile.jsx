import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import API from '../../utils/api.js'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    licenseNumber: user?.licenseNumber || '',
    address: { city: user?.address?.city || '', state: user?.address?.state || '', street: user?.address?.street || '', pincode: user?.address?.pincode || '' },
  })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '' })
  const [saving, setSaving] = useState(false)

  const handleProfile = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const { data } = await API.put('/auth/profile', form)
      updateUser(data.user); toast.success('Profile updated!')
    } catch (err) { toast.error('Update failed') }
    setSaving(false)
  }

  const handlePassword = async (e) => {
    e.preventDefault()
    try {
      await API.put('/auth/change-password', passForm)
      toast.success('Password changed!')
      setPassForm({ currentPassword: '', newPassword: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-dark">My Profile</h1>
        <p className="text-gray-500 mt-1">Manage your personal information</p>
      </div>

      {/* Avatar */}
      <div className="card p-6 mb-5">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-dark">{user?.name}</h2>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span className={`mt-1 inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${user?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
              {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleProfile} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Driving License</label>
              <input className="input" placeholder="TN-1234567890" value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} />
            </div>
          </div>

          <p className="text-sm font-semibold text-gray-700 border-t border-gray-100 pt-3">Address</p>
          <div className="grid grid-cols-2 gap-4">
            {[['street','Street'],['city','City'],['state','State'],['pincode','Pincode']].map(([k,l]) => (
              <div key={k}>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">{l}</label>
                <input className="input" value={form.address[k]} onChange={(e) => setForm({ ...form, address: { ...form.address, [k]: e.target.value } })} />
              </div>
            ))}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? '⏳ Saving...' : '💾 Save Changes'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <h3 className="font-bold text-dark mb-4">🔒 Change Password</h3>
        <form onSubmit={handlePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Current Password</label>
            <input type="password" className="input" required value={passForm.currentPassword}
              onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">New Password</label>
            <input type="password" className="input" minLength={6} required value={passForm.newPassword}
              onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })} />
          </div>
          <button type="submit" className="btn-secondary">Update Password</button>
        </form>
      </div>
    </div>
  )
}
