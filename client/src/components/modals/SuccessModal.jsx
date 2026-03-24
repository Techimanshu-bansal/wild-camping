import { useApp } from '../../context/AppContext'

const fmtDate = d =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''

export default function SuccessModal() {
  const { modals, closeModal, bookingResult } = useApp()

  if (!modals.success || !bookingResult) return null

  return (
    <div className="modal-overlay active" onClick={e => e.target === e.currentTarget && closeModal('success')}>
      <div className="modal modal-success">
        <div className="success-icon"><i className="fa-solid fa-circle-check"></i></div>
        <h2>Booking Confirmed!</h2>
        <p id="success-message">
          Hi {bookingResult.fname} {bookingResult.lname}! Your {bookingResult.campsite} is booked
          from {fmtDate(bookingResult.checkin)} to {fmtDate(bookingResult.checkout)}.
        </p>
        <p className="success-sub">A confirmation email will be sent to your inbox.</p>
        <div className="booking-ref" id="booking-ref">{bookingResult.ref}</div>
        <button className="btn-confirm" onClick={() => closeModal('success')}>Done</button>
      </div>
    </div>
  )
}
