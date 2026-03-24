import { useEffect, useState } from 'react'
import { useAdmin } from '../../context/AdminContext'

const fmtDate = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
const INR     = n => '₹' + Number(n).toLocaleString('en-IN')

export default function Bookings() {
  const { allBookings, loadData, adminToken, showToast } = useAdmin()
  const [statusFilter, setStatusFilter]   = useState('all')
  const [selectedRef,  setSelectedRef]    = useState(null)

  useEffect(() => { loadData() }, [loadData])

  const filtered = statusFilter === 'all'
    ? allBookings
    : allBookings.filter(b => b.status === statusFilter)

  const updateStatus = async (ref, status) => {
    const b = allBookings.find(x => x.ref === ref)
    if (!b) return
    const res = await fetch(`/api/bookings/${ref}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body: JSON.stringify({ ...b, status }),
    })
    if (res.ok) { await loadData(); showToast(`Booking ${ref} marked as ${status}.`, status === 'confirmed' ? 'success' : 'error') }
  }

  const exportCSV = () => {
    if (!allBookings.length) { showToast('No bookings to export.', 'info'); return }
    const headers = ['Ref','First Name','Last Name','Email','Phone','Campsite','Check-In','Check-Out','Guests','Total','Status']
    const rows = allBookings.map(b => [b.ref,b.fname,b.lname,b.email,b.phone||'',b.campsite,b.checkin,b.checkout,b.guests,b.total,b.status||'confirmed'])
    const csv  = [headers,...rows].map(r=>r.join(',')).join('\n')
    const a    = document.createElement('a')
    a.href     = URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
    a.download = `WildCamp_Bookings_${new Date().toISOString().slice(0,10)}.csv`
    a.click()
    showToast('CSV exported!', 'success')
  }

  const selected = selectedRef ? allBookings.find(b => b.ref === selectedRef) : null

  return (
    <section className="view">
      <div className="page-header">
        <div><h1>Bookings</h1><p>View and manage all guest bookings.</p></div>
        <button className="btn-secondary" onClick={exportCSV}>
          <i className="fa-solid fa-file-csv"></i> Export CSV
        </button>
      </div>

      {/* Status Tabs */}
      <div className="booking-tabs">
        {['all','pending','confirmed','cancelled'].map(s => (
          <button
            key={s}
            className={`tab${statusFilter === s ? ' active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ref</th><th>Guest</th><th>Campsite</th>
              <th>Check-In</th><th>Check-Out</th><th>Guests</th>
              <th>Total</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {[...filtered].reverse().map(b => (
              <tr key={b.ref}>
                <td><code style={{ fontSize: '0.78rem', color: '#7c3aed' }}>{b.ref}</code></td>
                <td>
                  <div style={{ fontWeight: 600 }}>{b.fname} {b.lname}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{b.email}</div>
                </td>
                <td>{b.campsite}</td>
                <td>{fmtDate(b.checkin)}</td>
                <td>{fmtDate(b.checkout)}</td>
                <td style={{ textAlign: 'center' }}>{b.guests}</td>
                <td><strong style={{ color: 'var(--primary)' }}>{INR(b.total||0)}</strong></td>
                <td>
                  <span className={`status-badge ${b.status||'confirmed'}`}>
                    <span className="status-dot"></span>{b.status||'confirmed'}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    <button className="btn-icon view"   title="View"    onClick={() => setSelectedRef(b.ref)}><i className="fa-solid fa-eye"></i></button>
                    <button className="btn-icon edit"   title="Confirm" onClick={() => updateStatus(b.ref,'confirmed')}><i className="fa-solid fa-check"></i></button>
                    <button className="btn-icon delete" title="Cancel"  onClick={() => updateStatus(b.ref,'cancelled')}><i className="fa-solid fa-ban"></i></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} style={{ textAlign: 'center', color: '#94a3b8', padding: 32 }}>No bookings found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Booking Detail Modal */}
      {selected && (
        <div className="confirm-overlay" style={{ display: 'flex' }} onClick={e => e.target === e.currentTarget && setSelectedRef(null)}>
          <div className="confirm-box booking-detail-box">
            <button className="modal-x" onClick={() => setSelectedRef(null)}><i className="fa-solid fa-xmark"></i></button>
            <div id="booking-detail-inner">
              <div className="bd-header">
                <div className="bd-ref">Booking Reference</div>
                <div className="bd-campname">{selected.campsite}</div>
                <div className="bd-status-row">
                  <span className={`status-badge ${selected.status||'confirmed'}`}>
                    <span className="status-dot"></span>{selected.status||'confirmed'}
                  </span>
                  <code style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.78rem' }}>{selected.ref}</code>
                </div>
              </div>
              <div className="bd-body">
                {[
                  ['Guest Name', `${selected.fname} ${selected.lname}`],
                  ['Email',      selected.email],
                  ['Phone',      selected.phone || '—'],
                  ['Check-In',   fmtDate(selected.checkin)],
                  ['Check-Out',  fmtDate(selected.checkout)],
                  ['Nights',     Math.max(1, Math.round((new Date(selected.checkout) - new Date(selected.checkin)) / 86400000))],
                  ['Guests',     selected.guests],
                  ['Requests',   selected.requests || 'None'],
                  ['Total Paid', INR(selected.total||0)],
                  ['Booked On',  selected.bookedOn ? new Date(selected.bookedOn).toLocaleString('en-IN') : '—'],
                ].map(([label, val]) => (
                  <div className="bd-row" key={label}>
                    <span className="bd-label">{label}</span>
                    <span className="bd-value">{val}</span>
                  </div>
                ))}
              </div>
              <div className="bd-actions">
                <button className="btn-primary btn-sm" onClick={() => { updateStatus(selected.ref,'confirmed'); setSelectedRef(null) }}>
                  <i className="fa-solid fa-check"></i> Confirm
                </button>
                <button className="btn-danger btn-sm" onClick={() => { updateStatus(selected.ref,'cancelled'); setSelectedRef(null) }}>
                  <i className="fa-solid fa-ban"></i> Cancel
                </button>
                <button className="btn-secondary btn-sm" onClick={() => setSelectedRef(null)}>Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
