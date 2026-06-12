import { useState, useEffect } from 'react'
import API from '../../utils/api.js'
import AdminLayout from '../../components/admin/AdminLayout.jsx'

export default function AdminTransactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { API.get('/admin/transactions').then((r) => { setTransactions(r.data.transactions); setLoading(false) }) }, [])

  const total = transactions.reduce((sum, t) => sum + t.totalAmount, 0)

  return (
    <AdminLayout title="Transactions">
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Transactions', value: transactions.length, icon: '💳' },
          { label: 'Total Revenue',      value: `₹${total.toLocaleString('en-IN')}`, icon: '💰' },
          { label: 'Avg per Booking',    value: `₹${transactions.length ? Math.round(total / transactions.length).toLocaleString('en-IN') : 0}`, icon: '📊' },
        ].map((s) => (
          <div key={s.label} className="card p-5 flex items-center gap-4">
            <span className="text-3xl">{s.icon}</span>
            <div>
              <p className="text-2xl font-bold text-dark">{s.value}</p>
              <p className="text-sm text-gray-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? <p className="text-center py-12 text-gray-400">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>{['Invoice','Customer','Vehicle','Duration','Payment ID','Amount','Date'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-gray-500">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-xs font-mono text-primary">{t.invoiceNumber || '#' + t._id?.slice(-8)?.toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-sm">{t.user?.name}</p>
                      <p className="text-xs text-gray-400">{t.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium">{t.vehicle?.make} {t.vehicle?.model}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(t.startDate).toLocaleDateString('en-IN')} → {new Date(t.endDate).toLocaleDateString('en-IN')}
                      <span className="text-primary font-medium block">{t.totalDays} days</span>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-400">{t.razorpayPaymentId?.slice(0,16) || '—'}...</td>
                    <td className="px-4 py-3 font-bold text-dark">₹{t.totalAmount?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">{new Date(t.updatedAt).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
                {transactions.length === 0 && <tr><td colSpan="7" className="text-center py-10 text-gray-400">No transactions yet</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
