import { useApp } from '../../context/AppContext'

const INR   = n => '₹' + Number(n).toLocaleString('en-IN')
const BADGE = { Basic: '', Deluxe: 'badge-deluxe', Luxury: 'badge-suite', Glamping: 'badge-villa' }

function Stars({ rating }) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  return (
    <span className="stars">
      {Array.from({ length: full },  (_, i) => <i key={`f${i}`}  className="fa-solid fa-star"></i>)}
      {half                                  && <i className="fa-solid fa-star-half-stroke"></i>}
      {Array.from({ length: 5 - full - (half ? 1 : 0) }, (_, i) => <i key={`e${i}`} className="fa-regular fa-star"></i>)}
    </span>
  )
}

export default function CampsiteDetailsModal() {
  const { modals, closeModal, selectedCampsite: c, bookRoom, openModal } = useApp()

  if (!modals.details || !c) return null

  const badge = BADGE[c.type] || ''

  const handleBook = () => {
    closeModal('details')
    setTimeout(() => bookRoom(c), 300)
  }

  return (
    <div className="modal-overlay active" onClick={e => e.target === e.currentTarget && closeModal('details')}>
      <div className="modal details-modal-inner">
        <button className="modal-close details-close" onClick={() => closeModal('details')}>
          <i className="fa-solid fa-xmark"></i>
        </button>

        <div id="details-inner">
          {/* Hero Image */}
          <div className="details-hero-img" style={{ backgroundImage: `url('${c.image}')` }}>
            <div className="details-hero-overlay"></div>
            <div className="details-hero-meta">
              <span className={`badge ${badge}`}>{c.type}</span>
              <h2>{c.name}</h2>
              <p className="d-location">
                <i className="fa-solid fa-location-dot"></i> {c.location}, {c.state}
                &nbsp;·&nbsp;
                <i className="fa-solid fa-mountain"></i> {c.altitude}
              </p>
              <div className="d-rating">
                <Stars rating={c.rating} />
                <span className="score">{c.rating}</span>
                <span className="count">({c.reviews} reviews)</span>
                <span style={{ color: 'rgba(255,255,255,0.5)', marginLeft: 4 }}>
                  &nbsp;·&nbsp; Nearest: {c.nearestCity}
                </span>
              </div>
            </div>
          </div>

          <div className="details-body">
            {/* Quick Facts */}
            <div className="details-quick-facts">
              {[
                { icon: 'fa-mountain',       val: c.altitude,    label: 'Altitude'    },
                { icon: 'fa-calendar-days',  val: c.bestSeason,  label: 'Best Season' },
                { icon: 'fa-person-hiking',  val: c.difficulty,  label: 'Difficulty'  },
                { icon: 'fa-users',          val: c.capacity,    label: 'Capacity'    },
              ].map(f => (
                <div className="d-fact" key={f.label}>
                  <i className={`fa-solid ${f.icon}`}></i>
                  <span className="fact-val">{f.val}</span>
                  <span className="fact-label">{f.label}</span>
                </div>
              ))}
            </div>

            {/* About */}
            <div className="details-section">
              <h4><i className="fa-solid fa-circle-info"></i> About This Camp</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.78 }}>{c.description}</p>
            </div>

            {/* Included */}
            {c.included?.length > 0 && (
              <div className="details-section">
                <h4><i className="fa-solid fa-circle-check"></i> What's Included</h4>
                <ul className="included-list">
                  {c.included.map((item, i) => (
                    <li key={i}><i className="fa-solid fa-check"></i>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Activities */}
            {c.activities?.length > 0 && (
              <div className="details-section">
                <h4><i className="fa-solid fa-bolt"></i> Activities Available</h4>
                <div className="activity-tags">
                  {c.activities.map((a, i) => (
                    <span className="activity-tag" key={i}>
                      <i className="fa-solid fa-caret-right" style={{ fontSize: '0.65rem' }}></i> {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Facilities */}
            {c.facilities?.length > 0 && (
              <div className="details-section">
                <h4><i className="fa-solid fa-star-of-life"></i> Camp Facilities</h4>
                <div className="facilities-grid">
                  {c.facilities.map((f, i) => (
                    <div className="facility-item" key={i}>
                      <i className={`fa-solid ${f.icon}`}></i>{f.label}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weather */}
            {c.weather && (
              <div className="details-section">
                <h4><i className="fa-solid fa-cloud-sun"></i> Weather &amp; Climate</h4>
                <div className="details-weather">
                  <i className="fa-solid fa-temperature-half"></i>
                  <span>{c.weather}</span>
                </div>
              </div>
            )}

            {/* Tips */}
            {c.tips?.length > 0 && (
              <div className="details-section">
                <h4><i className="fa-solid fa-lightbulb"></i> Tips &amp; What to Carry</h4>
                <ul className="tips-list">
                  {c.tips.map((tip, i) => (
                    <li key={i}><i className="fa-solid fa-caret-right"></i>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Cancellation */}
            {c.cancelPolicy && (
              <div className="details-cancel">
                <i className="fa-solid fa-rotate-left"></i>
                <span><strong>Cancellation Policy:</strong> {c.cancelPolicy}</span>
              </div>
            )}
          </div>

          {/* Book Bar */}
          <div className="details-book-bar">
            <div className="details-book-price">
              <span>{INR(c.price)}</span> / night
              <div style={{ fontSize: '0.73rem', color: '#aaa', marginTop: 2 }}>
                + 18% GST &nbsp;·&nbsp; Incl. meals &amp; activities listed above
              </div>
            </div>
            <button className="btn-details-book" onClick={handleBook}>
              <i className="fa-solid fa-campground"></i> Book This Camp
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
