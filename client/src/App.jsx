import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider }  from './context/AppContext'
import { UserProvider } from './context/UserContext'
import Home            from './pages/Home'
import AdminApp       from './pages/admin/AdminApp'
import OAuthCallback  from './pages/OAuthCallback'
import ProfilePage    from './pages/ProfilePage'
import CampDetailPage from './pages/CampDetailPage'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <UserProvider>
        <AppProvider>
          <Routes>
            <Route path="/"               element={<Home />} />
            <Route path="/camps/:id"      element={<CampDetailPage />} />
            <Route path="/auth/callback" element={<OAuthCallback />} />
            <Route path="/profile"        element={<ProfilePage />} />
            <Route path="/admin/*"        element={<AdminApp />} />
            <Route path="*"               element={<Navigate to="/" replace />} />
          </Routes>
        </AppProvider>
      </UserProvider>
    </BrowserRouter>
  )
}
