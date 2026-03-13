import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import BecomeProviderPage from './pages/BecomeProviderPage'
import ProvidersPage from './pages/ProvidersPage'
import ProviderProfilePage from './pages/ProviderProfilePage'
import BookAppointmentPage from './pages/BookAppointmentPage'
import AppointmentsPage from './pages/AppointmentsPage'
import BookingDetailPage from './pages/BookingDetailPage'
import BlockDayPage from './pages/BlockDayPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a1a26',
              color: '#f0f0ff',
              border: '1px solid #ffffff15',
              borderRadius: '10px',
              fontFamily: 'DM Sans, sans-serif',
            },
            success: { iconTheme: { primary: '#22c55e', secondary: '#1a1a26' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#1a1a26' } },
          }}
        />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/providers" element={<ProvidersPage />} />
          <Route path="/providers/:id" element={<ProviderProfilePage />} />

          {/* Protected */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/become-provider" element={<ProtectedRoute><BecomeProviderPage /></ProtectedRoute>} />
          <Route path="/book/:id" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
          <Route path="/appointments" element={<ProtectedRoute><AppointmentsPage /></ProtectedRoute>} />
          <Route path="/appointments/:id" element={<ProtectedRoute><BookingDetailPage /></ProtectedRoute>} />
          <Route path="/block-day" element={<ProtectedRoute><BlockDayPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
