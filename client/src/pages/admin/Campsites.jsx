import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext'

export default function Campsites() {
  const { allCampsites, loadData, adminToken, showToast } = useAdmin()
  const navigate = useNavigate()
  const [search,     setSearch]     = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFil,  setStatusFil]  = useState('all')

  useEffect(() => { loadData() }, [loadData])

  const filtered = allCampsites.filter(c => {
    const q = search.toLowerCase()
    const matchQ = !q || c.name?.toLowerCase().includes(q) || c.location?.toLowerCase().includes(q) || c.state?.toLowerCase().includes(q)
    const matchT = typeFilter === 'all' || c.type === typeFilter
    const matchS = statusFil === 'all' || (c.status || 'active') === statusFil
    return matchQ && matchT && matchS
  })

  const toggleStatus = async (c) => {
    const newStatus = (c.status === 'active' || !c.status) ? 'inactive' : 'active'
    const res = await fetch(`/api/campsites/${c.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body: JSON.stringify({ ...c, status: newStatus }),
    })
    if (res.ok) { await loadData(); showToast(`Marked as ${newStatus}.`, 'info') }
  }

  const deleteCamp = async (c) => {
    if (!window.confirm(`Delete "${c.name}"? This cannot be undone.`)) return
    const res = await fetch(`/api/campsites/${c.id}`, {
      method: 'DELETE', headers: { 'x-admin-token': adminToken },
    })
    if (res.ok) { await loadData(); showToast('Campsite deleted.', 'error') }
  }

  return (
    <section className="view">
      <div className="page-header">
        <div>
          <h1>Campsites</h1>
          <p>Manage all published and draft campsite listings.</p>
        </div>
        <Link to="/admin/campsites/add" className="btn-primary" style={{ textDecoration: 'none' }}>
          <i className="fa-solid fa-circle-plus"></i> Add Campsite
        </Link>
      </div>

      {/* Filters */}
      <div className="table-controls">
        <div className="search-bar-admin">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Search campsites…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="filter-group">
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option>Basic</option><option>Deluxe</option><option>Luxury</option><option>Glamping</option>
          </select>
          <select value={statusFil} onChange={e => setStatusFil(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option><option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Campsite</th><th>Location</th><th>Type</th>
              <th>Price/Night</th><th>Rating</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody id="campsites-tbody">
            {filtered.length === 0
              ? <tr><td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8', padding: '32px' }}>No campsites found.</td></tr>
              : filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div className="camp-name-cell">
                      <div className="camp-thumb" style={{ backgroundImage: `url('${c.image}')` }}></div>
                      <div>
                        <div className="camp-title">{c.name}</div>
                        <div className="camp-area">{c.area} · {c.capacity}</div>
                      </div>
                    </div>
                  </td>
                  <td>{c.location}, {c.state}</td>
                  <td><span className={`type-badge ${c.type?.toLowerCase()}`}>{c.type}</span></td>
                  <td><strong>₹{(c.price||0).toLocaleString('en-IN')}</strong></td>
                  <td>
                    <div className="star-rating">
                      <i className="fa-solid fa-star"></i>
                      <span>{c.rating || 'N/A'}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${c.status || 'active'}`}>
                      <span className="status-dot"></span>{c.status || 'active'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon edit"   title="Edit"          onClick={() => navigate(`/admin/campsites/edit/${c.id}`)}><i className="fa-solid fa-pen"></i></button>
                      <button className="btn-icon toggle" title="Toggle Status"  onClick={() => toggleStatus(c)}><i className="fa-solid fa-power-off"></i></button>
                      <button className="btn-icon delete" title="Delete"         onClick={() => deleteCamp(c)}><i className="fa-solid fa-trash"></i></button>
                    </div>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </section>
  )
}
