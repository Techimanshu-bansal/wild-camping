import { useState, useEffect, useRef, useCallback } from 'react'
import { useApp } from '../context/AppContext'

const SLIDES = [
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1800&q=90',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1800&q=90',
  'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=1800&q=90',
  'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=1800&q=90',
  'https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1800&q=90',
]

// Debounce helper
function debounce(fn, ms) {
  let t
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms) }
}

export default function Hero() {
  const { searchState, setSearchState, showToast, setSearchQuery, setActiveFilter } = useApp()
  const [current, setCurrent]         = useState(0)
  const [suggestions, setSuggestions] = useState([])
  const [showDrop, setShowDrop]       = useState(false)
  const [loading, setLoading]         = useState(false)
  const dropRef = useRef(null)

  // ── Slideshow ──
  useEffect(() => {
    const t = setInterval(() => setCurrent(c => (c + 1) % SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  // ── Close dropdown on outside click ──
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setShowDrop(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // ── Places API (New) — pure REST fetch, no SDK ──
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetchSuggestions = useCallback(debounce(async (input) => {
    const apiKey = import.meta.env.VITE_GOOGLE_PLACES_API_KEY
    if (!input || input.length < 2 || !apiKey) { setSuggestions([]); return }
    setLoading(true)
    try {
      const res = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
        },
        body: JSON.stringify({
          input,
          includedRegionCodes: ['in'],
          languageCode: 'en',
        }),
      })
      const data = await res.json()
      if (data.suggestions?.length) {
        setSuggestions(data.suggestions.slice(0, 5))
        setShowDrop(true)
      } else {
        setSuggestions([])
      }
    } catch {
      setSuggestions([])
    } finally {
      setLoading(false)
    }
  }, 300), [])

  const handleDestInput = (e) => {
    const val = e.target.value
    setSearchState(s => ({ ...s, destination: val }))
    fetchSuggestions(val)
  }

  const handleSuggestionClick = (s) => {
    const pp  = s.placePrediction
    const val = pp?.structuredFormat?.mainText?.text || pp?.text?.text || ''
    setSearchState(st => ({ ...st, destination: val }))
    setSuggestions([])
    setShowDrop(false)
  }

  const today    = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]

  const handleSearch = () => {
    const dest = searchState.destination?.trim()
    const { checkin, checkout } = searchState
    if (!dest) { showToast('⚠️ Please enter a destination.'); return }
    if (!checkin || !checkout) { showToast('⚠️ Please select check-in and check-out dates.'); return }
    if (new Date(checkout) <= new Date(checkin)) { showToast('⚠️ Check-out must be after check-in.'); return }
    setSearchQuery(dest)
    setActiveFilter('all')
    showToast(`🔍 Showing campsites matching "${dest}"`)
    setTimeout(() => document.getElementById('rooms')?.scrollIntoView({ behavior: 'smooth' }), 400)
  }

  return (
    <section className="hero">
      {/* ── Slideshow layers ── */}
      {SLIDES.map((src, i) => (
        <div
          key={i}
          className="hero-slide-bg"
          style={{ backgroundImage: `url('${src}')`, opacity: i === current ? 1 : 0 }}
        />
      ))}

      <div className="hero-overlay"></div>

      <div className="hero-content">
        <div className="hero-badge"><i className="fa-solid fa-fire"></i> India's #1 Camping Platform</div>
        <h1>Explore India's<br />Wild Side</h1>
        <p>Premium camping tents across India's most breathtaking Himalayan valleys, forests, rivers &amp; deserts.</p>
        <div className="hero-cta-row">
          <a href="#rooms" className="btn-hero-primary">
            <i className="fa-solid fa-campground"></i> Browse Campsites
          </a>
          <a href="#amenities" className="btn-hero-secondary">
            <i className="fa-solid fa-play"></i> Our Experiences
          </a>
        </div>
      </div>

      {/* ── Floating animated tags ── */}
      <div className="hero-float-tags">
        <span className="hero-float-tag"><i className="fa-solid fa-mountain"></i> Himalayan Treks</span>
        <span className="hero-float-tag"><i className="fa-solid fa-water"></i> River Rafting</span>
        <span className="hero-float-tag"><i className="fa-solid fa-star"></i> Stargazing Nights</span>
      </div>

      {/* ── Slide dots ── */}
      <div className="hero-dots">
        {SLIDES.map((_, i) => (
          <button key={i} className={`hero-dot${i === current ? ' active' : ''}`} onClick={() => setCurrent(i)} />
        ))}
      </div>

      <div className="hero-scroll">
        <i className="fa-solid fa-chevron-down"></i>
        <span>Scroll</span>
      </div>

      {/* Search Bar */}
      <div className="search-card">
        <div className="search-field" style={{ position: 'relative' }}>
          <label><i className="fa-solid fa-location-dot"></i> Campsite / Location</label>
          <input
            type="text"
            placeholder="Manali, Himachal Pradesh"
            value={searchState.destination}
            onChange={handleDestInput}
            onFocus={() => suggestions.length > 0 && setShowDrop(true)}
            autoComplete="off"
          />
          {/* Places suggestions dropdown */}
          {showDrop && (suggestions.length > 0 || loading) && (
            <div className="places-dropdown" ref={dropRef}>
              {loading && suggestions.length === 0 && (
                <div className="places-item" style={{ color: '#9ca3af', fontStyle: 'italic' }}>
                  <i className="fa-solid fa-circle-notch fa-spin places-item-icon"></i>
                  <div><div className="places-item-main">Searching...</div></div>
                </div>
              )}
              {suggestions.map((s, i) => {
                const pp   = s.placePrediction
                const main = pp?.structuredFormat?.mainText?.text || pp?.text?.text || ''
                const sec  = pp?.structuredFormat?.secondaryText?.text || ''
                return (
                  <div key={i} className="places-item" onMouseDown={() => handleSuggestionClick(s)}>
                    <i className="fa-solid fa-location-dot places-item-icon"></i>
                    <div>
                      <div className="places-item-main">{main}</div>
                      {sec && <div className="places-item-secondary">{sec}</div>}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
        <div className="search-field">
          <label><i className="fa-solid fa-calendar-check"></i> Check-In</label>
          <input
            type="date"
            min={today}
            value={searchState.checkin}
            onChange={e => setSearchState(s => ({ ...s, checkin: e.target.value }))}
          />
        </div>
        <div className="search-field">
          <label><i className="fa-solid fa-calendar-xmark"></i> Check-Out</label>
          <input
            type="date"
            min={tomorrow}
            value={searchState.checkout}
            onChange={e => setSearchState(s => ({ ...s, checkout: e.target.value }))}
          />
        </div>
        <div className="search-field">
          <label><i className="fa-solid fa-user-group"></i> Guests</label>
          <select
            value={searchState.guests}
            onChange={e => setSearchState(s => ({ ...s, guests: e.target.value }))}
          >
            <option>1 Guest</option>
            <option>2 Guests</option>
            <option>3 Guests</option>
            <option>4 Guests</option>
            <option>5+ Guests</option>
          </select>
        </div>
        <button className="btn-search" onClick={handleSearch}>
          <i className="fa-solid fa-magnifying-glass"></i> Search
        </button>
      </div>
    </section>
  )
}
