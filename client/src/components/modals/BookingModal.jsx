import { useState, useEffect } from 'react'
import { useApp } from '../../context/AppContext'

const INR = n => '₹' + Number(n).toLocaleString('en-IN')
const fmt = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function BookingModal() {
  const { modals, closeModal, selectedRoom, searchState, setBookingResult, openModal, showToast } = useApp()

  const today    = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0]

  const [form, setForm] = useState({
    fname: '', lname: '', email: '', phone: '', requests: '',
    checkin:  searchState.checkin  || today,
    checkout: searchState.checkout || tomorrow,
    guests:   searchState.guests   || '2 Guests',
  })
  const [loading, setLoading] = useState(false)

  // Sync dates when modal opens
  useEffect(() => {
    if (modals.booking) {
      setForm(f => ({
        ...f,
        checkin:  searchState.checkin  || f.checkin,
        checkout: searchState.checkout || f.checkout,
        guests:   searchState.guests   || f.guests,
      }))
    }
  }, [modals.booking]) // eslint-disable-line

  const nights = Math.max(1, (new Date(form.checkout) - new Date(form.checkin)) / (1000 * 60 * 60 * 24))
  const subtotal = selectedRoom.price * nights
  const tax      = Math.round(subtotal * 0.18)
  const total    = subtotal + tax

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (new Date(form.checkout) <= new Date(form.checkin)) {
      showToast('⚠️ Check-out must be after check-in.'); return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/bookings', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fname: form.fname, lname: form.lname,
          email: form.email, phone: form.phone,
          campsite: selectedRoom.name,
          campId:   selectedRoom.id || '',
          checkin:  form.checkin,
          checkout: form.checkout,
          guests:   form.guests,
          requests: form.requests,
          price:    selectedRoom.price,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setBookingResult({ ...data, fname: form.fname, lname: form.lname, checkin: form.checkin, checkout: form.checkout })
        closeModal('booking')
        setTimeout(() => openModal('success'), 300)
        setForm(f => ({ ...f, fname: '', lname: '', email: '', phone: '', requests: '' }))
      } else {
        showToast('⚠️ ' + data.error)
      }
    } catch {
      showToast('⚠️ Could not connect to server.')
    }
    setLoading(false)
  }

  if (!modals.booking) return null

  return (
    <div className="modal-overlay active" onClick={e => e.target === e.currentTarget && closeModal('booking')}>
      <div className="modal">
        <button className="modal-close" onClick={() => closeModal('booking')}>
          <i className="fa-solid fa-xmark"></i>
        </button>
        <div className="modal-header">
          <i className="fa-solid fa-calendar-days"></i>
          <h2>Complete Your Booking</h2>
        </div>

        {/* Selected room info */}
        <div className="selected-room-info">
          <div><div className="room-name">{selectedRoom.name}</div></div>
          <span className="room-type-badge">{selectedRoom.type}</span>
          <div className="room-price-tag">
            {INR(selectedRoom.price)}<small style={{ fontSize: '0.7rem', fontWeight: 500, color: '#888' }}>/night</small>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input type="text" placeholder="Arjun" required value={form.fname} onChange={e => setForm(f => ({ ...f, fname: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input type="text" placeholder="Sharma" required value={form.lname} onChange={e => setForm(f => ({ ...f, lname: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="arjun@example.com" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input type="tel" placeholder="+91 98765 43210" required value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Check-In Date</label>
              <input type="date" required min={today} value={form.checkin} onChange={e => setForm(f => ({ ...f, checkin: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Check-Out Date</label>
              <input type="date" required min={tomorrow} value={form.checkout} onChange={e => setForm(f => ({ ...f, checkout: e.target.value }))} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Number of Guests</label>
              <select value={form.guests} onChange={e => setForm(f => ({ ...f, guests: e.target.value }))}>
                <option>1 Guest</option>
                <option>2 Guests</option>
                <option>3 Guests</option>
                <option>4 Guests</option>
                <option>5+ Guests</option>
              </select>
            </div>
            <div className="form-group">
              <label>Special Requests</label>
              <input type="text" placeholder="e.g. bonfire, vegetarian meals" value={form.requests} onChange={e => setForm(f => ({ ...f, requests: e.target.value }))} />
            </div>
          </div>

          {/* Price summary */}
          <div className="price-summary">
            <div className="summary-row">
              <span>{INR(selectedRoom.price)} × {nights} night{nights > 1 ? 's' : ''}</span>
              <span>{INR(subtotal)}</span>
            </div>
            <div className="summary-row">
              <span>GST &amp; Fees (18%)</span>
              <span>{INR(tax)}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>{INR(total)}</span>
            </div>
          </div>

          <button type="submit" className="btn-confirm" disabled={loading}>
            <i className="fa-solid fa-lock"></i> {loading ? 'Confirming…' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </div>
  )
}
