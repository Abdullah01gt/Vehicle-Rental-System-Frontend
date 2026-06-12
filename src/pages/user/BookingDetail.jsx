import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API from '../../utils/api.js'
import { useAuth } from '../../context/AuthContext.jsx'
import toast from 'react-hot-toast'

const loadRazorpay = () =>
  new Promise((res) => {
    if (window.Razorpay) return res(true)
    const s = document.createElement('script')
    s.src = 'https://checkout.razorpay.com/v1/checkout.js'
    s.onload = () => res(true); s.onerror = () => res(false)
    document.body.appendChild(s)
  })

export default function BookingDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [booking, setBooking]       = useState(null)
  const [loading, setLoading]       = useState(true)
  const [payLoading, setPayLoading] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [review, setReview]         = useState({ rating: 5, comment: '' })

  const fetchBooking = () =>
    API.get(`/bookings/${id}`)
      .then((r) => setBooking(r.data.booking))
      .catch(() => { toast.error('Booking not found'); navigate('/bookings') })
      .finally(() => setLoading(false))

  useEffect(() => { fetchBooking() }, [id])

  const handlePay = async () => {
    const loaded = await loadRazorpay()
    if (!loaded) { toast.error('Payment gateway failed'); return }
    setPayLoading(true)
    try {
      const { data: order } = await API.post('/payments/create-order', { bookingId: id })
      new window.Razorpay({
        key: order.key,
        amount: order.order.amount,
        currency: 'INR',
        name: 'DriveIndia Rentals',
        order_id: order.order.id,
        handler: async (response) => {
          await API.post('/payments/verify', { ...response, bookingId: id })
          toast.success('🎉 Payment confirmed!')
          fetchBooking()
        },
        prefill: { name: user?.name, email: user?.email },
        theme: { color: '#e94560' },
        modal: { ondismiss: () => setPayLoading(false) },
      }).open()
    } catch (err) {
      toast.error('Failed to load payment')
      setPayLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!window.confirm('Cancel this booking?')) return
    setCancelLoading(true)
    try {
      await API.put(`/bookings/${id}/cancel`, { reason: 'Cancelled by user' })
      toast.success('Booking cancelled')
      fetchBooking()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setCancelLoading(false)
  }

  const handleReview = async (e) => {
    e.preventDefault()
    try {
      await API.post('/reviews', { vehicleId: booking.vehicle._id, bookingId: id, ...review })
      toast.success('Review submitted for moderation!')
      setShowReview(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Review failed') }
  }

  if (loading) return <div className="text-center py-20 text-4xl">⏳</div>
  if (!booking) return null

  const v = booking.vehicle
  const statusColor = {
    pending:   'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate('/bookings')} className="text-primary hover:underline text-sm mb-5 flex items-center gap-1">
        ← Back to Bookings
      </button>

      <div className="card overflow-hidden mb-5">
        {/* Header */}
        <div className="bg-dark px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-white font-bold text-xl">Booking Details</h1>
            <p className="text-gray-400 text-xs mt-0.5">#{id.slice(-8).toUpperCase()}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-bold ${statusColor[booking.status]}`}>
            {booking.status}
          </span>
        </div>

        <div className="p-6">
          {/* Vehicle */}
          <div className="flex gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
            <img src={v?.images?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=300&h=200&fit=crop'}
              className="w-36 h-24 object-cover rounded-xl flex-shrink-0" />
            <div>
              <h2 className="text-xl font-bold text-dark">{v?.make} {v?.model} ({v?.year})</h2>
              <p className="text-gray-500 text-sm">{v?.registrationNumber} • {v?.location?.city}</p>
              <p className="text-gray-500 text-sm">⛽ {v?.fuelType} • ⚙️ {v?.transmission}</p>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            {[
              { label: 'Pickup Date',  value: new Date(booking.startDate).toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' }) },
              { label: 'Return Date',  value: new Date(booking.endDate).toLocaleDateString('en-IN',   { weekday:'long', year:'numeric', month:'long', day:'numeric' }) },
              { label: 'Duration',     value: `${booking.totalDays} days` },
              { label: 'Price / Day',  value: `₹${booking.pricePerDay?.toLocaleString('en-IN')}` },
              { label: 'Pickup At',    value: booking.pickupLocation || 'To be confirmed' },
              { label: 'Payment',      value: booking.paymentStatus },
            ].map((item) => (
              <div key={item.label} className="p-3 border-b border-gray-100">
                <p className="text-xs text-gray-400 mb-0.5">{item.label}</p>
                <p className="font-semibold text-sm text-dark capitalize">{item.value}</p>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="flex justify-between items-center bg-primary/5 rounded-xl px-5 py-4 mb-5">
            <span className="font-bold text-dark">Total Amount</span>
            <span className="text-2xl font-extrabold text-primary">₹{booking.totalAmount?.toLocaleString('en-IN')}</span>
          </div>

          {/* Payment confirmation */}
          {booking.paymentStatus === 'paid' && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 text-sm text-green-800">
              ✅ Paid • ID: {booking.razorpayPaymentId}
            </div>
          )}

          {/* Pay button */}
          {booking.paymentStatus !== 'paid' && !['cancelled','completed'].includes(booking.status) && (
            <div className="mb-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-3 text-sm text-yellow-800">
                ⚠️ Payment pending — complete payment to confirm your booking.
              </div>
              <button onClick={handlePay} disabled={payLoading} className="btn-primary w-full py-3.5 text-base">
                {payLoading ? '⏳ Loading...' : `💳 Pay ₹${booking.totalAmount?.toLocaleString('en-IN')} via Razorpay`}
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 flex-wrap">
            {!['cancelled','completed'].includes(booking.status) && (
              <button onClick={handleCancel} disabled={cancelLoading}
                className="btn-secondary !border-red-300 !text-red-600 hover:!bg-red-50">
                {cancelLoading ? '⏳' : '❌'} Cancel Booking
              </button>
            )}
            {booking.status === 'completed' && (
              <button onClick={() => setShowReview(!showReview)} className="btn-primary">
                ⭐ Write Review
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Review form */}
      {showReview && (
        <div className="card p-6">
          <h3 className="font-bold text-xl text-dark mb-4">Your Review</h3>
          <form onSubmit={handleReview} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Rating</label>
              <div className="flex gap-2">
                {[1,2,3,4,5].map((n) => (
                  <button key={n} type="button" onClick={() => setReview({ ...review, rating: n })}
                    className={`text-3xl transition-transform hover:scale-110 ${n <= review.rating ? '' : 'grayscale opacity-40'}`}>
                    ⭐
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Comment</label>
              <textarea className="input min-h-28" placeholder="Share your experience..." required
                value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary">Submit Review</button>
              <button type="button" onClick={() => setShowReview(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
