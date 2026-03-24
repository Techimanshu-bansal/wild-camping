import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const INR = n => '₹' + Number(n).toLocaleString('en-IN')

const PASTEL = [
  { bg: '#fde8d8', color: '#9a3412', border: '#fed7aa' },
  { bg: '#dbeafe', color: '#1e3a8a', border: '#bfdbfe' },
  { bg: '#d1fae5', color: '#064e3b', border: '#a7f3d0' },
  { bg: '#fef3c7', color: '#78350f', border: '#fde68a' },
  { bg: '#ede9fe', color: '#4c1d95', border: '#ddd6fe' },
  { bg: '#fce7f3', color: '#831843', border: '#fbcfe8' },
  { bg: '#cffafe', color: '#164e63', border: '#a5f3fc' },
  { bg: '#ecfdf5', color: '#14532d', border: '#bbf7d0' },
]

const TYPE_BADGE = {
  Basic:    { bg: '#d1fae5', color: '#065f46', border: '#a7f3d0' },
  Deluxe:   { bg: '#fde8d8', color: '#9a3412', border: '#fed7aa' },
  Luxury:   { bg: '#ede9fe', color: '#4c1d95', border: '#ddd6fe' },
  Glamping: { bg: '#fef3c7', color: '#78350f', border: '#fde68a' },
}

const DIFF_STYLE = {
  Easy:     { bg: '#d1fae5', color: '#065f46' },
  Moderate: { bg: '#fef3c7', color: '#78350f' },
  Hard:     { bg: '#fee2e2', color: '#991b1b' },
}

const TABS = [
  { id: 'about',      label: 'About',      icon: 'fa-circle-info'   },
  { id: 'facilities', label: 'Facilities', icon: 'fa-star'          },
  { id: 'included',   label: 'Inclusions', icon: 'fa-check-circle'  },
  { id: 'activities', label: 'Activities', icon: 'fa-person-hiking' },
  { id: 'tips',       label: 'Tips',       icon: 'fa-lightbulb'     },
]

