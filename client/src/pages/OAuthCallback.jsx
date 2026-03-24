import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { useApp }  from '../context/AppContext'

export default function OAuthCallback() {
  const { handleOAuthCallback } = useUser()
  const { showToast }           = useApp()
  const navigate                = useNavigate()

  useEffect(() => {
    const params            = new URLSearchParams(window.location.search)
    const token             = params.get('token')
    const id                = params.get('id')
    const name              = params.get('name')
    const email             = params.get('email')
    const phone             = params.get('phone')             || ''
    const isNewUser         = params.get('isNewUser')         === '1'
    const isProfileComplete = params.get('isProfileComplete') === '1'
    const error             = params.get('oauth_error')

    if (error) {
      showToast('Sign-in failed. Please try again.')
      navigate('/', { replace: true })
    } else if (token && id) {
      handleOAuthCallback({ token, user: { id, name, email, phone, isProfileComplete } })
      if (isNewUser || !isProfileComplete || !phone) {
        navigate('/profile', { replace: true })
      } else {
        showToast(`Welcome back, ${name}! 🏕️`)
        navigate('/', { replace: true })
      }
    } else {
      navigate('/', { replace: true })
    }
  }, []) // eslint-disable-line

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '16px' }}>
      <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#2d6a4f' }}></i>
      <p style={{ color: '#6b7280', fontFamily: 'sans-serif' }}>Signing you in…</p>
    </div>
  )
}
