// ======================================================
//  WildCamp India — Admin Auth Middleware
//  Uses an in-memory Set of active session tokens.
//  Tokens are issued by POST /api/auth/login and stored
//  in the admin's localStorage on the client side.
// ======================================================

/** @type {Set<string>} */
const activeSessions = new Set();

/**
 * Express middleware that protects admin-only routes.
 * Expects request header:  x-admin-token: <token>
 */
function adminAuth(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (!token || !activeSessions.has(token)) {
    return res.status(401).json({ error: 'Unauthorized: Admin access required.' });
  }
  next();
}

module.exports = { adminAuth, activeSessions };
