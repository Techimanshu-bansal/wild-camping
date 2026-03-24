// ======================================================
//  WildCamp India — Bookings Routes
//
//  GET    /api/bookings           → All bookings (admin)
//  GET    /api/bookings/:ref      → Single booking by ref (public)
//  POST   /api/bookings           → Create a booking (public)
//  PUT    /api/bookings/:ref      → Update booking status (admin)
//  DELETE /api/bookings/:ref      → Delete booking (admin)
// ======================================================
const express   = require('express');
const fs        = require('fs');
const path      = require('path');
const router    = express.Router();
const { adminAuth } = require('../middleware/authMiddleware');

const DB_PATH = path.join(__dirname, '../data/bookings.json');

// ── Helpers ───────────────────────────────────────────
function readDB() {
  try { return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')); }
  catch { return []; }
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function generateRef() {
  return 'WCI-' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

// ── GET /api/bookings ─────────────────────────────────
// Admin: list all bookings.
// Optional query params: ?status=pending  ?campsite=Manali
router.get('/', adminAuth, (req, res) => {
  let bookings = readDB();

  const { status, campsite } = req.query;
  if (status)   bookings = bookings.filter(b => b.status === status);
  if (campsite) bookings = bookings.filter(b =>
    b.campsite.toLowerCase().includes(campsite.toLowerCase())
  );

  res.json(bookings);
});

// ── GET /api/bookings/:ref ────────────────────────────
// Public: allows a guest to look up their own booking by reference code.
router.get('/:ref', (req, res) => {
  const booking = readDB().find(b => b.ref === req.params.ref);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  res.json(booking);
});

// ── POST /api/bookings ────────────────────────────────
// Public: create a new booking.
router.post('/', (req, res) => {
  const { fname, lname, email, phone, campsite, campId,
          checkin, checkout, guests, requests, price } = req.body;

  // Validate required fields
  if (!fname || !lname || !email || !phone || !campsite || !checkin || !checkout) {
    return res.status(400).json({ error: 'Missing required fields: fname, lname, email, phone, campsite, checkin, checkout.' });
  }

  if (new Date(checkout) <= new Date(checkin)) {
    return res.status(400).json({ error: 'Check-out date must be after check-in date.' });
  }

  const nights   = Math.max(1, (new Date(checkout) - new Date(checkin)) / (1000 * 60 * 60 * 24));
  const subtotal = (price || 0) * nights;
  const total    = Math.round(subtotal * 1.18);   // incl. 18% GST

  const booking = {
    ref:      generateRef(),
    fname, lname, email, phone,
    campsite,
    campId:   campId  || '',
    checkin,  checkout,
    guests:   guests  || '1 Guest',
    requests: requests || '',
    price:    price   || 0,
    total,
    status:   'pending',
    bookedOn: new Date().toISOString(),
  };

  const bookings = readDB();
  bookings.push(booking);
  writeDB(bookings);

  res.status(201).json(booking);
});

// ── PUT /api/bookings/:ref ────────────────────────────
// Admin: update booking (typically to change status).
router.put('/:ref', adminAuth, (req, res) => {
  const bookings = readDB();
  const idx = bookings.findIndex(b => b.ref === req.params.ref);

  if (idx === -1) return res.status(404).json({ error: 'Booking not found.' });

  bookings[idx] = {
    ...bookings[idx],
    ...req.body,
    ref:       req.params.ref,          // prevent ref change
    updatedAt: new Date().toISOString(),
  };

  writeDB(bookings);
  res.json(bookings[idx]);
});

// ── DELETE /api/bookings/:ref ─────────────────────────
// Admin: permanently remove a booking.
router.delete('/:ref', adminAuth, (req, res) => {
  let bookings = readDB();
  const idx    = bookings.findIndex(b => b.ref === req.params.ref);

  if (idx === -1) return res.status(404).json({ error: 'Booking not found.' });

  bookings.splice(idx, 1);
  writeDB(bookings);
  res.json({ success: true, message: 'Booking deleted.' });
});

module.exports = router;
