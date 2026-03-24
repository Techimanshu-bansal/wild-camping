// ======================================================
//  WildCamp India — Auth Routes
//  POST /api/auth/login
//  POST /api/auth/logout
//  GET  /api/auth/me
// ======================================================
const express            = require('express');
const crypto             = require('crypto');
const router             = express.Router();
const { activeSessions } = require('../middleware/authMiddleware');

const ADMIN_EMAIL    = 'admin@wildcampindia.com';
const ADMIN_PASSWORD = 'admin123';

// ── POST /api/auth/login ──────────────────────────────
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required.' });

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const token = crypto.randomUUID();   // built-in Node ≥ 14.17
    activeSessions.add(token);
    return res.json({ success: true, token });
  }

  res.status(401).json({ error: 'Invalid email or password.' });
});

// ── POST /api/auth/logout ─────────────────────────────
router.post('/logout', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token) activeSessions.delete(token);
  res.json({ success: true, message: 'Logged out successfully.' });
});

// ── GET /api/auth/me ──────────────────────────────────
// Lets the client verify whether its stored token is still valid.
router.get('/me', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token && activeSessions.has(token)) {
    return res.json({ authenticated: true, email: ADMIN_EMAIL });
  }
  res.status(401).json({ authenticated: false });
});

module.exports = router;
