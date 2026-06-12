import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'

// Layout
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'

// Public pages
import Home         from './pages/Home.jsx'
import VehicleList  from './pages/vehicle/VehicleList.jsx'
import VehicleDetail from './pages/vehicle/VehicleDetail.jsx'
import Login        from './pages/auth/Login.jsx'
import Register     from './pages/auth/Register.jsx'

// User pages
import UserDashboard  from './pages/user/UserDashboard.jsx'
import BookingHistory from './pages/user/BookingHistory.jsx'
import BookingDetail  from './pages/user/BookingDetail.jsx'
import PaymentHistory from './pages/user/PaymentHistory.jsx'
import Profile        from './pages/user/Profile.jsx'

// Admin pages
import AdminDashboard    from './pages/admin/AdminDashboard.jsx'
import AdminVehicles     from './pages/admin/AdminVehicles.jsx'
import AdminUsers        from './pages/admin/AdminUsers.jsx'
import AdminBookings     from './pages/admin/AdminBookings.jsx'
import AdminReviews      from './pages/admin/AdminReviews.jsx'
import AdminTransactions from './pages/admin/AdminTransactions.jsx'

function PrivateRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const { user, isAdmin } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/"           element={<Home />} />
          <Route path="/vehicles"   element={<VehicleList />} />
          <Route path="/vehicles/:id" element={<VehicleDetail />} />
          <Route path="/login"      element={<Login />} />
          <Route path="/register"   element={<Register />} />

          {/* User (needs login) */}
          <Route path="/dashboard"  element={<PrivateRoute><UserDashboard /></PrivateRoute>} />
          <Route path="/bookings"   element={<PrivateRoute><BookingHistory /></PrivateRoute>} />
          <Route path="/bookings/:id" element={<PrivateRoute><BookingDetail /></PrivateRoute>} />
          <Route path="/payments"   element={<PrivateRoute><PaymentHistory /></PrivateRoute>} />
          <Route path="/profile"    element={<PrivateRoute><Profile /></PrivateRoute>} />

          {/* Admin */}
          <Route path="/admin"                element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/vehicles"       element={<AdminRoute><AdminVehicles /></AdminRoute>} />
          <Route path="/admin/users"          element={<AdminRoute><AdminUsers /></AdminRoute>} />
          <Route path="/admin/bookings"       element={<AdminRoute><AdminBookings /></AdminRoute>} />
          <Route path="/admin/reviews"        element={<AdminRoute><AdminReviews /></AdminRoute>} />
          <Route path="/admin/transactions"   element={<AdminRoute><AdminTransactions /></AdminRoute>} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif' },
          }}
        />
      </Router>
    </AuthProvider>
  )
}
