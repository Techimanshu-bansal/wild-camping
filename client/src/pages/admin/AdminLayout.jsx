import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext'

export default function AdminLayout({ children }) {
  const { logout, pendingCount, showToast } = useAdmin()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const path    = location.pathname
  const isActive = (to) => path === to || (to !== '/admin' && path.startsWith(to))

  // Breadcrumb label
  const labels = {
    '/admin':             'Dashboard',
    '/admin/campsites':   'Campsites',
    '/admin/campsites/add': 'Add Campsite',
    '/admin/bookings':    'Bookings',
  }
  const breadcrumb = labels[path] || 'Admin'

  const handleLogout = () => {
    if (window.confirm('Sign out?')) logout()
  }

  return (
    <div className="app-shell" style={{ display: 'flex' }}>

      {/* SIDEBAR */}
      <aside className={`sidebar${collapsed ? ' collapsed' : ''}${mobileOpen ? ' mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <i className="fa-solid fa-campground"></i>
          <span>WildCamp</span>
          <button className="sidebar-toggle" onClick={() => {
            if (window.innerWidth <= 768) setMobileOpen(o => !o)
            else setCollapsed(o => !o)
          }}>
            <i className="fa-solid fa-bars"></i>
          </button>
        </div>

        <nav className="sidebar-nav">
          <Link to="/admin"            className={`nav-item${isActive('/admin') && path === '/admin' ? ' active' : ''}`}>
            <i className="fa-solid fa-chart-pie"></i><span>Dashboard</span>
          </Link>
          <Link to="/admin/campsites"  className={`nav-item${isActive('/admin/campsites') ? ' active' : ''}`}>
            <i className="fa-solid fa-campground"></i><span>Campsites</span>
          </Link>
          <Link to="/admin/campsites/add" className={`nav-item${path === '/admin/campsites/add' ? ' active' : ''}`}>
            <i className="fa-solid fa-circle-plus"></i><span>Add Campsite</span>
          </Link>
          <Link to="/admin/bookings"   className={`nav-item${isActive('/admin/bookings') ? ' active' : ''}`}>
            <i className="fa-solid fa-calendar-check"></i><span>Bookings</span>
            {pendingCount > 0 && <span className="nav-badge">{pendingCount}</span>}
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="admin-info">
            <div className="admin-avatar">AD</div>
            <div>
              <div className="admin-name">Admin</div>
              <div className="admin-role">Super Admin</div>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout} title="Logout">
            <i className="fa-solid fa-right-from-bracket"></i>
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className={`main-content${collapsed ? ' collapsed' : ''}`} id="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-btn" onClick={() => setMobileOpen(o => !o)}>
              <i className="fa-solid fa-bars"></i>
            </button>
            <div className="breadcrumb">
              <i className="fa-solid fa-house"></i>
              <span>{breadcrumb}</span>
            </div>
          </div>
          <div className="topbar-right">
            <a href="/" target="_blank" className="topbar-icon-btn btn-view-site" title="View Live Site">
              <i className="fa-solid fa-arrow-up-right-from-square"></i>
            </a>
          </div>
        </header>

        {/* Admin Toast */}
        <AdminToast />

        {children}
      </main>
    </div>
  )
}

function AdminToast() {
  const { toast } = useAdmin()
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' }
  return (
    <div className={`admin-toast ${toast.type}${toast.visible ? ' show' : ''}`}>
      <i className={`fa-solid ${icons[toast.type] || 'fa-circle-info'}`}></i> {toast.message}
    </div>
  )
}
