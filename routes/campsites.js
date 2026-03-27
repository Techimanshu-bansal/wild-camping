// ======================================================
//  WildCamp India — Campsites Routes
//
//  GET    /api/campsites          → All ACTIVE campsites (public)
//  GET    /api/campsites/all      → All campsites incl. inactive (admin)
//  GET    /api/campsites/:id      → Single campsite (public)
//  POST   /api/campsites          → Create campsite (admin)
//  PUT    /api/campsites/:id      → Update campsite (admin)
//  DELETE /api/campsites/:id      → Delete campsite (admin)
// ======================================================
const express   = require('express');
const fs        = require('fs');
const path      = require('path');
const router    = express.Router();
const { adminAuth } = require('../middleware/authMiddleware');

const DB_PATH = path.join(__dirname, '../data/campsites.json');

// ── Helpers ───────────────────────────────────────────
function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// ── GET /api/campsites ────────────────────────────────
// Public: returns only active campsites.
// Optional query params: ?type=Basic  ?location=Manali
router.get('/', (req, res) => {
  let camps = readDB().filter(c => (c.status || 'active') === 'active');

  const { type, location } = req.query;
  if (type)
    camps = camps.filter(c => c.type.toLowerCase() === type.toLowerCase());
  if (location)
    camps = camps.filter(c => {
      const locMatch = typeof c.location === 'object' 
        ? (Object.values(c.location).join(' ').toLowerCase().includes(location.toLowerCase()))
        : (c.location || '').toLowerCase().includes(location.toLowerCase());
      const stateMatch = (c.state || '').toLowerCase().includes(location.toLowerCase());
      return locMatch || stateMatch;
    });

  res.json(camps);
});

// ── GET /api/campsites/all ────────────────────────────
// Admin: returns ALL campsites (active + inactive).
router.get('/all', adminAuth, (req, res) => {
  res.json(readDB());
});

// ── GET /api/campsites/:id ────────────────────────────
// Public: returns a single campsite by id.
router.get('/:id', (req, res) => {
  const camp = readDB().find(c => c.id === req.params.id);
  if (!camp) return res.status(404).json({ error: 'Campsite not found.' });
  res.json(camp);
});

// ── POST /api/campsites ───────────────────────────────
// Admin: create a new campsite.
router.post('/', adminAuth, (req, res) => {
  const camps = readDB();

  const body = req.body;
  if (!body.name) return res.status(400).json({ error: 'Campsite name is required.' });

  // Auto-generate id from name if not provided
  const id = body.id ||
    'camp_' + body.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

  if (camps.find(c => c.id === id))
    return res.status(409).json({ error: `Campsite with id "${id}" already exists.` });

  const newCamp = {
    ...body,
    id,
    status:    body.status    || 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  camps.unshift(newCamp);
  writeDB(camps);
  res.status(201).json(newCamp);
});

// ── PUT /api/campsites/:id ────────────────────────────
// Admin: update an existing campsite.
router.put('/:id', adminAuth, (req, res) => {
  const camps = readDB();
  const idx   = camps.findIndex(c => c.id === req.params.id);

  if (idx === -1) return res.status(404).json({ error: 'Campsite not found.' });

  camps[idx] = {
    ...camps[idx],
    ...req.body,
    id:        req.params.id,           // prevent id change
    updatedAt: new Date().toISOString(),
  };

  writeDB(camps);
  res.json(camps[idx]);
});

// ── DELETE /api/campsites/:id ─────────────────────────
// Admin: permanently remove a campsite.
router.delete('/:id', adminAuth, (req, res) => {
  let camps = readDB();
  const idx = camps.findIndex(c => c.id === req.params.id);

  if (idx === -1) return res.status(404).json({ error: 'Campsite not found.' });

  camps.splice(idx, 1);
  writeDB(camps);
  res.json({ success: true, message: 'Campsite deleted.' });
});

module.exports = router;
