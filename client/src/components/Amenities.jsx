import { useEffect, useRef, useState } from 'react'

const FEATURES = [
  {
    icon: 'fa-fire', stat: '500+', statLabel: 'Bonfires hosted',
    title: 'Bonfire Nights',
    desc: 'Folk music, storytelling & roasted marshmallows every evening under a billion stars.',
    bg: 'linear-gradient(135deg, #fff1f1, #ffe4e4)', iconBg: '#ff6b6b20', iconColor: '#dc2626', textColor: '#7f1d1d',
  },
  {
    icon: 'fa-person-hiking', stat: '200+', statLabel: 'Trek routes',
    title: 'Guided Treks',
    desc: "Expert local guides lead you through India's most breathtaking trails — day & night.",
    bg: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', iconBg: '#22c55e20', iconColor: '#16a34a', textColor: '#14532d',
  },
  {
    icon: 'fa-shield-halved', stat: '24/7', statLabel: 'Safety cover',
    title: 'Safe & Secure',
    desc: 'First-aid trained staff, emergency oxygen kits, and evacuation protocols at every camp.',
    bg: 'linear-gradient(135deg, #eff6ff, #dbeafe)', iconBg: '#3b82f620', iconColor: '#2563eb', textColor: '#1e3a8a',
  },
  {
    icon: 'fa-bowl-food', stat: '50+', statLabel: 'Regional dishes',
    title: 'Local Cuisine',
    desc: 'Freshly cooked regional thalis — Himachali dal, Rajasthani bajra, Coorg pandi curry.',
    bg: 'linear-gradient(135deg, #fffbeb, #fef3c7)', iconBg: '#f59e0b20', iconColor: '#d97706', textColor: '#78350f',
  },
  {
    icon: 'fa-camera', stat: '10K+', statLabel: 'Photos shared',
    title: 'Photo Moments',
    desc: 'Golden-hour peaks, milky-way skies & misty valleys — every camp is a photographer\'s dream.',
    bg: 'linear-gradient(135deg, #fdf4ff, #f3e8ff)', iconBg: '#a855f720', iconColor: '#9333ea', textColor: '#4c1d95',
  },
  {
    icon: 'fa-paw', stat: '600+', statLabel: 'Species spotted',
    title: 'Wildlife & Nature',
    desc: 'Tigers, snow leopards, hornbills & elephants — encounter India\'s wild residents up close.',
    bg: 'linear-gradient(135deg, #f0fdfa, #ccfbf1)', iconBg: '#14b8a620', iconColor: '#0d9488', textColor: '#134e4a',
  },
]

export default function Amenities() {
  const gridRef = useRef(null)
  const [visible, setVisible] = useState([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.dataset.idx)
            setVisible(v => v.includes(idx) ? v : [...v, idx])
          }
        })
      },
      { threshold: 0.15 }
    )
    const cards = gridRef.current?.querySelectorAll('.feat-card')
    cards?.forEach(c => observer.observe(c))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="amenities-v2" id="amenities">
      <div className="amenities-v2-inner">
        <div className="amenities-v2-header">
          <h2 className="section-title">Why Choose WildCamp India?</h2>
          <p className="amenities-v2-subtitle">Six reasons 12,000+ campers choose us every year</p>
        </div>

        <div className="amenities-v2-grid" ref={gridRef}>
          {FEATURES.map((f, i) => (
            <div
              key={i}
              data-idx={i}
              className={`feat-card${visible.includes(i) ? ' visible' : ''}`}
              style={{
                background: f.bg,
                animationDelay: `${i * 0.1}s`,
                color: f.textColor,
              }}
            >
              <div
                className="feat-icon-wrap"
                style={{ background: f.iconBg, color: f.iconColor }}
              >
                <i className={`fa-solid ${f.icon}`} style={{ color: f.iconColor }}></i>
              </div>
              <div className="feat-stat" style={{ color: f.iconColor }}>{f.stat}</div>
              <div className="feat-title">{f.statLabel}</div>
              <div style={{ width: 40, height: 3, borderRadius: 2, background: f.iconColor, opacity: .4, margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 8 }}>{f.title}</h3>
              <p className="feat-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
