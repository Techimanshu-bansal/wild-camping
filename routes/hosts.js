// ======================================================
//  routes/hosts.js  — Host Auth + Properties Management
// ======================================================
const express  = require('express');
const crypto   = require('crypto');
const fs       = require('fs');
const path     = require('path');
const passport = require('passport');
const GoogleStrategy   = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;

const router     = express.Router();
const DB_PATH    = path.join(__dirname, '../data/hosts.json');
const CAMPS_PATH = path.join(__dirname, '../data/campsites.json');
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

function readHosts()       { return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); }
function writeHosts(hosts) { fs.writeFileSync(DB_PATH, JSON.stringify(hosts, null, 2)); }
function readCamps()       { return JSON.parse(fs.readFileSync(CAMPS_PATH, 'utf8')); }
function writeCamps(camps) { fs.writeFileSync(CAMPS_PATH, JSON.stringify(camps, null, 2)); }

const activeSessions = new Map(); // token -> hostId
const otpStore       = new Map(); // phone -> { otp, expiresAt }

// --- OTP AUTH ---
router.post('/otp/send', (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

  const clean = phone.replace(/\D/g, '');
  if (clean.length < 10) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(clean, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });

  console.log(`\nHOST OTP for +91-${clean}: ${otp}\n`);

  res.json({ message: 'OTP sent!', devOtp: process.env.NODE_ENV !== 'production' ? otp : undefined });
});

router.post('/otp/verify', (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP are required.' });

  const clean  = phone.replace(/\D/g, '');
  const stored = otpStore.get(clean);

  if (!stored)                         return res.status(400).json({ error: 'OTP not found. Please request a new one.' });
  if (Date.now() > stored.expiresAt) { otpStore.delete(clean); return res.status(400).json({ error: 'OTP has expired. Please request a new one.' }); }
  if (stored.otp !== String(otp))      return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });

  otpStore.delete(clean);

  const hosts = readHosts();
  let host = hosts.find(h => h.phone === clean);
  let isNewHost = false;

  if (!host) {
    isNewHost = true;
    host = {
      id: crypto.randomUUID(),
      name: '',
      email: '',
      phone: clean,
      provider: 'phone',
      isProfileComplete: false,
      createdAt: new Date().toISOString()
    };
    hosts.push(host);
    writeHosts(hosts);
  }

  const token = crypto.randomUUID();
  activeSessions.set(token, host.id);

  res.json({
    token,
    user: { id: host.id, name: host.name, email: host.email, phone: host.phone, isProfileComplete: host.isProfileComplete },
    isNewUser: isNewHost || !host.isProfileComplete,
  });
});

// --- OAUTH ---
async function findOrCreateOAuthHost(provider, providerId, profile) {
  const hosts = readHosts();
  let isNew = false;
  let host = hosts.find(h => h.provider === provider && h.providerId === providerId);

  if (host && !host.isProfileComplete && profile.email) {
    const completeHost = hosts.find(h => h.id !== host.id && h.email && h.email.toLowerCase() === profile.email.toLowerCase() && h.isProfileComplete);
    if (completeHost) {
      completeHost.provider = provider;
      completeHost.providerId = providerId;
      hosts.splice(hosts.indexOf(host), 1);
      host = completeHost;
      writeHosts(hosts);
    }
  }

  if (!host && profile.email) {
    host = hosts.find(h => h.email && h.email.toLowerCase() === profile.email.toLowerCase());
    if (host) { host.provider = provider; host.providerId = providerId; writeHosts(hosts); }
  }

  if (!host) {
    isNew = true;
    host = {
      id: crypto.randomUUID(),
      name: profile.name || '',
      email: profile.email || '',
      phone: '',
      provider,
      providerId,
      isProfileComplete: false,
      createdAt: new Date().toISOString(),
    };
    hosts.push(host);
    writeHosts(hosts);
  }
  return { ...host, _isNew: isNew };
}

function issueTokenAndRedirectHost(req, res) {
  const host = req.user;
  const token = crypto.randomUUID();
  activeSessions.set(token, host.id);
  const needsSetup = host._isNew || !host.isProfileComplete || !host.phone;
  const params = new URLSearchParams({
    token,
    id: host.id,
    name: host.name || '',
    email: host.email || '',
    phone: host.phone || '',
    isProfileComplete: host.isProfileComplete ? '1' : '0',
    isNewUser: needsSetup ? '1' : '0',
  });
  res.redirect(`${CLIENT_URL}/partner?${params.toString()}`); // Redirects back to partner page
}

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id_here') {
  passport.use('google-host', new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/hosts/auth/google/callback',
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const host = await findOrCreateOAuthHost('google', profile.id, { name: profile.displayName, email: profile.emails?.[0]?.value || '' });
      done(null, host);
    } catch (err) { done(err); }
  }));
}

