import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AppContext = createContext(null)

const fmt = (d) => d.toISOString().split('T')[0]

function getDefaultDates() {
  const today    = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(today.getDate() + 1)
  return { checkin: fmt(today), checkout: fmt(tomorrow) }
}

export function AppProvider({ children }) {
  const defaults = getDefaultDates()

  // ── Campsite data from API ──────────────────────────
  const [campsites, setCampsites]               = useState([])

  // ── Booking state ───────────────────────────────────
  const [selectedRoom, setSelectedRoom]         = useState({ name: '', price: 0, type: '', id: '' })
  const [selectedCampsite, setSelectedCampsite] = useState(null)
  const [bookingResult, setBookingResult]       = useState(null)

  // ── Search state ────────────────────────────────────
  const [searchState, setSearchState] = useState({
    destination: '',
    checkin:     defaults.checkin,
    checkout:    defaults.checkout,
    guests:      '2 Guests',
  })

  // ── Modal visibility ────────────────────────────────
  const [modals, setModals] = useState({
    booking: false,
    details: false,
    success: false,
    login:   false,
  })

  // ── Mobile drawer ───────────────────────────────────
  const [menuOpen, setMenuOpen] = useState(false)

  // ── Rooms filter ────────────────────────────────────
  const [activeFilter, setActiveFilter] = useState('all')
  const [searchQuery, setSearchQuery]   = useState('')

  // ── Toast ───────────────────────────────────────────
  const [toast, setToast] = useState({ message: '', visible: false })

  // ── Fetch campsites on mount ─────────────────────────
  useEffect(() => {
    fetch('/api/campsites')
      .then(r => r.json())
      .then(data => setCampsites(Array.isArray(data) ? data : []))
      .catch(err => console.error('Failed to load campsites:', err))
  }, [])

  // ── Helpers ──────────────────────────────────────────
  const showToast = useCallback((message) => {
    setToast({ message, visible: true })
    setTimeout(() => setToast(t => ({ ...t, visible: false })), 3500)
  }, [])

  const openModal = useCallback((name) => {
    setModals(m => ({ ...m, [name]: true }))
    document.body.style.overflow = 'hidden'
  }, [])

  const closeModal = useCallback((name) => {
    setModals(m => ({ ...m, [name]: false }))
    // Only restore scroll if no other modal is open
    setTimeout(() => {
      if (!document.querySelector('.modal-overlay.active')) {
        document.body.style.overflow = ''
      }
    }, 0)
    document.body.style.overflow = ''
  }, [])

  const bookRoom = useCallback((campsite) => {
    setSelectedRoom({ name: campsite.name, price: campsite.price, type: campsite.type, id: campsite.id })
    openModal('booking')
  }, [openModal])

  const viewDetails = useCallback((campsite) => {
    setSelectedCampsite(campsite)
    openModal('details')
  }, [openModal])

  const toggleMenu = useCallback(() => {
    setMenuOpen(o => {
      document.body.style.overflow = !o ? 'hidden' : ''
      return !o
    })
  }, [])

  return (
    <AppContext.Provider value={{
      campsites,
      selectedRoom, setSelectedRoom,
      selectedCampsite, setSelectedCampsite,
      bookingResult, setBookingResult,
      searchState, setSearchState,
      modals, openModal, closeModal,
      menuOpen, toggleMenu,
      activeFilter, setActiveFilter,
      searchQuery, setSearchQuery,
      toast, showToast,
      bookRoom, viewDetails,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
