import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

// Atmospheric hover images per camp — different angle/mood from primary
const HOVER_IMGS = {
  alpine:    'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900',
  riverside: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900',
  himalayan: 'https://images.unsplash.com/photo-1600347991756-42e0c82cd81b?w=900',
  forest:    'https://images.unsplash.com/photo-1448375240586-882707db888b?w=900',
  jungle:    'https://images.unsplash.com/photo-1549366021-9f761d450615?w=900',
  desert:    'https://images.unsplash.com/photo-1542401886-65d6c61db217?w=900',
}

const TYPE_BADGE = {
  Basic:    { bg: '#d1fae5', color: '#065f46', border: '1px solid #a7f3d0' },
  Deluxe:   { bg: '#ede9fe', color: '#4c1d95', border: '1px solid #ddd6fe' },
  Luxury:   { bg: '#fef3c7', color: '#78350f', border: '1px solid #fde68a' },
  Glamping: { bg: '#fce7f3', color: '#831843', border: '1px solid #fbcfe8' },
}

const TABS = [
  { key: 'all',      label: 'All',      icon: 'fa-campground'   },
  { key: 'basic',    label: 'Basic',    icon: 'fa-tent'         },
  { key: 'deluxe',   label: 'Deluxe',   icon: 'fa-star-half-stroke' },
  { key: 'luxury',   label: 'Luxury',   icon: 'fa-crown'        },
  { key: 'glamping', label: 'Glamping', icon: 'fa-champagne-glasses' },
]
const INR = n => '₹' + Number(n).toLocaleString('en-IN')

function CampCard({ camp, index }) {
  const { bookRoom } = useApp()
  const navigate     = useNavigate()
  const hoverImg     = HOVER_IMGS[camp.id] || camp.image
  const typeCfg      = TYPE_BADGE[camp.type] || TYPE_BADGE.Basic
  const stars        = Math.round(camp.rating || 0)

  return (
    <div
      className="camp-card-v2"
      style={{ animationDelay: `${index * 0.09}s` }}
    >
      {/* ── Image zone with crossfade ── */}
      <div className="ccv2-img-wrap" onClick={() => navigate(`/camps/${camp.id}`)} style={{ cursor: 'pointer' }}>
        <div className="ccv2-img ccv2-img-primary" style={{ backgroundImage: `url('${camp.image}')` }} />
        <div className="ccv2-img ccv2-img-hover"   style={{ backgroundImage: `url('${hoverImg}')` }} />
        <div className="ccv2-overlay" />

        {/* badges */}
        <div className="ccv2-top-row">
          <span className="ccv2-type-badge" style={{ background: typeCfg.bg, color: typeCfg.color, border: typeCfg.border }}>
            {camp.type}
          </span>
          {camp.featured === 'yes' && <span className="ccv2-featured-badge">⭐ Featured</span>}
        </div>

        {/* location */}
        <div className="ccv2-loc">
          <i className="fa-solid fa-location-dot"></i>
          {camp.location?.split(',')[0]}, {camp.state?.split(' ').slice(-1)[0]}
        </div>

        {/* rating */}
        <div className="ccv2-stars">
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} className={`fa-${i < stars ? 'solid' : 'regular'} fa-star`}></i>
          ))}
          <span style={{ marginLeft: 3 }}>{camp.rating}</span>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="ccv2-body">
        <h3 className="ccv2-title">{camp.name}</h3>
        <p className="ccv2-desc">{camp.description}</p>

        {/* top 3 facilities as pills */}
        {camp.facilities?.length > 0 && (
          <div className="ccv2-pills">
            {camp.facilities.slice(0, 3).map((f, i) => (
              <span key={i} className="ccv2-pill">
                <i className={`fa-solid ${f.icon}`}></i> {f.label}
              </span>
            ))}
          </div>
        )}

        <div className="ccv2-footer">
          <div className="ccv2-price">
            <div className="ccv2-amount">{INR(camp.price)}</div>
            <div className="ccv2-per">/ night per person</div>
          </div>
          <div className="ccv2-actions">
            <button className="ccv2-btn-info" title="Details" onClick={() => navigate(`/camps/${camp.id}`)}>
              <i className="fa-solid fa-circle-info"></i>
            </button>
            <button className="ccv2-btn-book" onClick={() => bookRoom(camp)}>
              Book Now <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Rooms() {
  const { campsites, activeFilter, setActiveFilter, searchQuery, setSearchQuery } = useApp()

  const q = searchQuery.trim().toLowerCase()

  const filtered = campsites
    .filter(c => {
      // type tab filter
      if (activeFilter !== 'all' && c.type?.toLowerCase() !== activeFilter) return false
      // destination search filter
      if (q) {
        const haystack = [
          c.name, c.location, c.state, c.type, c.id
        ].join(' ').toLowerCase()
        return haystack.includes(q)
      }
      return true
    })

  const clearSearch = () => {
    setSearchQuery('')
    setActiveFilter('all')
  }

  return (
    <section className="rooms-v2" id="rooms">
      <div className="rooms-v2-header">
        <h2 className="section-title">Our Camping Experiences</h2>
        <p className="rooms-v2-subtitle">Hover over any camp to preview — click to explore the full experience</p>

        {/* Active search banner */}
        {q && (
          <div className="search-active-bar">
            <i className="fa-solid fa-magnifying-glass"></i>
            Showing results for &ldquo;<strong>{searchQuery}</strong>&rdquo;
            &nbsp;&mdash;&nbsp;{filtered.length} camp{filtered.length !== 1 ? 's' : ''} found
            <button className="search-clear-btn" onClick={clearSearch}>
              <i className="fa-solid fa-xmark"></i> Clear
            </button>
          </div>
        )}

        <div className="filter-tabs-v2">
          {TABS.map(t => (
            <button
              key={t.key}
              className={`tab-v2${activeFilter === t.key ? ' active' : ''}`}
              onClick={() => setActiveFilter(t.key)}
            >
              <i className={`fa-solid ${t.icon}`}></i> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rooms-grid-v2">
        {filtered.map((camp, i) => <CampCard key={camp.id} camp={camp} index={i} />)}
        {filtered.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '64px 0' }}>
            <i className="fa-solid fa-tent-arrow-left-right" style={{ fontSize: 40, color: '#d1fae5', marginBottom: 16, display: 'block' }}></i>
            <p style={{ color: '#94a3b8', fontSize: 15, marginBottom: 12 }}>
              No campsites found{q ? ` for “${searchQuery}”` : ' for this filter'}.
            </p>
            <button
              onClick={clearSearch}
              style={{ background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 22px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}
            >
              Show All Camps
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
