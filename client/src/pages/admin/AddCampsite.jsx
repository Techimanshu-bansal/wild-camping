import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAdmin } from '../../context/AdminContext'

const FACILITIES = [
  { icon: 'fa-toilet',               label: 'Washroom'         },
  { icon: 'fa-droplet',              label: 'Hot Water'        },
  { icon: 'fa-fire',                 label: 'Bonfire'          },
  { icon: 'fa-wifi',                 label: 'WiFi'             },
  { icon: 'fa-bowl-food',            label: 'Meals Included'   },
  { icon: 'fa-car',                  label: 'Free Parking'     },
  { icon: 'fa-snowflake',            label: 'Air Conditioning' },
  { icon: 'fa-temperature-arrow-up', label: 'Heated Tent'      },
  { icon: 'fa-kit-medical',          label: 'First Aid'        },
  { icon: 'fa-sun',                  label: 'Solar Lighting'   },
  { icon: 'fa-bell-concierge',       label: 'Butler Service'   },
  { icon: 'fa-music',                label: 'Folk Evenings'    },
  { icon: 'fa-leaf',                 label: 'Nature Trails'    },
  { icon: 'fa-mug-hot',              label: 'Hot Beverages'    },
  { icon: 'fa-person-hiking',        label: 'Guided Trek'      },
  { icon: 'fa-wind',                 label: 'Desert Cooler'    },
]

const empty = {
  name: '', type: 'Basic', location: '', state: '', price: '',
  capacity: '', area: '', altitude: '', difficulty: 'Easy',
  bestSeason: '', nearestCity: '', rating: '4.5', image: '',
  description: '', weather: '', cancelPolicy: '',
  status: 'active', featured: 'no',
  tips: '', included: [''], activities: [''],
  facilities: [],
}

