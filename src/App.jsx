import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import AboutPage from './pages/AboutPage'
import ParkingPage from './pages/ParkingPage'
import MapsPage from './pages/MapsPage'
import ViewParkingPage from './pages/ViewParkingPage'
import MakeReservationPage from './pages/MakeReservationPage'
import StaffDropoffPage from './pages/StaffDropoffPage'
import StaffMapsPage from './pages/StaffMapsPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<GuestRoute><LoginPage /></GuestRoute>} />
      <Route path="/signup" element={<GuestRoute><SignupPage /></GuestRoute>} />

      <Route path="/about" element={<ProtectedRoute><AboutPage /></ProtectedRoute>} />
      <Route path="/parking" element={<ProtectedRoute><ParkingPage /></ProtectedRoute>} />
      <Route path="/maps" element={<ProtectedRoute><MapsPage /></ProtectedRoute>} />

      <Route path="/admin/parking" element={<ProtectedRoute roles={['admin']}><ViewParkingPage /></ProtectedRoute>} />
      <Route path="/admin/reservations" element={<ProtectedRoute roles={['admin']}><MakeReservationPage /></ProtectedRoute>} />

      <Route path="/staff/dropoff" element={<ProtectedRoute roles={['transport']}><StaffDropoffPage /></ProtectedRoute>} />
      <Route path="/staff/maps" element={<ProtectedRoute roles={['transport']}><StaffMapsPage /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
