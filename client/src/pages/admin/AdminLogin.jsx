import { useState } from 'react'
import { useAdmin } from '../../context/AdminContext'

export default function AdminLogin() {
  const { login } = useAdmin()
  const [email,   setEmail]   = useState('admin@wildcampindia.com')
  const [pass,    setPass]    = useState('admin123')
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const result = await login(email, pass)
    if (!result.success) setError(result.error)
    setLoading(false)
  }

  return (
    <div className="login-screen" style={{ display: 'flex' }}>
      <div className="login-card">
        <div className="login-logo">
          <i className="fa-solid fa-campground"></i>
          <span>WildCamp India</span>
        </div>
        <h2>Admin Portal</h2>
        <p className="login-sub">Manage campsites, bookings and listings</p>

        <form onSubmit={handleSubmit}>
          <div className="lg-group">
            <label><i className="fa-solid fa-envelope"></i> Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="lg-group">
            <label><i className="fa-solid fa-lock"></i> Password</label>
            <div className="pwd-wrap">
              <input
                type={showPwd ? 'text' : 'password'}
                value={pass}
                onChange={e => setPass(e.target.value)}
                required
              />
              <button type="button" className="pwd-eye" onClick={() => setShowPwd(v => !v)}>
                <i className={`fa-solid ${showPwd ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
          </div>

          <p className="login-hint">
            <i className="fa-solid fa-circle-info"></i> Demo: admin@wildcampindia.com / admin123
          </p>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="btn-login" disabled={loading}>
            <i className="fa-solid fa-right-to-bracket"></i> {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
      <div className="login-bg"></div>
    </div>
  )
}