export default function AddCampsite() {
  const { adminToken, allCampsites, loadData, showToast } = useAdmin()
  const navigate   = useNavigate()
  const { id }     = useParams()
  const isEditing  = !!id

  const [form,    setForm]    = useState(empty)
  const [loading, setLoading] = useState(false)

  // Populate form when editing
  useEffect(() => {
    if (isEditing) {
      const c = allCampsites.find(x => x.id === id)
      if (c) {
        setForm({
          ...empty, ...c,
          tips:       Array.isArray(c.tips)       ? c.tips.join('\n')           : (c.tips || ''),
          included:   Array.isArray(c.included)   ? [...c.included, '']         : [''],
          activities: Array.isArray(c.activities) ? [...c.activities, '']       : [''],
          facilities: (c.facilities || []).map(f => f.label),
        })
      }
    }
  }, [id, allCampsites, isEditing])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const setList = (key, idx, val) =>
    setForm(f => { const arr = [...f[key]]; arr[idx] = val; return { ...f, [key]: arr } })

  const addItem  = (key) => setForm(f => ({ ...f, [key]: [...f[key], ''] }))
  const removeItem = (key, idx) =>
    setForm(f => ({ ...f, [key]: f[key].filter((_, i) => i !== idx) }))

  const toggleFacility = (label) =>
    setForm(f => ({
      ...f,
      facilities: f.facilities.includes(label)
        ? f.facilities.filter(l => l !== label)
        : [...f.facilities, label],
    }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const included   = form.included.filter(Boolean)
    const activities = form.activities.filter(Boolean)
    const tips       = form.tips.split('\n').map(t => t.trim()).filter(Boolean)
    const facilities = FACILITIES.filter(f => form.facilities.includes(f.label))

    const payload = {
      ...form,
      price:    parseInt(form.price)      || 0,
      rating:   parseFloat(form.rating)   || 4.5,
      included, activities, facilities, tips,
    }

    const url    = isEditing ? `/api/campsites/${id}` : '/api/campsites'
    const method = isEditing ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body: JSON.stringify(payload),
    })
    const data = await res.json()
    setLoading(false)

    if (res.ok) {
      await loadData()
      showToast(isEditing ? 'Campsite updated!' : '🎉 Campsite published!', 'success')
      navigate('/admin/campsites')
    } else {
      showToast('Error: ' + data.error, 'error')
    }
  }

  return (
    <section className="view">
      <div className="page-header">
        <div>
          <h1 id="form-view-title">{isEditing ? 'Edit Campsite' : 'Add New Campsite'}</h1>
          <p id="form-view-sub">{isEditing ? `Editing: ${form.name}` : 'Fill in all details to publish a new listing.'}</p>
        </div>
      </div>

      <form className="campsite-form" id="campsite-form" onSubmit={handleSubmit}>

        {/* Basic Info */}
        <div className="form-section">
          <h3 className="form-section-title"><i className="fa-solid fa-circle-info"></i> Basic Information</h3>
          <div className="form-grid-2">
            <div className="form-group">
              <label>Campsite Name *</label>
              <input type="text" required value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Alpine Base Camp" />
            </div>
            <div className="form-group">
              <label>Type *</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}>
                <option>Basic</option><option>Deluxe</option><option>Luxury</option><option>Glamping</option>
              </select>
            </div>
            <div className="form-group">
              <label>Location (City / Area) *</label>
              <input type="text" required value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Old Manali, Manali" />
            </div>
            <div className="form-group">
              <label>State *</label>
              <input type="text" required value={form.state} onChange={e => set('state', e.target.value)} placeholder="e.g. Himachal Pradesh" />
            </div>
            <div className="form-group">
              <label>Price per Night (₹) *</label>
              <input type="number" required min="0" value={form.price} onChange={e => set('price', e.target.value)} placeholder="999" />
            </div>
            <div className="form-group">
              <label>Capacity</label>
              <input type="text" value={form.capacity} onChange={e => set('capacity', e.target.value)} placeholder="2 Campers" />
            </div>
            <div className="form-group">
              <label>Area (m²)</label>
              <input type="text" value={form.area} onChange={e => set('area', e.target.value)} placeholder="15 m²" />
            </div>
            <div className="form-group">
              <label>Altitude</label>
              <input type="text" value={form.altitude} onChange={e => set('altitude', e.target.value)} placeholder="2,050 m" />
            </div>
            <div className="form-group">
              <label>Difficulty</label>
              <select value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                <option>Easy</option><option>Moderate</option><option>Challenging</option>
              </select>
            </div>
            <div className="form-group">
              <label>Best Season</label>
              <input type="text" value={form.bestSeason} onChange={e => set('bestSeason', e.target.value)} placeholder="Mar–Jun, Sep–Nov" />
            </div>
            <div className="form-group">
              <label>Nearest City</label>
              <input type="text" value={form.nearestCity} onChange={e => set('nearestCity', e.target.value)} placeholder="Manali (3 km)" />
            </div>
            <div className="form-group">
              <label>Rating (0–5)</label>
              <input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={e => set('rating', e.target.value)} />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 12 }}>
            <label>Image URL</label>
            <input type="url" value={form.image} onChange={e => set('image', e.target.value)} placeholder="https://..." />
            {form.image && (
              <div id="img-preview" style={{
                marginTop: 8, height: 160, borderRadius: 8,
                backgroundImage: `url('${form.image}')`,
                backgroundSize: 'cover', backgroundPosition: 'center',
              }} />
            )}
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea rows={5} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the campsite…" />
          </div>
        </div>

        {/* What's Included */}
        <div className="form-section">
          <h3 className="form-section-title"><i className="fa-solid fa-circle-check"></i> What's Included</h3>
          <div id="included-items">
            {form.included.map((val, i) => (
              <div className="inline-item" key={i}>
                <input type="text" value={val} onChange={e => setList('included', i, e.target.value)} placeholder="e.g. Breakfast + Dinner" />
                <button type="button" className="btn-remove-item" onClick={() => removeItem('included', i)}>
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn-add-item" onClick={() => addItem('included')}>
            <i className="fa-solid fa-plus"></i> Add Item
          </button>
        </div>

        {/* Activities */}
        <div className="form-section">
          <h3 className="form-section-title"><i className="fa-solid fa-bolt"></i> Activities</h3>
          <div id="activity-items">
            {form.activities.map((val, i) => (
              <div className="inline-item" key={i}>
                <input type="text" value={val} onChange={e => setList('activities', i, e.target.value)} placeholder="e.g. River Rafting" />
                <button type="button" className="btn-remove-item" onClick={() => removeItem('activities', i)}>
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn-add-item" onClick={() => addItem('activities')}>
            <i className="fa-solid fa-plus"></i> Add Activity
          </button>
        </div>

        {/* Facilities */}
        <div className="form-section">
          <h3 className="form-section-title"><i className="fa-solid fa-star-of-life"></i> Facilities</h3>
          <div className="facilities-checkboxes" id="facilities-checkboxes">
            {FACILITIES.map(f => (
              <label
                key={f.label}
                className={`facility-check${form.facilities.includes(f.label) ? ' selected' : ''}`}
                onClick={() => toggleFacility(f.label)}
              >
                <input type="checkbox" readOnly checked={form.facilities.includes(f.label)} />
                <i className={`fa-solid ${f.icon}`}></i>
                <span>{f.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Extra Details */}
        <div className="form-section">
          <h3 className="form-section-title"><i className="fa-solid fa-cloud-sun"></i> Extra Details</h3>
          <div className="form-group">
            <label>Weather & Climate</label>
            <input type="text" value={form.weather} onChange={e => set('weather', e.target.value)} placeholder="Daytime: 10–22°C · Nights: −2 to 8°C" />
          </div>
          <div className="form-group">
            <label>Tips (one per line)</label>
            <textarea rows={4} value={form.tips} onChange={e => set('tips', e.target.value)} placeholder="Carry warm clothes&#10;Avoid monsoon Jul–Aug" />
          </div>
          <div className="form-group">
            <label>Cancellation Policy</label>
            <input type="text" value={form.cancelPolicy} onChange={e => set('cancelPolicy', e.target.value)} placeholder="Free cancellation up to 48 hours…" />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label>Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="form-group">
              <label>Featured</label>
              <select value={form.featured} onChange={e => set('featured', e.target.value)}>
                <option value="no">No</option>
                <option value="yes">Yes</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <button type="submit" className="btn-primary" disabled={loading}>
            <i className="fa-solid fa-floppy-disk"></i>
            <span id="save-btn-text">{loading ? 'Saving…' : isEditing ? 'Update Campsite' : 'Save & Publish'}</span>
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/admin/campsites')}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  )
}
