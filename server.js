// ======================================================
//  WildCamp India — Express API Server
// ======================================================
require('dotenv').config();           // Load .env before anything else

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const session = require('express-session');
const passport = require('passport');

const campsitesRouter = require('./routes/campsites');
const bookingsRouter  = require('./routes/bookings');
const authRouter      = require('./routes/auth');
const usersRouter     = require('./routes/users');
const hostsRouter     = require('./routes/hosts');

const app  = express();
const PORT = process.env.PORT || 3000;

// ===== MIDDLEWARE =====
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Session — only used during the OAuth handshake (short-lived)
app.use(session({
  secret:            process.env.SESSION_SECRET || 'wci_dev_secret',
  resave:            false,
  saveUninitialized: false,
  cookie:            { maxAge: 10 * 60 * 1000 }, // 10 min
}));
app.use(passport.initialize());
app.use(passport.session());
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

// ===== STATIC FILES =====
const fs       = require('fs');
const publicPath = path.join(__dirname, 'public');

if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
}

// ===== API ROUTES =====
app.use('/api/campsites', campsitesRouter);
app.use('/api/bookings',  bookingsRouter);
app.use('/api/auth',      authRouter);
app.use('/api/users',     usersRouter);
app.use('/api/hosts',     hostsRouter);

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
  res.json({
    status:    'ok',
    message:   'WildCamp India API is running 🏕️',
    timestamp: new Date().toISOString(),
  });
});

// ===== GOOGLE PLACES AUTOCOMPLETE PROXY =====
app.post('/api/places/autocomplete', async (req, res) => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'Places API key not configured' });
  const { input } = req.body;
  if (!input || input.length < 2) return res.json({ suggestions: [] });
  try {
    const response = await fetch('https://places.googleapis.com/v1/places:autocomplete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': apiKey },
      body: JSON.stringify({ input, includedRegionCodes: ['in'], languageCode: 'en' }),
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: 'Places API request failed' });
  }
});

// ===== CATCH-ALL & DETAILS PAGE =====
app.get('/camps/:id', (req, res) => {
  const publicDetails = path.join(__dirname, 'public', 'details.html');
  if (fs.existsSync(publicDetails)) {
    res.sendFile(publicDetails);
  } else {
    res.status(404).json({ error: 'Details page missing' });
  }
});

app.get('*', (req, res) => {
  const publicIndex = path.join(__dirname, 'public', 'index.html');
  if (fs.existsSync(publicIndex)) {
    res.sendFile(publicIndex);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`\n✅  WildCamp India Server  →  http://localhost:${PORT}`);
  console.log(`🏕️   API Health Check     →  http://localhost:${PORT}/api/health\n`);
});