if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_ID !== 'your_facebook_app_id_here') {
  passport.use('facebook-host', new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: '/api/hosts/auth/facebook/callback',
    profileFields: ['id', 'displayName', 'emails'],
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const host = await findOrCreateOAuthHost('facebook', profile.id, { name: profile.displayName, email: profile.emails?.[0]?.value || '' });
      done(null, host);
    } catch (err) { done(err); }
  }));
}

router.get('/auth/google', passport.authenticate('google-host', { scope: ['profile', 'email'] }));
router.get('/auth/google/callback', passport.authenticate('google-host', { failureRedirect: `${CLIENT_URL}/partner?oauth_error=google_failed` }), issueTokenAndRedirectHost);
router.get('/auth/facebook', passport.authenticate('facebook-host', { scope: ['email'] }));
router.get('/auth/facebook/callback', passport.authenticate('facebook-host', { failureRedirect: `${CLIENT_URL}/partner?oauth_error=facebook_failed` }), issueTokenAndRedirectHost);

// --- PROFILE ---
router.put('/profile', (req, res) => {
  const token = req.headers['x-user-token'];
  if (!token || !activeSessions.has(token)) return res.status(401).json({ error: 'Not authenticated.' });

  const hostId = activeSessions.get(token);
  const hosts = readHosts();
  let idx = hosts.findIndex(h => h.id === hostId);
  if (idx === -1) return res.status(404).json({ error: 'Host not found.' });

  const { name, email, phone, otp } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required.' });

  const targetEmail = (email || '').trim().toLowerCase();
  if (targetEmail) {
    const existing = hosts.find(h => h.email && h.email.toLowerCase() === targetEmail && h.id !== hostId);
    if (existing) {
      if (existing.isProfileComplete) return res.status(400).json({ error: 'This email is already linked to another host account.' });
      if (existing.provider && existing.providerId) { hosts[idx].provider = existing.provider; hosts[idx].providerId = existing.providerId; }
      hosts.splice(hosts.indexOf(existing), 1);
      idx = hosts.findIndex(h => h.id === hostId);
    }
  }

  if (phone) {
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 10) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
    if (!otp) return res.status(400).json({ error: 'OTP required to verify mobile number.' });
    const stored = otpStore.get(clean);
    if (!stored) return res.status(400).json({ error: 'OTP not found. Request a new one.' });
    if (Date.now() > stored.expiresAt) { otpStore.delete(clean); return res.status(400).json({ error: 'OTP expired. Request a new one.' }); }
    if (stored.otp !== String(otp)) return res.status(400).json({ error: 'Incorrect OTP.' });

    const duplicate = hosts.find(h => h.phone === clean && h.id !== hostId);
    if (duplicate) {
      if (duplicate.isProfileComplete) return res.status(400).json({ error: 'This mobile number is already linked to another host account.' });
      hosts.splice(hosts.indexOf(duplicate), 1);
      idx = hosts.findIndex(h => h.id === hostId);
    }
    otpStore.delete(clean);
    hosts[idx].phone = clean;
  }

  hosts[idx].name = name.trim();
  hosts[idx].email = (email || '').trim();
  hosts[idx].isProfileComplete = true;
  writeHosts(hosts);
  res.json({ user: { id: hosts[idx].id, name: hosts[idx].name, email: hosts[idx].email, phone: hosts[idx].phone, isProfileComplete: true } });
});

router.post('/logout', (req, res) => {
  const token = req.headers['x-user-token'];
  if (token) activeSessions.delete(token);
  res.json({ message: 'Logged out.' });
});

router.get('/me', (req, res) => {
  const token = req.headers['x-user-token'];
  if (!token || !activeSessions.has(token)) return res.status(401).json({ error: 'Not authenticated.' });
  const hostId = activeSessions.get(token);
  const hosts = readHosts();
  const host = hosts.find(h => h.id === hostId);
  if (!host) return res.status(404).json({ error: 'Host not found.' });
  res.json({ id: host.id, name: host.name, email: host.email, phone: host.phone, isProfileComplete: host.isProfileComplete });
});

// --- PROPERTIES MANAGEMENT ---
router.get('/properties', (req, res) => {
  const token = req.headers['x-user-token'];
  if (!token || !activeSessions.has(token)) return res.status(401).json({ error: 'Not authenticated.' });
  const hostId = activeSessions.get(token);
  const camps = readCamps();
  const hostCamps = camps.filter(c => c.hostId === hostId);
  res.json(hostCamps);
});

