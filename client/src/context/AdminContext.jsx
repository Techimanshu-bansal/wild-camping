import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const [adminToken, setAdminToken] = useState(
    () => localStorage.getItem('wci_admin_token') || ''
  )
  const [allCampsites, setAllCampsites] = useState([])
  const [allBookings,  setAllBookings]  = useState([])
  const [toast,        setToast]        = useState({ message: '', type: 'success', visible: false })

  // ── Auth ─────────────────────────────────────────────
  const login = async (email, password) => {
    try {
      const res  = await fetch('/api/auth/login', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (res.ok) {
        setAdminToken(data.token)
        localStorage.setItem('wci_admin_token', data.token)
        return { success: true }
      }
      return { success: false, error: data.error }
    } catch {
      return { success: false, error: 'Cannot connect to server. Make sure the API is running.' }
    }
  }

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method:  'POST',
        headers: { 'x-admin-token': adminToken },
      })
    } catch { /* ignore */ }
    setAdminToken('')
    localStorage.removeItem('wci_admin_token')
  }

  // ── Data ─────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!adminToken) return
    try {
      const headers = { 'x-admin-token': adminToken }
      const [cRes, bRes] = await Promise.all([
        fetch('/api/campsites/all', { headers }),
        fetch('/api/bookings',      { headers }),
      ])
      if (cRes.ok) setAllCampsites(await cRes.json())
      if (bRes.ok) setAllBookings(await bRes.json())
    } catch (err) {
      console.error('Failed to load admin data:', err)
    }
  }, [adminToken])

  // Verify stored token on mount
  useEffect(() => {
    if (!adminToken) return
    fetch('/api/auth/me', { headers: { 'x-admin-token': adminToken } })
      .then(r => {
        if (!r.ok) {
          setAdminToken('')
          localStorage.removeItem('wci_admin_token')
        } else {
          loadData()
        }
      })
      .catch(() => {}) // Server might be starting
  }, []) // eslint-disable-line

  // ── Toast ─────────────────────────────────────────────
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, visible: true })
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3200)
  }, [])

  // ── Pending badge count ───────────────────────────────
  const pendingCount = allBookings.filter(b => b.status === 'pending').length

  return (
    <AdminContext.Provider value={{
      adminToken,
      login, logout,
      allCampsites, setAllCampsites,
      allBookings,  setAllBookings,
      loadData,
      toast, showToast,
      pendingCount,
    }}>
      {children}
    </AdminContext.Provider>
  )
}

export const useAdmin = () => {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider')
  return ctx
}
