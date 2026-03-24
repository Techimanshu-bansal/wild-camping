import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext'

const INR     = n => '₹' + Number(n).toLocaleString('en-IN')
const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export default function Dashboard() {
  const { allCampsites, allBookings, loadData } = useAdmin()

  useEffect(() => { loadData() }, [loadData])

  const totalRev = allBookings.reduce((s, b) => s + (b.total || 0), 0)
  const pending  = allBookings.filter(b => b.status === 'pending').length
  const recent   = [...allBookings].reverse().slice(0, 5)

  return (
    <section className="view" id="view-dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's what's happening with WildCamp India.</p>
      </div>

      {/* Stat Cards */}
      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-icon green"><i className="fa-solid fa-campground"></i></div>
          <div className="stat-info">
            <div className="stat-num">{allCampsites.length}</div>
            <div className="stat-label">Total Campsites</div>
          </div>
          <div className="stat-trend up"><i className="fa-solid fa-arrow-trend-up"></i> Active</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue"><i className="fa-solid fa-calendar-check"></i></div>
          <div className="stat-info">
            <div className="stat-num">{allBookings.length}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-trend up"><i className="fa-solid fa-arrow-trend-up"></i> All time</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><i className="fa-solid fa-indian-rupee-sign"></i></div>
          <div className="stat-info">
            <div className="stat-num">{INR(totalRev)}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
          <div className="stat-trend up"><i className="fa-solid fa-arrow-trend-up"></i> Gross</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><i className="fa-solid fa-clock-rotate-left"></i></div>
          <div className="stat-info">
            <div className="stat-num">{pending}</div>
            <div className="stat-label">Pending Bookings</div>
          </div>
          <div className="stat-trend down"><i className="fa-solid fa-arrow-trend-down"></i> Needs attention</div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="dashboard-grid">
        <div className="dash-panel">
          <div className="panel-header">
            <h3><i className="fa-solid fa-clock-rotate-left"></i> Recent Bookings</h3>
            <Link to="/admin/bookings" className="btn-link">View All →</Link>
          </div>
          {recent.length === 0
            ? <p style={{ fontSize: '0.85rem', color: '#94a3b8', padding: '16px 0' }}>No bookings yet.</p>
            : recent.map(b => (
              <div className="mini-booking-row" key={b.ref}>
                <div className="mini-avatar">{(b.fname?.[0] || '?')}{b.lname?.[0] || ''}</div>
                <div className="mini-info">
                  <div className="mini-name">{b.fname} {b.lname}</div>
                  <div className="mini-camp">{b.campsite} · {fmtDate(b.checkin)}</div>
                </div>
                <div className="mini-amount">{INR(b.total || 0)}</div>
              </div>
            ))
          }
        </div>

        <div className="dash-panel">
          <div className="panel-header">
            <h3><i className="fa-solid fa-campground"></i> Campsite Status</h3>
            <Link to="/admin/campsites" className="btn-link">Manage →</Link>
          </div>
          {allCampsites.slice(0, 6).map(c => (
            <div className="cs-status-row" key={c.id}>
              <div className={`cs-dot ${c.status || 'active'}`}></div>
              <div className="cs-name">{c.name}</div>
              <div className="cs-price">{INR(c.price || 0)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="quick-add-cta">
        <div>
          <h3>Ready to add a new campsite?</h3>
          <p>Publish a new campsite listing in minutes with our step-by-step form.</p>
        </div>
        <Link to="/admin/campsites/add" className="btn-primary" style={{ textDecoration: 'none' }}>
          <i className="fa-solid fa-circle-plus"></i> Add New Campsite
        </Link>
      </div>
    </section>
  )
}
