import { useEffect, useState } from 'react'
import { Link }   from 'react-router-dom'
import { useApp }  from '../context/AppContext'
import { useUser } from '../context/UserContext'

export default function Navbar() {
  const { openModal, toggleMenu }   = useApp()
  const { user, logout }            = useUser()
  const [scrolled, setScrolled]     = useState(false)
  const [dropOpen, setDropOpen]     = useState(false)

  const displayName = user?.name  || 'Profile'
  const displaySub  = user?.phone ? `+91 ${user.phone}` : (user?.email || '')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!dropOpen) return
    const close = () => setDropOpen(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [dropOpen])

  return (
    <nav
      className="navbar"
      style={{
        padding:   scrolled ? (window.innerWidth <= 768 ? '12px 20px' : '12px 30px')
                             : (window.innerWidth <= 768 ? '14px 20px' : '18px 60px'),
        boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.3)' : 'none',
      }}
    >
      <div className="nav-brand">
        <i className="fa-solid fa-campground"></i>
        <span>WildCamp India</span>
      </div>
      <ul className="nav-links">
        <li><a href="#rooms">Campsites</a></li>
        <li><a href="#amenities">Experiences</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
      <div className="nav-right">
        {user ? (
          <div style={{ position: 'relative' }}>
            <button
              className="btn-nav"
              onClick={e => { e.stopPropagation(); setDropOpen(o => !o) }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <i className="fa-solid fa-circle-user"></i>
              {displayName.split(' ')[0]}
              <i className={`fa-solid fa-chevron-${dropOpen ? 'up' : 'down'}`} style={{ fontSize: '11px' }}></i>
            </button>
            {dropOpen && (
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                background: '#fff', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                minWidth: '200px', overflow: 'hidden', zIndex: 999,
              }}>
                {/* User info */}
                <div style={{ padding: '12px 16px', borderBottom: '1px solid #f3f4f6' }}>
                  <p style={{ margin: 0, fontWeight: 600, color: '#1f2937', fontSize: '14px' }}>{displayName}</p>
                  {displaySub && <p style={{ margin: 0, color: '#6b7280', fontSize: '12px' }}>{displaySub}</p>}
                </div>
                {/* My Profile */}
                <Link
                  to="/profile"
                  onClick={() => setDropOpen(false)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '11px 16px', color: '#374151', textDecoration: 'none',
                    fontSize: '14px', fontWeight: 500, borderBottom: '1px solid #f3f4f6',
                  }}
                >
                  <i className="fa-solid fa-user-pen" style={{ color: '#6b7280' }}></i> My Profile
                </Link>
                {/* Sign Out */}
                <button
                  onClick={() => { logout(); setDropOpen(false) }}
                  style={{
                    width: '100%', padding: '11px 16px', border: 'none', background: 'none',
                    textAlign: 'left', cursor: 'pointer', color: '#dc2626', fontSize: '14px',
                    fontWeight: 500, display: 'flex', alignItems: 'center', gap: '10px',
                  }}
                >
                  <i className="fa-solid fa-right-from-bracket"></i> Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="btn-nav" onClick={() => openModal('login')}>Sign In</button>
        )}
        <button className="hamburger" onClick={toggleMenu} aria-label="Toggle navigation menu">
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  )
}
