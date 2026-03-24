import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const UserContext = createContext(null)

export function UserProvider({ children }) {
  const [user,  setUser]  = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('wci_user_token') || '')

  // Restore session on mount
  useEffect(() => {
    if (!token) return
    fetch('/api/users/me', { headers: { 'x-user-token': token } })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) setUser(data)
        else { setToken(''); localStorage.removeItem('wci_user_token') }
      })
      .catch(() => {})
  }, []) // eslint-disable-line

  const _setSession = useCallback((t, u) => {
    setToken(t); setUser(u)
    localStorage.setItem('wci_user_token', t)
  }, [])

  // ── OTP ──────────────────────────────────────────────
  const sendOtp = useCallback(async (phone) => {
    try {
      const res  = await fetch('/api/users/otp/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })
      const data = await res.json()
      return res.ok ? { success: true, devOtp: data.devOtp } : { success: false, error: data.error }
    } catch { return { success: false, error: 'Cannot connect to server.' } }
  }, [])

  const verifyOtp = useCallback(async (phone, otp) => {
    try {
      const res  = await fetch('/api/users/otp/verify', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otp }),
      })
      const data = await res.json()
      if (res.ok) { _setSession(data.token, data.user); return { success: true, isNewUser: data.isNewUser } }
      return { success: false, error: data.error }
    } catch { return { success: false, error: 'Cannot connect to server.' } }
  }, [_setSession])

  // ── Profile update ────────────────────────────────────
  const updateProfile = useCallback(async (data) => {
    try {
      const res  = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-user-token': token },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (res.ok) { setUser(json.user); return { success: true } }
      return { success: false, error: json.error }
    } catch { return { success: false, error: 'Cannot connect to server.' } }
  }, [token])

  // ── Logout ────────────────────────────────────────────
  const logout = useCallback(async () => {
    try { await fetch('/api/users/logout', { method: 'POST', headers: { 'x-user-token': token } }) } catch {}
    setUser(null); setToken('')
    localStorage.removeItem('wci_user_token')
  }, [token])

  // ── OAuth callback ────────────────────────────────────
  const handleOAuthCallback = useCallback(({ token: t, user: u }) => {
    _setSession(t, u)
  }, [_setSession])

  return (
    <UserContext.Provider value={{ user, token, sendOtp, verifyOtp, updateProfile, logout, handleOAuthCallback }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser must be used within UserProvider')
  return ctx
}
