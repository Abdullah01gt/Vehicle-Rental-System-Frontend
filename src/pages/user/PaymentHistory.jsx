import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../../utils/api.js'

export default function PaymentHistory() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    API.get('/payments/history').then((r) => { setPayments(r.data.payments); setLoading(false) })
  }, [])

  const total = payments.reduce((sum, p) => sum + p.totalAmount, 0)

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-dark">Payment History</h1>
        <p className="text-gray-500 mt-1">
          {payments.length} transactions • Total spent:{' '}
          <span className="text-primary font-semibold">₹{total.toLocaleString('en-IN')}</span>
        </p>
      </div>

      {loading ? <p className="text-center py-12 text-gray-400">Loading...</p>
        : payments.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">💳</p>
            <h3 className="text-xl font-bold text-dark mb-2">No payments yet</h3>
            <Link to="/vehicles" className="btn-primary mt-4 inline-block">Book a Vehicle</Link>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    {['Invoice','Vehicle','Period','Payment ID','Amount','Status'].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-sm font-semibold text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-xs font-mono text-primary">
                        <Link to={`/bookings/${p._id}`} className="hover:underline">
                          {p.invoiceNumber || '#' + p._id?.slice(-8)?.toUpperCase()}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <img src={p.vehicle?.images?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=100&h=70&fit=crop'}
                            className="w-12 h-8 object-cover rounded-lg" />
                          <span className="font-medium text-sm">{p.vehicle?.make} {p.vehicle?.model}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {new Date(p.startDate).toLocaleDateString('en-IN')} – {new Date(p.endDate).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-400">
                        {p.razorpayPaymentId ? p.razorpayPaymentId.slice(0,16) + '...' : '—'}
                      </td>
                      <td className="px-4 py-3 font-bold text-dark">₹{p.totalAmount?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3"><span className="badge-paid">✅ Paid</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      }
    </div>
  )
}
