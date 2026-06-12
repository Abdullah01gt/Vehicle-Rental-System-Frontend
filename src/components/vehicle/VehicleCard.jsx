import { Link } from 'react-router-dom'

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          className={`w-3.5 h-3.5 ${n <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function VehicleCard({ vehicle }) {
  const { _id, make, model, year, type, fuelType, transmission, seatingCapacity,
          pricePerDay, location, images, averageRating, totalReviews, isAvailable } = vehicle

  return (
    <Link to={`/vehicles/${_id}`} className="card-hover block group">
      {/* Image */}
      <div className="relative overflow-hidden h-48">
        <img
          src={images?.[0] || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=600&h=400&fit=crop'}
          alt={`${make} ${model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="bg-dark/80 text-white px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-sm">
            {type}
          </span>
          <span className={isAvailable ? 'badge-available' : 'badge-cancelled'}>
            {isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
        <div className="absolute top-3 right-3 bg-primary text-white px-3 py-1 rounded-full text-sm font-bold">
          ₹{pricePerDay?.toLocaleString('en-IN')}/day
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-bold text-lg text-dark group-hover:text-primary transition-colors">
          {make} {model}
        </h3>
        <p className="text-gray-400 text-sm mb-2">{year}</p>

        {averageRating > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            <StarRating rating={averageRating} />
            <span className="text-xs text-gray-500">{averageRating} ({totalReviews})</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 mb-3">
          {[
            { icon: '⛽', label: fuelType },
            { icon: '⚙️', label: transmission },
            { icon: '👥', label: `${seatingCapacity} seats` },
          ].map((item) => (
            <div key={item.label} className="bg-gray-50 rounded-lg p-2 text-center">
              <div className="text-sm">{item.icon}</div>
              <div className="text-xs text-gray-600 mt-0.5 font-medium truncate">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">📍 {location?.city}</span>
          <span className="text-primary font-semibold group-hover:underline">View →</span>
        </div>
      </div>
    </Link>
  )
}
