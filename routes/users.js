// ======================================================
//  routes/users.js  — Phone OTP auth + OAuth + Profile
// ======================================================
const express  = require('express');
const crypto   = require('crypto');
const fs       = require('fs');
const path     = require('path');
const passport = require('passport');
const GoogleStrategy   = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;

const router     = express.Router();
const DB_PATH    = path.join(__dirname, '../data/users.json');
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

// -- Helpers
function readUsers()        { return JSON.parse(fs.readFileSync(DB_PATH, 'utf8')); }
function writeUsers(users)  { fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2)); }

const activeSessions = new Map(); // token -> userId
const otpStore       = new Map(); // phone -> { otp, expiresAt }

// POST /api/users/otp/send
router.post('/otp/send', (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

  const clean = phone.replace(/\D/g, '');
  if (clean.length < 10) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  otpStore.set(clean, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });

  console.log(`\nOTP for +91-${clean}: ${otp}\n`);

  res.json({
    message: 'OTP sent!',
    devOtp:  process.env.NODE_ENV !== 'production' ? otp : undefined,
  });
});

// POST /api/users/otp/verify
router.post('/otp/verify', (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP are required.' });

  const clean  = phone.replace(/\D/g, '');
  const stored = otpStore.get(clean);

  if (!stored)                         return res.status(400).json({ error: 'OTP not found. Please request a new one.' });
  if (Date.now() > stored.expiresAt) { otpStore.delete(clean); return res.status(400).json({ error: 'OTP has expired. Please request a new one.' }); }
  if (stored.otp !== String(otp))      return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });

  otpStore.delete(clean);

  const users = readUsers();
  let user     = users.find(u => u.phone === clean);
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = {
      id:                crypto.randomUUID(),
      name:              '',
      email:             '',
      phone:             clean,
      password:          null,
      provider:          'phone',
      isProfileComplete: false,
      createdAt:         new Date().toISOString(),
    };
    users.push(user);
    writeUsers(users);
  }

  const token = crypto.randomUUID();
  activeSessions.set(token, user.id);

  res.json({
    token,
    user:     { id: user.id, name: user.name, email: user.email, phone: user.phone, isProfileComplete: user.isProfileComplete },
    isNewUser: isNewUser || !user.isProfileComplete,
  });
});

// OAuth: find or create user
async function findOrCreateOAuthUser(provider, providerId, profile) {
  const users = readUsers();
  let isNew   = false;

  let user = users.find(u => u.provider === provider && u.providerId === providerId);

  if (user && !user.isProfileComplete && profile.email) {
    const completeUser = users.find(u => u.id !== user.id && u.email && u.email.toLowerCase() === profile.email.toLowerCase() && u.isProfileComplete);
    if (completeUser) {
      completeUser.provider = provider;
      completeUser.providerId = providerId;
      users.splice(users.indexOf(user), 1);
      user = completeUser;
      writeUsers(users);
    }
  }

  if (!user && profile.email) {
    user = users.find(u => u.email && u.email.toLowerCase() === profile.email.toLowerCase());
    if (user) { user.provider = provider; user.providerId = providerId; writeUsers(users); }
  }

  if (!user) {
    isNew = true;
    user  = {
      id:                crypto.randomUUID(),
      name:              profile.name  || '',
      email:             profile.email || '',
      phone:             '',
      password:          null,
      provider,
      providerId,
      isProfileComplete: false,  // phone must be verified first
      createdAt:         new Date().toISOString(),
    };
    users.push(user);
    writeUsers(users);
  }

  return { ...user, _isNew: isNew };
}

// OAuth: issue token + redirect
function issueTokenAndRedirect(req, res) {
  const user    = req.user;
  const token   = crypto.randomUUID();
  activeSessions.set(token, user.id);
  const needsSetup = user._isNew || !user.isProfileComplete || !user.phone;
  const params  = new URLSearchParams({
    token,
    id:                user.id,
    name:              user.name              || '',
    email:             user.email             || '',
    phone:             user.phone             || '',
    isProfileComplete: user.isProfileComplete ? '1' : '0',
    isNewUser:         needsSetup ? '1' : '0',
  });
  res.redirect(`${CLIENT_URL}/guest-login.html?${params.toString()}`);
}

// Google Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id_here') {
  passport.use(new GoogleStrategy({
    clientID:     process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL:  '/api/users/auth/google/callback',
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const user = await findOrCreateOAuthUser('google', profile.id, {
        name:  profile.displayName,
        email: profile.emails?.[0]?.value || '',
      });
      done(null, user);
    } catch (err) { done(err); }
  }));
}

