import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-dark text-gray-400 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🚗</span>
              <span className="text-white font-bold text-lg">DriveIndia Rentals</span>
            </div>
            <p className="text-sm leading-relaxed">
              India's trusted vehicle rental platform. Premium cars, transparent prices, seamless experience.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Quick Links</h4>
            <div className="space-y-2 text-sm">
              <Link to="/vehicles" className="block hover:text-primary transition-colors">Browse Vehicles</Link>
              <Link to="/register" className="block hover:text-primary transition-colors">Create Account</Link>
              <Link to="/login"    className="block hover:text-primary transition-colors">Login</Link>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Vehicle Types</h4>
            <div className="space-y-2 text-sm">
              {['SUV', 'Sedan', 'MUV', 'Electric', 'Luxury'].map((t) => (
                <Link key={t} to={`/vehicles?type=${t}`} className="block hover:text-primary transition-colors">
                  {t}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">Contact</h4>
            <div className="space-y-2 text-sm">
              <p>📞 1800-DRIVE-IN</p>
              <p>✉️ support@driveindia.com</p>
              <p>📍 Pan India Service</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} DriveIndia Rentals. All rights reserved. Made with ❤️ in India.
        </div>
      </div>
    </footer>
  )
}
