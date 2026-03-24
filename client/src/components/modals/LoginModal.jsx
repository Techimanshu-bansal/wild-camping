import { useState, useEffect, useRef } from 'react'
import { useNavigate }  from 'react-router-dom'
import { useApp }  from '../../context/AppContext'
import { useUser } from '../../context/UserContext'

export default function LoginModal() {
  const { modals, closeModal, showToast } = useApp()
  const { sendOtp, verifyOtp }            = useUser()
  const navigate                          = useNavigate()

  const [step,      setStep]      = useState('phone') // 'phone' | 'otp'
  const [phone,     setPhone]     = useState('')
  const [otp,       setOtp]       = useState('')
  const [devOtp,    setDevOtp]    = useState('')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState('')
  const [countdown, setCountdown] = useState(0)
  const [providers, setProviders] = useState({ google: false, facebook: false })
  const timerRef = useRef(null)

  useEffect(() => {
    if (!modals.login) return
    fetch('/api/users/auth/providers').then(r => r.json()).then(setProviders).catch(() => {})
    return () => clearInterval(timerRef.current)
  }, [modals.login])

  if (!modals.login) return null

  const resetAndClose = () => {
    closeModal('login')
    setStep('phone'); setPhone(''); setOtp(''); setError(''); setDevOtp('')
    clearInterval(timerRef.current); setCountdown(0)
  }

  const startCountdown = () => {
    setCountdown(60)
    timerRef.current = setInterval(() => {
      setCountdown(c => { if (c <= 1) { clearInterval(timerRef.current); return 0 } return c - 1 })
    }, 1000)
  }

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError('')
    if (phone.length < 10) return setError('Enter a valid 10-digit mobile number.')
    setLoading(true)
    const res = await sendOtp(phone)
    setLoading(false)
    if (res.success) {
      setStep('otp'); setDevOtp(res.devOtp || ''); startCountdown()
    } else {
      setError(res.error)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    if (otp.length !== 6) return setError('Enter the 6-digit OTP.')
    setLoading(true)
    const res = await verifyOtp(phone, otp)
    setLoading(false)
    if (res.success) {
      resetAndClose()
      if (res.isNewUser) {
        navigate('/profile')
      } else {
        showToast('Welcome back! 🏕️')
      }
    } else {
      setError(res.error)
    }
  }

  const handleResend = async () => {
    if (countdown > 0) return
    setError(''); setOtp(''); setDevOtp('')
    setLoading(true)
    const res = await sendOtp(phone)
    setLoading(false)
    if (res.success) { setDevOtp(res.devOtp || ''); startCountdown() }
    else setError(res.error)
  }

  const handleOAuth = (provider) => {
    if (!providers[provider]) {
      showToast(`${provider === 'google' ? 'Google' : 'Facebook'} sign-in not configured yet.`)
      return
    }
    window.location.href = `/api/users/auth/${provider}`
  }

  const inputStyle = {
    width: '100%', padding: '12px 14px', border: '1.5px solid #e5e7eb',
    borderRadius: '8px', fontSize: '15px', outline: 'none', boxSizing: 'border-box',
  }

  const errorBox = error ? (
    <p style={{ color: '#dc2626', fontSize: '13px', margin: '0 0 14px', padding: '9px 12px', background: '#fef2f2', borderRadius: '7px', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '7px' }}>
      <i className="fa-solid fa-circle-exclamation"></i>{error}
    </p>
  ) : null

  return (
    <div className="modal-overlay active" onClick={e => e.target === e.currentTarget && resetAndClose()}>
      <div className="modal">
        <button className="modal-close" onClick={resetAndClose}>
          <i className="fa-solid fa-xmark"></i>
        </button>

        {/* ── STEP 1: Phone ── */}
        {step === 'phone' && (
          <>
            <div className="modal-header">
              <i className="fa-solid fa-campground"></i>
              <h2>Welcome to WildCamp</h2>
            </div>
            <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
              Sign in to book your next adventure
            </p>

            <form onSubmit={handleSendOtp}>
              <div className="form-group">
                <label>Mobile Number</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ padding: '12px 14px', background: '#f3f4f6', border: '1.5px solid #e5e7eb', borderRadius: '8px', color: '#374151', fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap' }}>
                    🇮🇳 +91
                  </span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={e => { setError(''); setPhone(e.target.value.replace(/\D/g, '').slice(0, 10)) }}
                    autoFocus
                    style={{ ...inputStyle, flex: 1 }}
                  />
                </div>
              </div>
              {errorBox}
              <button type="submit" className="btn-confirm" disabled={loading}>
                {loading ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>Sending OTP…</> : 'Send OTP'}
              </button>
            </form>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
              <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }}></div>
              <span style={{ color: '#9ca3af', fontSize: '12px', whiteSpace: 'nowrap' }}>or login with</span>
              <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }}></div>
            </div>

            {/* OAuth Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button type="button" onClick={() => handleOAuth('google')} style={{
                width: '100%', padding: '11px 16px', borderRadius: '8px', fontWeight: 600, fontSize: '14px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                border: '1.5px solid #e5e7eb',
                background: providers.google ? '#fff'    : '#f9fafb',
                color:      providers.google ? '#374151' : '#9ca3af',
              }}>
                <i className="fa-brands fa-google" style={{ fontSize: '16px', color: providers.google ? '#ea4335' : 'inherit' }}></i>
                Continue with Google
                {!providers.google && <span style={{ fontSize: '11px', fontWeight: 400 }}>(not configured)</span>}
              </button>

              <button type="button" onClick={() => handleOAuth('facebook')} style={{
                width: '100%', padding: '11px 16px', borderRadius: '8px', fontWeight: 600, fontSize: '14px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                border: providers.facebook ? '1.5px solid transparent' : '1.5px solid #e5e7eb',
                background: providers.facebook ? '#1877f2' : '#f9fafb',
                color:      providers.facebook ? '#fff'    : '#9ca3af',
              }}>
                <i className="fa-brands fa-facebook" style={{ fontSize: '16px' }}></i>
                Continue with Facebook
                {!providers.facebook && <span style={{ fontSize: '11px', fontWeight: 400 }}>(not configured)</span>}
              </button>
            </div>
          </>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === 'otp' && (
          <>
            <div className="modal-header">
              <i className="fa-solid fa-mobile-screen"></i>
              <h2>Enter OTP</h2>
            </div>
            <p style={{ textAlign: 'center', color: '#6b7280', fontSize: '14px', marginBottom: '4px' }}>
              Sent to <strong>+91 {phone}</strong>
            </p>
            <p style={{ textAlign: 'center', marginBottom: '20px' }}>
              <button type="button" onClick={() => { setStep('phone'); setOtp(''); setError(''); clearInterval(timerRef.current); setCountdown(0) }}
                style={{ background: 'none', border: 'none', color: '#2d6a4f', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}>
                Change number
              </button>
            </p>

            {/* Dev OTP banner */}
            {devOtp && (
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '10px 14px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <i className="fa-solid fa-flask" style={{ color: '#16a34a', fontSize: '14px' }}></i>
                <span style={{ fontSize: '13px', color: '#15803d' }}>
                  <strong>Dev OTP:</strong>&nbsp;
                  <span style={{ fontFamily: 'monospace', fontSize: '20px', letterSpacing: '6px', fontWeight: 700 }}>{devOtp}</span>
                </span>
              </div>
            )}

            <form onSubmit={handleVerifyOtp}>
              <div className="form-group">
                <label>6-Digit OTP</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="● ● ● ● ● ●"
                  value={otp}
                  onChange={e => { setError(''); setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)) }}
                  autoFocus
                  style={{ ...inputStyle, fontSize: '26px', letterSpacing: '10px', textAlign: 'center', fontWeight: 700 }}
                />
              </div>
              {errorBox}
              <button type="submit" className="btn-confirm" disabled={loading}>
                {loading ? <><i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '8px' }}></i>Verifying…</> : 'Verify & Sign In'}
              </button>
              <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#6b7280' }}>
                Didn't receive it?{' '}
                <button type="button" onClick={handleResend} disabled={countdown > 0} style={{
                  background: 'none', border: 'none', fontSize: '13px', fontWeight: 600,
                  cursor: countdown > 0 ? 'default' : 'pointer',
                  color: countdown > 0 ? '#9ca3af' : '#2d6a4f',
                  textDecoration: countdown === 0 ? 'underline' : 'none',
                }}>
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                </button>
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