router.post('/properties', (req, res) => {
  const token = req.headers['x-user-token'];
  if (!token || !activeSessions.has(token)) return res.status(401).json({ error: 'Not authenticated.' });
  const hostId = activeSessions.get(token);

  // Find host details for email notification
  const hosts = readHosts();
  const host = hosts.find(h => h.id === hostId) || {};

  const camps = readCamps();
  const body = req.body;

  // Support both the old simple payload and the new full onboarding payload
  const name = (body.basicInfo && body.basicInfo.propertyName) || body.name;
  const location = (body.location && body.location.city) || body.location || '';
  const state = (body.location && body.location.state) || body.state || '';
  const price = (body.tents && body.tents[0] && body.tents[0].price) || body.price || 0;

  if (!name) return res.status(400).json({ error: 'Property name is required.' });

  const propertyId = 'camp_' + crypto.randomUUID().split('-')[0];

  const newProperty = {
    id: propertyId,
    hostId,
    // Core fields extracted for display
    name: name.trim(),
    location: location,
    state: state,
    type: (body.basicInfo && body.basicInfo.propertyType) || body.type || 'Tent Camp',
    price: Number(price) || 0,
    capacity: (body.tents && body.tents[0] && body.tents[0].maxOcc) ? `${body.tents[0].maxOcc} Guests` : '2 Campers',
    area: (body.tents && body.tents[0] && body.tents[0].sizeVal) ? `${body.tents[0].sizeVal} ${body.tents[0].sizeUnit || 'sq ft'}` : '',
    altitude: (body.location && body.location.altitude) || '',
    difficulty: 'Easy',
    bestSeason: '',
    nearestCity: (body.location && body.location.nearestCity) || '',
    rating: 0,
    reviews: 0,
    status: 'pending_approval', // requires admin to approve before going live
    featured: 'no',
    image: (body.media && body.media.photoPreviews && body.media.photoPreviews[0]) || 'https://images.unsplash.com/photo-1534880606858-29b0e8a24e8d?w=900',
    description: (body.basicInfo && body.basicInfo.description) || '',
    included: [],
    activities: [],
    facilities: (body.amenities && body.amenities.selected) || [],
    weather: '',
    tips: [],
    cancelPolicy: (body.policies && body.policies.cancellation) || 'Flexible',
    // ---- Full onboarding payload stored here for admin ----
    onboardingData: {
      basicInfo: body.basicInfo || {},
      location: body.location || {},
      amenities: body.amenities || {},
      tents: body.tents || [],
      media: { photoCount: body.media ? (body.media.photoCount || 0) : 0, videoCount: body.media ? (body.media.videoCount || 0) : 0 },
      policies: body.policies || {},
      finance: body.finance || {},
    },
    submittedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  camps.push(newProperty);
  writeCamps(camps);

  // =========================================================
  // 🔔 MOCK EMAIL — In production, replace with nodemailer
  // =========================================================
  const hostEmail = host.email || 'your-email@example.com';
  const hostName  = host.name || 'Partner';
  console.log('\n' + '='.repeat(60));
  console.log('📧  MOCK EMAIL SENT TO HOST');
  console.log('='.repeat(60));
  console.log(`  To:      ${hostName} <${hostEmail}>`);
  console.log(`  Subject: Property Submitted for Approval – ${name}`);
  console.log(`  Body:`);
  console.log(`    Hi ${hostName},`);
  console.log(`    Your property "${name}" (ID: ${propertyId}) has been`);
  console.log(`    successfully submitted for review. Our team will contact`);
  console.log(`    you within 2-3 business days.`);
  console.log(`    Thank you for partnering with WildCamp India!`);
  console.log('='.repeat(60) + '\n');

  // =========================================================
  // 🔔 MOCK ADMIN NOTIFICATION
  // =========================================================
  console.log('🔔  ADMIN NOTIFICATION');
  console.log('='.repeat(60));
  console.log(`  🆕 New property requires review:`);
  console.log(`     Name     : ${name}`);
  console.log(`     Location : ${location}, ${state}`);
  console.log(`     Host     : ${hostName} (${hostEmail})`);
  console.log(`     Property ID : ${propertyId}`);
  console.log(`  👉 Go to Admin Panel > Campsites to approve or reject.`);
  console.log('='.repeat(60) + '\n');

  res.status(201).json({ ...newProperty, message: 'Property submitted for approval successfully!' });
});

module.exports = router;