export default function CampDetailPage() {
  const { id }  = useParams()
  const navigate = useNavigate()
  const { campsites, bookRoom } = useApp()
  const [tab, setTab] = useState('about')

  // Inject keyframe animations once
  useEffect(() => {
    const el = document.createElement('style')
    el.id = 'cdp-styles'
    el.textContent = `
      @keyframes cdpFadeUp  { from { opacity:0; transform:translateY(32px) } to { opacity:1; transform:translateY(0) } }
      @keyframes cdpSlideIn { from { opacity:0; transform:translateX(-28px) } to { opacity:1; transform:translateX(0) } }
      @keyframes cdpZoomIn  { from { opacity:0; transform:scale(.9) } to { opacity:1; transform:scale(1) } }
      @keyframes cdpHero    { from { opacity:0; transform:translateY(48px) } to { opacity:1; transform:translateY(0) } }
      .cdp-tab:hover   { transform:translateY(-2px) !important; }
      .cdp-fac:hover   { transform:translateY(-6px) !important; box-shadow:0 12px 32px rgba(0,0,0,.13) !important; }
      .cdp-act:hover   { transform:scale(1.07) !important; }
      .cdp-stat:hover  { transform:translateY(-3px) !important; box-shadow:0 6px 20px rgba(0,0,0,.1) !important; }
      .cdp-bookbtn:hover { transform:scale(1.04) !important; box-shadow:0 8px 24px rgba(45,106,79,.45) !important; }
      .cdp-incl:hover  { transform:translateX(4px) !important; }
    `
    document.head.appendChild(el)
    return () => document.getElementById('cdp-styles')?.remove()
  }, [])

  useEffect(() => { window.scrollTo(0, 0) }, [id])

  const camp = campsites?.find(c => c.id === id)

  if (!camp) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, background: '#f0fdf4', fontFamily: "'Segoe UI', sans-serif" }}>
      <i className="fa-solid fa-tent-arrow-turn-left" style={{ fontSize: 60, color: '#2d6a4f' }}></i>
      <p style={{ fontSize: 22, fontWeight: 700, color: '#1f2937' }}>Camp not found</p>
      <button onClick={() => navigate('/')} style={{ background: 'linear-gradient(135deg,#2d6a4f,#40916c)', color: '#fff', border: 'none', borderRadius: 10, padding: '12px 28px', fontWeight: 700, cursor: 'pointer', fontSize: 15 }}>
        ← Back to Home
      </button>
    </div>
  )

  const typeBadge = TYPE_BADGE[camp.type] || TYPE_BADGE.Basic
  const diffStyle = DIFF_STYLE[camp.difficulty] || DIFF_STYLE.Easy
  const stars     = Array.from({ length: 5 }, (_, i) => i < Math.round(camp.rating || 0))

  const STATS = [
    { icon: 'fa-campground',           label: 'Type',         val: camp.type,        style: null        },
    { icon: 'fa-mountain',             label: 'Altitude',     val: camp.altitude,    style: null        },
    { icon: 'fa-maximize',             label: 'Tent Size',    val: camp.area,        style: null        },
    { icon: 'fa-users',                label: 'Capacity',     val: camp.capacity,    style: null        },
    { icon: 'fa-gauge-simple',         label: 'Difficulty',   val: camp.difficulty,  style: diffStyle   },
    { icon: 'fa-calendar-days',        label: 'Best Season',  val: camp.bestSeason,  style: null        },
    { icon: 'fa-city',                 label: 'Nearest City', val: camp.nearestCity, style: null        },
  ].filter(s => s.val)

  return (
    <div style={{ minHeight: '100vh', background: '#f8faf9', fontFamily: "'Segoe UI', sans-serif", paddingBottom: 90 }}>

      {/* ══ HERO ══ */}
      <div style={{ position: 'relative', height: 'clamp(300px, 45vw, 480px)', overflow: 'hidden', animation: 'cdpZoomIn .7s ease both' }}>
        <img
          src={camp.image}
          alt={camp.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {/* Dark gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.18) 0%, rgba(0,0,0,.72) 100%)' }} />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          style={{
            position: 'absolute', top: 20, left: 20,
            background: 'rgba(255,255,255,.18)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,.35)', borderRadius: 10,
            padding: '9px 18px', color: '#fff', fontWeight: 600, fontSize: 14,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
            transition: 'all .2s',
          }}
        >
          <i className="fa-solid fa-arrow-left"></i> Back
        </button>

        {/* Hero text */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 'clamp(20px,4vw,40px)', animation: 'cdpHero .8s ease .2s both' }}>
          {/* Badges row */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <span style={{ background: typeBadge.bg, color: typeBadge.color, border: `1px solid ${typeBadge.border}`, padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
              {camp.type}
            </span>
            {camp.featured === 'yes' && (
              <span style={{ background: '#fef3c7', color: '#78350f', border: '1px solid #fde68a', padding: '4px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
                ⭐ Featured
              </span>
            )}
          </div>

          <h1 style={{ color: '#fff', fontSize: 'clamp(22px,4vw,38px)', fontWeight: 800, margin: '0 0 10px', textShadow: '0 2px 12px rgba(0,0,0,.5)', lineHeight: 1.2 }}>
            {camp.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <span style={{ color: 'rgba(255,255,255,.9)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="fa-solid fa-location-dot" style={{ color: '#86efac' }}></i>
              {camp.location}, {camp.state}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {stars.map((full, i) => (
                <i key={i} className={`fa-${full ? 'solid' : 'regular'} fa-star`} style={{ color: '#fbbf24', fontSize: 13 }}></i>
              ))}
              <span style={{ color: '#fff', fontWeight: 700, marginLeft: 4, fontSize: 14 }}>{camp.rating}</span>
              <span style={{ color: 'rgba(255,255,255,.65)', fontSize: 13 }}>({camp.reviews} reviews)</span>
            </span>
          </div>
        </div>
      </div>

      {/* ══ PRICE + BOOK BAR ══ */}
      <div style={{
        background: '#fff', padding: '20px clamp(20px,4vw,40px)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
        boxShadow: '0 4px 20px rgba(0,0,0,.07)',
        animation: 'cdpFadeUp .6s ease .3s both',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span style={{ fontSize: 'clamp(22px,4vw,30px)', fontWeight: 800, color: '#2d6a4f' }}>{INR(camp.price)}</span>
            <span style={{ fontSize: 14, color: '#9ca3af' }}>/ night per person</span>
          </div>
          <div style={{ fontSize: 13, color: '#6b7280', marginTop: 3 }}>{camp.cancelPolicy}</div>
        </div>
        <button
          className="cdp-bookbtn"
          onClick={() => bookRoom(camp)}
          style={{
            background: 'linear-gradient(135deg, #2d6a4f, #40916c)',
            color: '#fff', border: 'none', borderRadius: 12,
            padding: '13px 36px', fontSize: 16, fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 4px 18px rgba(45,106,79,.35)', transition: 'all .25s',
          }}
        >
          <i className="fa-solid fa-tent"></i> Book This Camp
        </button>
      </div>

      {/* ══ QUICK STATS ══ */}
      <div style={{ padding: '24px clamp(16px,4vw,40px)', display: 'flex', gap: 12, flexWrap: 'wrap', animation: 'cdpFadeUp .6s ease .45s both' }}>
        {STATS.map((s, i) => (
          <div key={i} className="cdp-stat" style={{
            background: '#fff', borderRadius: 14, padding: '12px 18px',
            display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 2px 10px rgba(0,0,0,.06)', transition: 'all .22s',
            border: '1px solid #f0f4f0', cursor: 'default',
          }}>
            <div style={{
              width: 38, height: 38,
              background: s.style?.bg || PASTEL[i % PASTEL.length].bg,
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <i className={`fa-solid ${s.icon}`} style={{ fontSize: 14, color: s.style?.color || PASTEL[i % PASTEL.length].color }}></i>
            </div>
            <div>
              <div style={{ fontSize: 10, color: '#9ca3af', fontWeight: 700, textTransform: 'uppercase', letterSpacing: .8 }}>{s.label}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1f2937' }}>{s.val}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ══ TABS ══ */}
      <div style={{
        background: '#fff', padding: '0 clamp(16px,4vw,40px)',
        display: 'flex', gap: 4, flexWrap: 'wrap',
        borderBottom: '2px solid #f0f0f0',
        position: 'sticky', top: 0, zIndex: 20,
        boxShadow: '0 4px 16px rgba(0,0,0,.07)',
      }}>
        {TABS.map(t => (
          <button key={t.id} className="cdp-tab" onClick={() => setTab(t.id)} style={{
            background: tab === t.id ? 'linear-gradient(135deg,#2d6a4f,#40916c)' : 'transparent',
            color: tab === t.id ? '#fff' : '#6b7280',
            border: 'none',
            borderBottom: tab === t.id ? '2px solid #1a4731' : '2px solid transparent',
            borderRadius: '10px 10px 0 0',
            padding: 'clamp(10px,2vw,14px) clamp(12px,2vw,22px)',
            fontWeight: 600, fontSize: 'clamp(12px,1.5vw,14px)',
            cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7,
            transition: 'all .22s', marginBottom: -2, whiteSpace: 'nowrap',
          }}>
            <i className={`fa-solid ${t.icon}`}></i> {t.label}
          </button>
        ))}
      </div>

      {/* ══ TAB CONTENT ══ */}
      <div
        key={tab}
        style={{ padding: 'clamp(24px,4vw,40px) clamp(16px,4vw,40px)', maxWidth: 1140, margin: '0 auto', animation: 'cdpFadeUp .4s ease both' }}
      >

        {/* ─── ABOUT ─── */}
        {tab === 'about' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <h2 style={{ color: '#1f2937', fontSize: 20, fontWeight: 700, marginBottom: 14 }}>
                <i className="fa-solid fa-circle-info" style={{ color: '#2d6a4f', marginRight: 10 }}></i>About this Camp
              </h2>
              <p style={{
                color: '#4b5563', lineHeight: 1.85, fontSize: 15,
                background: '#fff', padding: '24px 28px', borderRadius: 16,
                boxShadow: '0 2px 14px rgba(0,0,0,.06)', borderLeft: '4px solid #2d6a4f',
              }}>
                {camp.description}
              </p>
            </div>

            {/* Info cards row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              <div style={{ background: '#dbeafe', border: '1px solid #bfdbfe', borderRadius: 14, padding: '18px 20px' }}>
                <div style={{ fontWeight: 700, color: '#1e3a8a', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <i className="fa-solid fa-calendar-days"></i> Best Season
                </div>
                <div style={{ color: '#1e40af', fontSize: 15, fontWeight: 600 }}>{camp.bestSeason}</div>
              </div>
              <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 14, padding: '18px 20px' }}>
                <div style={{ fontWeight: 700, color: '#92400e', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <i className="fa-solid fa-gauge-simple"></i> Difficulty
                </div>
                <div style={{ color: '#78350f', fontSize: 15, fontWeight: 600 }}>{camp.difficulty}</div>
              </div>
              <div style={{ background: '#d1fae5', border: '1px solid #a7f3d0', borderRadius: 14, padding: '18px 20px' }}>
                <div style={{ fontWeight: 700, color: '#065f46', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <i className="fa-solid fa-city"></i> Nearest City
                </div>
                <div style={{ color: '#064e3b', fontSize: 15, fontWeight: 600 }}>{camp.nearestCity}</div>
              </div>
              <div style={{ background: '#ede9fe', border: '1px solid #ddd6fe', borderRadius: 14, padding: '18px 20px' }}>
                <div style={{ fontWeight: 700, color: '#4c1d95', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <i className="fa-solid fa-mountain"></i> Altitude
                </div>
                <div style={{ color: '#4c1d95', fontSize: 15, fontWeight: 600 }}>{camp.altitude}</div>
              </div>
            </div>

            {/* Cancel policy */}
            <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 14, padding: '16px 22px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <i className="fa-solid fa-circle-info" style={{ color: '#d97706', marginTop: 2, fontSize: 18, flexShrink: 0 }}></i>
              <div>
                <div style={{ fontWeight: 700, color: '#92400e', marginBottom: 4 }}>Cancellation Policy</div>
                <div style={{ color: '#78350f', fontSize: 14, lineHeight: 1.6 }}>{camp.cancelPolicy}</div>
              </div>
            </div>
          </div>
        )}

        {/* ─── FACILITIES ─── */}
        {tab === 'facilities' && (
          <div>
            <h2 style={{ color: '#1f2937', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>
              <i className="fa-solid fa-star" style={{ color: '#2d6a4f', marginRight: 10 }}></i>Camp Facilities
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
              {camp.facilities?.map((f, i) => {
                const p = PASTEL[i % PASTEL.length]
                return (
                  <div key={i} className="cdp-fac" style={{
                    background: '#fff', borderRadius: 18, padding: '28px 18px',
                    textAlign: 'center', boxShadow: '0 3px 14px rgba(0,0,0,.07)',
                    border: `1px solid ${p.border}`,
                    transition: 'all .25s',
                    animation: `cdpFadeUp .45s ease ${i * 0.07}s both`,
                  }}>
                    <div style={{
                      width: 60, height: 60, background: p.bg, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      margin: '0 auto 14px',
                    }}>
                      <i className={`fa-solid ${f.icon}`} style={{ fontSize: 24, color: p.color }}></i>
                    </div>
                    <div style={{ fontWeight: 700, color: '#1f2937', fontSize: 13, lineHeight: 1.4 }}>{f.label}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ─── INCLUSIONS ─── */}
        {tab === 'included' && (
          <div>
            <h2 style={{ color: '#1f2937', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>
              <i className="fa-solid fa-check-circle" style={{ color: '#2d6a4f', marginRight: 10 }}></i>What's Included
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 14 }}>
              {camp.included?.map((item, i) => (
                <div key={i} className="cdp-incl" style={{
                  background: '#fff', borderRadius: 14, padding: '16px 20px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  boxShadow: '0 2px 10px rgba(0,0,0,.05)', border: '1px solid #d1fae5',
                  transition: 'all .2s',
                  animation: `cdpSlideIn .4s ease ${i * 0.06}s both`,
                }}>
                  <div style={{
                    width: 34, height: 34, background: 'linear-gradient(135deg,#d1fae5,#a7f3d0)',
                    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <i className="fa-solid fa-check" style={{ color: '#059669', fontSize: 14 }}></i>
                  </div>
                  <span style={{ color: '#374151', fontSize: 14, lineHeight: 1.5, fontWeight: 500 }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── ACTIVITIES ─── */}
        {tab === 'activities' && (
          <div>
            <h2 style={{ color: '#1f2937', fontSize: 20, fontWeight: 700, marginBottom: 24 }}>
              <i className="fa-solid fa-person-hiking" style={{ color: '#2d6a4f', marginRight: 10 }}></i>Things to Do
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 32 }}>
              {camp.activities?.map((act, i) => {
                const p = PASTEL[i % PASTEL.length]
                return (
                  <span key={i} className="cdp-act" style={{
                    background: p.bg, color: p.color, border: `1px solid ${p.border}`,
                    padding: '10px 22px', borderRadius: 30, fontSize: 14, fontWeight: 600,
                    cursor: 'default', transition: 'all .2s',
                    display: 'flex', alignItems: 'center', gap: 8,
                    animation: `cdpZoomIn .35s ease ${i * 0.05}s both`,
                  }}>
                    <i className="fa-solid fa-person-hiking" style={{ fontSize: 13 }}></i>
                    {act}
                  </span>
                )
              })}
            </div>
            {/* Activity count banner */}
            <div style={{
              background: 'linear-gradient(135deg, #2d6a4f, #40916c)',
              borderRadius: 16, padding: '22px 28px',
              display: 'flex', alignItems: 'center', gap: 18, color: '#fff',
            }}>
              <div style={{ fontSize: 40, fontWeight: 800 }}>{camp.activities?.length || 0}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>Activities Available</div>
                <div style={{ opacity: .8, fontSize: 13 }}>From adventure sports to cultural experiences</div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TIPS & WEATHER ─── */}
        {tab === 'tips' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
            {/* Weather card */}
            <div style={{
              background: 'linear-gradient(135deg, #dbeafe, #eff6ff)',
              border: '1px solid #bfdbfe', borderRadius: 18, padding: '28px',
              animation: 'cdpSlideIn .4s ease both',
            }}>
              <h3 style={{ color: '#1e3a8a', fontSize: 17, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>🌤️</span> Weather & Climate
              </h3>
              <p style={{ color: '#1e40af', lineHeight: 1.75, fontSize: 14 }}>{camp.weather}</p>
            </div>

            {/* Tips card */}
            <div style={{
              background: '#fff', borderRadius: 18, padding: '28px',
              boxShadow: '0 4px 20px rgba(0,0,0,.07)', border: '1px solid #fef3c7',
              animation: 'cdpSlideIn .4s ease .12s both',
            }}>
              <h3 style={{ color: '#1f2937', fontSize: 17, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>💡</span> Pro Tips
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {camp.tips?.map((tip, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 12, alignItems: 'flex-start',
                    animation: `cdpFadeUp .35s ease ${i * .08}s both`,
                  }}>
                    <div style={{
                      background: PASTEL[i % PASTEL.length].bg,
                      color: PASTEL[i % PASTEL.length].color,
                      borderRadius: '50%', width: 28, height: 28,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, fontSize: 12, fontWeight: 800,
                    }}>
                      {i + 1}
                    </div>
                    <span style={{ color: '#374151', fontSize: 14, lineHeight: 1.6 }}>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ══ STICKY BOTTOM BOOK BAR ══ */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: 'rgba(255,255,255,.96)', backdropFilter: 'blur(12px)',
        padding: '14px clamp(20px,4vw,40px)',
        boxShadow: '0 -4px 24px rgba(0,0,0,.1)',
        zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderTop: '1px solid #f0f0f0',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
            <span style={{ fontSize: 'clamp(18px,3vw,24px)', fontWeight: 800, color: '#2d6a4f' }}>{INR(camp.price)}</span>
            <span style={{ fontSize: 12, color: '#9ca3af' }}>/night</span>
          </div>
          <div style={{ fontSize: 12, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4 }}>
            {stars.slice(0,5).map((f,i) => (
              <i key={i} className={`fa-${f?'solid':'regular'} fa-star`} style={{ color: '#fbbf24', fontSize: 10 }}></i>
            ))}
            <span style={{ marginLeft: 2 }}>{camp.rating} · {camp.reviews} reviews</span>
          </div>
        </div>
        <button
          className="cdp-bookbtn"
          onClick={() => bookRoom(camp)}
          style={{
            background: 'linear-gradient(135deg, #2d6a4f, #40916c)',
            color: '#fff', border: 'none', borderRadius: 12,
            padding: '12px 32px', fontSize: 15, fontWeight: 700,
            cursor: 'pointer', transition: 'all .25s',
            boxShadow: '0 4px 16px rgba(45,106,79,.35)',
            display: 'flex', alignItems: 'center', gap: 8,
          }}
        >
          <i className="fa-solid fa-tent"></i> Book Now
        </button>
      </div>

    </div>
  )
}
