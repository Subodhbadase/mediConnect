import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'

// Pages
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import TermsOfService from './pages/TermsOfService'
import PrivacyPolicy  from './pages/PrivacyPolicy'

// Patient
import PatientDashboard from './pages/patient/Dashboard'
import PatientProfile from './pages/patient/Profile'
import SearchDoctors from './pages/patient/SearchDoctors'
import DoctorDetail from './pages/patient/DoctorDetail'
import BookAppointment from './pages/patient/BookAppointment'
import PatientAppointments from './pages/patient/Appointments'
import AppointmentDetail from './pages/patient/AppointmentDetail'
import PatientPayments from './pages/patient/Payments'
import AIConsultation from './pages/patient/AIConsultation'
import PatientPrescriptions from './pages/patient/Prescriptions'

// Doctor
import DoctorDashboard from './pages/doctor/Dashboard'
import DoctorProfile from './pages/doctor/Profile'
import DoctorAppointments from './pages/doctor/Appointments'
import DoctorAvailability from './pages/doctor/Availability'
import DoctorPatients from './pages/doctor/Patients'
import WritePrescription from './pages/doctor/WritePrescription'

// Admin
import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminDoctors from './pages/admin/Doctors'
import AdminAppointments from './pages/admin/Appointments'
import AdminPayments from './pages/admin/Payments'
import AdminAnalytics from './pages/admin/Analytics'

// Video
import VideoCallPage from './pages/VideoCall'

// Layout
import AppShell from './components/layout/AppShell'
import LoadingScreen from './components/ui/LoadingScreen'

// ─── Route Guards ─────────────────────────────────────────────
const PrivateRoute = ({ children, roles }) => {
  const { user, loading, initialized } = useAuth()

  // Still loading — show spinner
  if (!initialized || loading) return <LoadingScreen />

  // Not logged in — go to login
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // Wrong role — go to their correct dashboard
  if (roles && !roles.includes(user.role)) {
    const redirects = { patient: '/patient', doctor: '/doctor', admin: '/admin' }
    return <Navigate to={redirects[user.role] || '/login'} replace />
  }

  return children
}

const PublicRoute = ({ children }) => {
  const { user, loading, initialized } = useAuth()
  if (!initialized || loading) return <LoadingScreen />
  if (user) {
    const redirects = { patient: '/patient', doctor: '/doctor', admin: '/admin' }
    return <Navigate to={redirects[user.role] || '/patient'} replace />
  }
  return children
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
      <Route path="/reset-password/:token" element={<PublicRoute><ResetPasswordPage /></PublicRoute>} />
      <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
      <Route path="/terms"          element={<TermsOfService />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />

      {/* Patient Routes */}
      <Route path="/patient" element={<PrivateRoute roles={['patient']}><AppShell role="patient" /></PrivateRoute>}>
        <Route index element={<PatientDashboard />} />
        <Route path="profile" element={<PatientProfile />} />
        <Route path="doctors" element={<SearchDoctors />} />
        <Route path="doctors/:id" element={<DoctorDetail />} />
        <Route path="book/:doctorId" element={<BookAppointment />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="appointments/:id" element={<AppointmentDetail />} />
        <Route path="payments" element={<PatientPayments />} />
        <Route path="ai-chat" element={<AIConsultation />} />
        <Route path="prescriptions" element={<PatientPrescriptions />} />
      </Route>

      {/* Doctor Routes */}
      <Route path="/doctor" element={<PrivateRoute roles={['doctor']}><AppShell role="doctor" /></PrivateRoute>}>
        <Route index element={<DoctorDashboard />} />
        <Route path="profile" element={<DoctorProfile />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="availability" element={<DoctorAvailability />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="prescriptions/write/:appointmentId" element={<WritePrescription />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<PrivateRoute roles={['admin']}><AppShell role="admin" /></PrivateRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="doctors" element={<AdminDoctors />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="analytics" element={<AdminAnalytics />} />
      </Route>

      {/* Video Call - standalone */}
      <Route path="/video/:roomId" element={<PrivateRoute><VideoCallPage /></PrivateRoute>} />

      {/* Fallbacks */}
      <Route path="/unauthorized" element={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-display text-slate-900 dark:text-white">403</h1>
            <p className="text-slate-500 mt-2">You don't have permission to access this page.</p>
          </div>
        </div>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { fontFamily: 'Sora, sans-serif', fontSize: '14px', borderRadius: '12px' },
              success: { iconTheme: { primary: '#14b8a6', secondary: '#fff' } },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
