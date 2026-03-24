import { Routes, Route, Navigate } from 'react-router-dom'
import { AdminProvider, useAdmin } from '../../context/AdminContext'
import AdminLogin   from './AdminLogin'
import AdminLayout  from './AdminLayout'
import Dashboard    from './Dashboard'
import Campsites    from './Campsites'
import AddCampsite  from './AddCampsite'
import Bookings     from './Bookings'

// Import admin CSS (only loaded on admin pages)
import '../../../../admin/admin.css'

function AdminRoutes() {
  const { adminToken } = useAdmin()
  if (!adminToken) return <AdminLogin />
  return (
    <AdminLayout>
      <Routes>
        <Route path="/"           element={<Dashboard />} />
        <Route path="/campsites"  element={<Campsites />} />
        <Route path="/campsites/add"  element={<AddCampsite />} />
        <Route path="/campsites/edit/:id" element={<AddCampsite />} />
        <Route path="/bookings"   element={<Bookings />} />
        <Route path="*"           element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  )
}

export default function AdminApp() {
  return (
    <AdminProvider>
      <AdminRoutes />
    </AdminProvider>
  )
}