// Facebook Strategy
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_ID !== 'your_facebook_app_id_here') {
  passport.use(new FacebookStrategy({
    clientID:      process.env.FACEBOOK_APP_ID,
    clientSecret:  process.env.FACEBOOK_APP_SECRET,
    callbackURL:   '/api/users/auth/facebook/callback',
    profileFields: ['id', 'displayName', 'emails'],
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const user = await findOrCreateOAuthUser('facebook', profile.id, {
        name:  profile.displayName,
        email: profile.emails?.[0]?.value || '',
      });
      done(null, user);
    } catch (err) { done(err); }
  }));
}

// GET /api/users/auth/providers
router.get('/auth/providers', (req, res) => {
  res.json({
    google:   !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id_here'),
    facebook: !!(process.env.FACEBOOK_APP_ID  && process.env.FACEBOOK_APP_ID  !== 'your_facebook_app_id_here'),
  });
});

router.get('/auth/google',            passport.authenticate('google',   { scope: ['profile', 'email'] }));
router.get('/auth/google/callback',   passport.authenticate('google',   { failureRedirect: `${CLIENT_URL}/guest-login.html?oauth_error=google_failed` }),   issueTokenAndRedirect);
router.get('/auth/facebook',          passport.authenticate('facebook', { scope: ['email'] }));
router.get('/auth/facebook/callback', passport.authenticate('facebook', { failureRedirect: `${CLIENT_URL}/guest-login.html?oauth_error=facebook_failed` }), issueTokenAndRedirect);

// PUT /api/users/profile
router.put('/profile', (req, res) => {
  const token = req.headers['x-user-token'];
  if (!token || !activeSessions.has(token)) return res.status(401).json({ error: 'Not authenticated.' });

  const userId = activeSessions.get(token);
  const users  = readUsers();
  let idx      = users.findIndex(u => u.id === userId);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });

  const { name, email, phone, otp } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required.' });

  const targetEmail = (email || '').trim().toLowerCase();
  if (targetEmail) {
    const existingWithEmail = users.find(u => u.email && u.email.toLowerCase() === targetEmail && u.id !== userId);
    if (existingWithEmail) {
      if (existingWithEmail.isProfileComplete) {
        return res.status(400).json({ error: 'This email is already linked to another complete account.' });
      } else {
        if (existingWithEmail.provider && existingWithEmail.providerId) {
          users[idx].provider = existingWithEmail.provider;
          users[idx].providerId = existingWithEmail.providerId;
        }
        users.splice(users.indexOf(existingWithEmail), 1);
        idx = users.findIndex(u => u.id === userId);
      }
    }
  }

  // If phone is being added (OAuth user completing profile), verify OTP
  if (phone) {
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 10) return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
    if (!otp)              return res.status(400).json({ error: 'OTP is required to verify your mobile number.' });

    const stored = otpStore.get(clean);
    if (!stored)                        return res.status(400).json({ error: 'OTP not found. Please request a new one.' });
    if (Date.now() > stored.expiresAt) { otpStore.delete(clean); return res.status(400).json({ error: 'OTP has expired. Please request a new one.' }); }
    if (stored.otp !== String(otp))     return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });

    // Make sure this phone isn't already used by another account
    const duplicate = users.find(u => u.phone === clean && u.id !== userId);
    if (duplicate) {
      if (duplicate.isProfileComplete) {
        return res.status(400).json({ error: 'This mobile number is already linked to another account.' });
      } else {
        users.splice(users.indexOf(duplicate), 1);
        idx = users.findIndex(u => u.id === userId);
      }
    }

    otpStore.delete(clean);
    users[idx].phone = clean;
  }

  users[idx].name              = name.trim();
  users[idx].email             = (email || '').trim();
  users[idx].isProfileComplete = true;
  writeUsers(users);

  const u = users[idx];
  res.json({ user: { id: u.id, name: u.name, email: u.email, phone: u.phone, isProfileComplete: true } });
});

// POST /api/users/logout
router.post('/logout', (req, res) => {
  const token = req.headers['x-user-token'];
  if (token) activeSessions.delete(token);
  res.json({ message: 'Logged out.' });
});

// GET /api/users/me
router.get('/me', (req, res) => {
  const token = req.headers['x-user-token'];
  if (!token || !activeSessions.has(token)) return res.status(401).json({ error: 'Not authenticated.' });

  const userId = activeSessions.get(token);
  const users  = readUsers();
  const user   = users.find(u => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  res.json({ id: user.id, name: user.name, email: user.email, phone: user.phone, isProfileComplete: user.isProfileComplete });
});

module.exports = router;