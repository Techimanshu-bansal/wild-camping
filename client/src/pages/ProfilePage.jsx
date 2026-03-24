import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { useApp }  from '../context/AppContext'

export default function ProfilePage() {
  const { user, token, updateProfile, sendOtp, logout } = useUser()
  const { showToast }                                   = useApp()
  const navigate                                        = useNavigate()

  // OAuth users have no phone yet; phone-login users already have it
  const needsPhone = !user?.phone

  const [step,      setStep]      = useState('details') // 'details' | 'otp'
  const [form,      setForm]      = useState({ name: user?.name || '', email: user?.email || '', phone: '' })
  const [otp,       setOtp]       = useState('')
  const [devOtp,    setDevOtp]    = useState('')
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState('')
  const [countdown, setCountdown] = useState(0)
  const timerRef = useRef(null)

  // Redirect if not logged in
  if (!token) { navigate('/'); return null }

  const set = (field) => (e) => { setError(''); setForm(f => ({ ...f, [field]: e.target.value })) }

  const startCountdown = () => {
    setCountdown(60)
    timerRef.current = setInterval(() => {
      setCountdown(c => { if (c <= 1) { clearInterval(timerRef.current); return 0 } return c - 1 })
    }, 1000)
  }

  // Step 1: validate details; if OAuth user send phone OTP, else save directly
  const handleDetails = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Full name is required.')

    if (!needsPhone) {
      // Phone-login user — just update name/email
      setLoading(true)
      const res = await updateProfile({ name: form.name, email: form.email })
      setLoading(false)
      if (res.success) { showToast(`Welcome, ${form.name} 🏕️`); navigate('/') }
      else setError(res.error)
      return
    }

    // OAuth user — send OTP to their phone number
    if (form.phone.replace(/\D/g, '').length < 10) return setError('Enter a valid 10-digit mobile number.')
    setLoading(true)
    const res = await sendOtp(form.phone)
    setLoading(false)
    if (res.success) {
      setDevOtp(res.devOtp || '')
      setStep('otp')
      startCountdown()
    } else {
      setError(res.error)
    }
  }

  // Step 2: verify OTP + save all profile fields together
  const handleVerifyAndSave = async (e) => {
    e.preventDefault()
    if (otp.length !== 6) return setError('Enter the 6-digit OTP.')
    setLoading(true)
    const res = await updateProfile({ name: form.name, email: form.email, phone: form.phone, otp })
    setLoading(false)
    if (res.success) {
      showToast(`Welcome, ${form.name} 🏕️`)
      navigate('/')
    } else {
      setError(res.error)
    }
  }

  const handleResend = async () => {
    if (countdown > 0) return
    setError(''); setOtp(''); setDevOtp('')
    setLoading(true)
    const res = await sendOtp(form.phone)
    setLoading(false)
    if (res.success) { setDevOtp(res.devOtp || ''); startCountdown() }
    else setError(res.error)
  }

  const inputStyle = {
    width: '100%', padding: '12px 14px', border: '1.5px solid #e5e7eb',
    borderRadius: '8px', fontSize: '15px', outline: 'none', boxSizing: 'border-box',
  }

  const errorBox = error ? (
    <p style={{
      color: '#dc2626', fontSize: '13px', marginBottom: '16px',
      padding: '10px 14px', background: '#fef2f2', borderRadius: '8px',
      border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '8px',
    }}>
      <i className="fa-solid fa-circle-exclamation"></i>{error}
    </p>
  ) : null

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a4731 0%, #2d6a4f 50%, #40916c 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <div style={{
        background: '#fff', borderRadius: '20px', padding: '40px',
        width: '100%', maxWidth: '440px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '68px', height: '68px', background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <i
              className={`fa-solid ${step === 'otp' ? 'fa-mobile-screen' : 'fa-user-pen'}`}
              style={{ fontSize: '28px', color: '#2d6a4f' }}
            ></i>
          </div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#1f2937' }}>
            {step === 'otp' ? 'Verify Mobile' : 'Complete Your Profile'}
          </h1>
          <p style={{ margin: '8px 0 0', color: '#6b7280', fontSize: '14px' }}>
            {step === 'otp'
              ? <><span>OTP sent to </span><strong>+91 {form.phone}</strong></>
              : needsPhone
                ? 'Add your mobile number to complete sign-in'
                : `Signed in as +91 ${user?.phone}`}
          </p>
        </div>

        {/* ── STEP 1: Details ── */}
        {step === 'details' && (
          <form onSubmit={handleDetails}>
            {/* Name */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 600, color: '#374151', marginBottom: '6px', fontSize: '14px' }}>
                Full Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Rahul Sharma"
                value={form.name}
                onChange={set('name')}
                required
                style={inputStyle}
              />
            </div>

            {/* Email — pre-filled from Google, read-only feel */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontWeight: 600, color: '#374151', marginBottom: '6px', fontSize: '14px' }}>
                Email Address{' '}
                {needsPhone
                  ? <span style={{ color: '#9ca3af', fontWeight: 400, fontSize: '12px' }}>(from Google)</span>
                  : <span style={{ color: '#9ca3af', fontWeight: 400, fontSize: '12px' }}>(optional)</span>}
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={set('email')}
                style={{ ...inputStyle, background: form.email ? '#f9fafb' : '#fff' }}
              />
            </div>

            {/* Phone — only for OAuth users who don't have one yet */}
            {needsPhone && (
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: 600, color: '#374151', marginBottom: '6px', fontSize: '14px' }}>
                  Mobile Number <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <span style={{
                    padding: '12px 14px', background: '#f3f4f6',
                    border: '1.5px solid #e5e7eb', borderRadius: '8px',
                    color: '#374151', fontWeight: 600, fontSize: '14px', whiteSpace: 'nowrap',
                  }}>🇮🇳 +91</span>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={e => { setError(''); setForm(f => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })) }}
                    style={{ ...inputStyle, flex: 1 }}
                  />
                </div>
              </div>
            )}

            {!needsPhone && <div style={{ marginBottom: '20px' }} />}

            {errorBox}

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '14px',
              background: loading ? '#9ca3af' : 'linear-gradient(135deg, #2d6a4f, #40916c)',
              color: '#fff', border: 'none', borderRadius: '10px',
              fontWeight: 700, fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}>
              {loading
                ? <><i className="fa-solid fa-spinner fa-spin"></i> {needsPhone ? 'Sending OTP…' : 'Saving…'}</>
                : needsPhone
                  ? <><i className="fa-solid fa-paper-plane"></i> Send OTP</>
                  : <><i className="fa-solid fa-check"></i> Save &amp; Continue</>
              }
            </button>

            <button type="button" onClick={() => { logout(); navigate('/') }} style={{
              width: '100%', marginTop: '14px', padding: '10px',
              background: 'none', border: 'none', color: '#9ca3af',
              fontSize: '13px', cursor: 'pointer',
            }}>
              Sign out and go back
            </button>
          </form>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyAndSave}>
            {/* Dev OTP banner */}
            {devOtp && (
              <div style={{
                background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px',
                padding: '10px 14px', marginBottom: '18px',
                display: 'flex', alignItems: 'center', gap: '10px',
              }}>
                <i className="fa-solid fa-flask" style={{ color: '#16a34a', fontSize: '14px' }}></i>
                <span style={{ fontSize: '13px', color: '#15803d' }}>
                  <strong>Dev OTP:</strong>&nbsp;
                  <span style={{ fontFamily: 'monospace', fontSize: '20px', letterSpacing: '6px', fontWeight: 700 }}>{devOtp}</span>
                </span>
              </div>
            )}

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontWeight: 600, color: '#374151', marginBottom: '6px', fontSize: '14px' }}>
                6-Digit OTP
              </label>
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

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '14px',
              background: loading ? '#9ca3af' : 'linear-gradient(135deg, #2d6a4f, #40916c)',
              color: '#fff', border: 'none', borderRadius: '10px',
              fontWeight: 700, fontSize: '16px', cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            }}>
              {loading
                ? <><i className="fa-solid fa-spinner fa-spin"></i> Saving…</>
                : <><i className="fa-solid fa-check"></i> Verify &amp; Save</>
              }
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

            <button type="button" onClick={() => { setStep('details'); setOtp(''); setError(''); clearInterval(timerRef.current); setCountdown(0) }} style={{
              width: '100%', marginTop: '8px', padding: '10px',
              background: 'none', border: 'none', color: '#9ca3af',
              fontSize: '13px', cursor: 'pointer',
            }}>
              ← Change mobile number
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
